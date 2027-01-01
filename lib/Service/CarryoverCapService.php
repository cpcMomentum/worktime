<?php

/**
 * SPDX-FileCopyrightText: 2026 cpcMomentum
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

declare(strict_types=1);

namespace OCA\WorkTime\Service;

use DateTime;
use OCA\WorkTime\Db\Absence;
use OCA\WorkTime\Db\AbsenceMapper;
use OCA\WorkTime\Db\CompanySetting;
use OCA\WorkTime\Db\OvertimePayout;
use OCA\WorkTime\Db\YearlyCarryover;
use OCA\WorkTime\License\EntitlementService;
use OCP\IDBConnection;
use OCP\IL10N;

// Own class: YearlyCarryoverService sits below OvertimePayoutService (payout guard -> overtime calc -> carryover).
class CarryoverCapService {

    public const FLAG = 'wt_carryover_cap';
    public const EXCESS_CARRY = 'carry';
    public const EXCESS_PAYOUT = 'payout';
    public const EXCESS_FORFEIT = 'forfeit';
    private const MAX_HOURS = 10000;

    public function __construct(
        private EntitlementService $entitlements,
        private CompanySettingsService $settings,
        private YearlyCarryoverService $carryovers,
        private OvertimePayoutService $payouts,
        private AbsenceMapper $absences,
        private IDBConnection $db,
        private IL10N $l,
    ) {
    }

    public function isLicensed(): bool {
        return $this->entitlements->hasFeature(self::FLAG);
    }

    public static function parseHours(?string $value): ?int {
        $value = str_replace(',', '.', trim((string)$value));
        if (!preg_match('/^\d+(\.\d+)?$/', $value) || (float)$value > self::MAX_HOURS) {
            return null;
        }
        return (int)round((float)$value * 60);
    }

    public function capMinutes(): ?int {
        if (!$this->isLicensed()) {
            return null;
        }
        return self::parseHours($this->settings->get(CompanySetting::KEY_CARRYOVER_CAP_HOURS));
    }

    /**
     * Locks a carryover; with the flag and a cap, an excess is only settled by an explicit HR decision.
     *
     * @throws \InvalidArgumentException when an absence request of the source year is still open, a decision is missing, unknown or the forfeit notice is not confirmed
     * @throws ForbiddenException when a payout or forfeit is asked without the flag
     */
    public function lock(int $id, ?string $excess, bool $forfeitConfirmed, string $currentUserId): YearlyCarryover {
        $settles = $excess === self::EXCESS_PAYOUT || $excess === self::EXCESS_FORFEIT;
        if ($excess !== null && $excess !== self::EXCESS_CARRY && !$settles) {
            throw new \InvalidArgumentException($this->l->t('Unbekannte Entscheidung über den Überhang.'));
        }

        $settlement = null;
        $this->db->beginTransaction();
        try {
            $result = $this->lockInTransaction($id, $excess, $settles, $forfeitConfirmed, $currentUserId, $settlement);
            $this->db->commit();
        } catch (\Throwable $e) {
            $this->db->rollBack();
            throw $e;
        }
        if ($settlement !== null) {
            $this->payouts->announce($settlement);
        }
        return $result;
    }

    // Re-read inside the transaction to narrow the window for a value saved meanwhile; the row itself is not locked.
    private function lockInTransaction(int $id, ?string $excess, bool $settles, bool $forfeitConfirmed, string $currentUserId, ?OvertimePayout &$settlement): YearlyCarryover {
        $carryover = $this->carryovers->find($id);
        if ($carryover->isLocked() || $carryover->isCancelled()) {
            return $this->carryovers->lock($id, $currentUserId);
        }
        $this->assertNoOpenRequests($carryover->getEmployeeId(), $carryover->getYear() - 1);
        if ($this->carryovers->isReplacedByOpeningBalance($carryover->getEmployeeId(), $carryover->getYear())) {
            return $this->carryovers->lock($id, $currentUserId);
        }
        if ($settles && !$this->isLicensed()) {
            throw new ForbiddenException($this->l->t('Die Begrenzung beim Jahresübertrag ist Teil von WerkPlus.'));
        }

        $cap = $this->capMinutes();
        if ($cap === null || $carryover->getOvertimeMinutes() <= $cap || $excess === self::EXCESS_CARRY) {
            return $this->carryovers->lock($id, $currentUserId);
        }
        $overMinutes = $carryover->getOvertimeMinutes() - $cap;
        if ($excess === null) {
            throw new \InvalidArgumentException($this->l->t('Der Übertrag liegt %s h über der Höchstgrenze. Bitte entscheide, ob der Überhang übertragen, ausgezahlt oder ausgebucht wird.', [self::formatMinutes($overMinutes)]));
        }
        $forfeit = $excess === self::EXCESS_FORFEIT;
        if ($forfeit && !$forfeitConfirmed) {
            throw new \InvalidArgumentException($this->l->t('Ausbuchen ist nur zulässig, wenn Arbeitsvertrag, Tarifvertrag oder eine Betriebs- oder Dienstvereinbarung den Verfall vorsieht. Bitte bestätige den Hinweis.'));
        }

        $note = $this->l->t('Überhang über der Höchstgrenze beim Jahresübertrag %s', [(string)$carryover->getYear()]);
        if ($forfeit) {
            $note .= ' ' . $this->l->t('(Hinweis zur Rechtsgrundlage bestätigt)');
        }
        try {
            $settlement = $this->payouts->create(
                $carryover->getEmployeeId(),
                new DateTime(sprintf('%04d-12-31', $carryover->getYear() - 1)),
                $overMinutes,
                $note,
                $currentUserId,
                $forfeit ? OvertimePayout::KIND_FORFEIT : OvertimePayout::KIND_PAYOUT,
                false,
            );
        } catch (\InvalidArgumentException) {
            throw new \InvalidArgumentException($this->l->t('Der Überhang von %s h übersteigt den verfügbaren Saldo. Bitte prüfe den Übertrag.', [self::formatMinutes($overMinutes)]));
        }
        $capped = $this->carryovers->upsert(
            $carryover->getEmployeeId(),
            $carryover->getYear(),
            $cap,
            $carryover->getVacationDaysFloat(),
            $carryover->getNote(),
            $currentUserId,
        );
        return $this->carryovers->lock($capped->getId(), $currentUserId);
    }

    /** An approval after the booking would change the balance that was carried over. */
    private function assertNoOpenRequests(int $employeeId, int $year): void {
        foreach ($this->absences->findByEmployeeAndYear($employeeId, $year) as $absence) {
            if ($absence->getStatus() === Absence::STATUS_PENDING) {
                throw new \InvalidArgumentException($this->l->t('Aus dem Jahr %s ist noch ein Abwesenheitsantrag offen. Bitte entscheide ihn zuerst unter Genehmigungen.', [(string)$year]));
            }
        }
    }

    private static function formatMinutes(int $minutes): string {
        return sprintf('%d:%02d', intdiv($minutes, 60), $minutes % 60);
    }
}
