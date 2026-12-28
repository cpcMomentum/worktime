<?php

declare(strict_types=1);

/**
 * SPDX-FileCopyrightText: 2026 cpcMomentum
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

namespace OCA\WorkTime\Service;

use DateTime;
use OCA\WorkTime\Db\ArchiveQueue;
use OCA\WorkTime\Db\ArchiveQueueMapper;
use OCA\WorkTime\Db\CompanySetting;
use OCA\WorkTime\Db\EmployeeMapper;
use OCA\WorkTime\Db\MonthClose;
use OCA\WorkTime\Db\MonthCloseMapper;
use OCA\WorkTime\License\EntitlementService;
use OCP\DB\Exception as DbException;
use OCP\IL10N;
use Psr\Log\LoggerInterface;

// Ohne WerkPlus-Flag bleiben gespeicherte Abschlüsse erhalten, sperren aber nichts.
class MonthCloseService {

    public const FLAG = 'wt_month_close';

    public function __construct(
        private MonthCloseMapper $mapper,
        private CompanySettingsService $settingsService,
        private EntitlementService $entitlementService,
        private AuditLogService $auditLogService,
        private ArchiveQueueMapper $archiveQueueMapper,
        private PdfService $pdfService,
        private EmployeeMapper $employeeMapper,
        private UserTimeZone $dateTimeZone,
        private IL10N $l,
        private LoggerInterface $logger,
    ) {
    }

    protected function today(): DateTime {
        return LocalDate::today($this->dateTimeZone->getTimeZone());
    }

    public function isLicensed(): bool {
        return $this->entitlementService->hasFeature(self::FLAG);
    }

    public function isEnabled(): bool {
        return $this->settingsService->getBool(CompanySetting::KEY_MONTH_SELF_CLOSE);
    }

    public function isActive(): bool {
        return $this->isEnabled() && $this->isLicensed();
    }

    /** @return array{monthCloseActive: bool, monthCloseLicensed: bool} */
    public function permissionFields(): array {
        return ['monthCloseActive' => $this->isActive(), 'monthCloseLicensed' => $this->isLicensed()];
    }

    public function find(int $employeeId, int $year, int $month): ?MonthClose {
        return $this->mapper->findFor($employeeId, $year, $month);
    }

    public function isClosed(int $employeeId, int $year, int $month): bool {
        return $this->isActive() && $this->find($employeeId, $year, $month) !== null;
    }

    public function hasMonthEnded(int $year, int $month): bool {
        if (!checkdate($month, 1, $year)) {
            return false;
        }
        $lastDay = (new DateTime(sprintf('%04d-%02d-01', $year, $month)))->format('Y-m-t');
        return $this->today()->format('Y-m-d') >= $lastDay;
    }

    /**
     * @throws ForbiddenException
     * @throws ValidationException
     */
    public function close(int $employeeId, int $year, int $month, string $currentUserId): MonthClose {
        if (!$this->isActive()) {
            throw new ForbiddenException($this->l->t('Der Monatsabschluss durch Mitarbeitende ist nicht aktiv.'));
        }
        if ($month < 1 || $month > 12 || $year < 2000) {
            throw ValidationException::fromSingleError('month', $this->l->t('Ungültiger Monat.'));
        }
        if (!$this->hasMonthEnded($year, $month)) {
            throw ValidationException::fromSingleError('month', $this->l->t('Ein Monat kann erst ab seinem letzten Tag abgeschlossen werden.'));
        }

        $existing = $this->find($employeeId, $year, $month);
        if ($existing !== null) {
            return $existing;
        }

        $close = new MonthClose();
        $close->setEmployeeId($employeeId);
        $close->setYear($year);
        $close->setMonth($month);
        $close->setClosedBy($currentUserId);
        // tz-ok: Zeitstempel des Abschlusses
        $close->setClosedAt(new DateTime());
        try {
            $close = $this->mapper->insert($close);
        } catch (DbException $e) {
            if ($e->getReason() !== DbException::REASON_UNIQUE_CONSTRAINT_VIOLATION) {
                throw $e;
            }
            // Parallel close (e.g. double click): the other request already stored it.
            return $this->find($employeeId, $year, $month) ?? throw $e;
        }

        $this->auditLogService->log($currentUserId, 'close_month', 'employee', $employeeId, null, ['year' => $year, 'month' => $month]);

        return $close;
    }

    /** Reopening happens via TimeEntryService::reopenMonth, which also reverts approvals. */
    public function removeClose(int $employeeId, int $year, int $month, string $currentUserId, string $reason): bool {
        // Without the active mode a stored close locks nothing and stays for when the license returns.
        if (!$this->isActive()) {
            return false;
        }
        $existing = $this->find($employeeId, $year, $month);
        if ($existing === null) {
            return false;
        }
        $this->mapper->delete($existing);

        if ($currentUserId !== '') {
            $this->auditLogService->log($currentUserId, 'reopen_month', 'employee', $employeeId, $existing->jsonSerialize(), [
                'year' => $year,
                'month' => $month,
                'reason' => $reason,
            ]);
        }

        return true;
    }

    /**
     * @param int[] $employeeIds
     * @return array<int, MonthClose> keyed by employee id
     */
    public function closesForMonth(array $employeeIds, int $year, int $month): array {
        $wanted = array_flip($employeeIds);
        $result = [];
        foreach ($this->mapper->findByMonth($year, $month) as $close) {
            if (isset($wanted[$close->getEmployeeId()])) {
                $result[$close->getEmployeeId()] = $close;
            }
        }
        return $result;
    }

    public function queueArchive(MonthClose $close, ?int $closerEmployeeId): bool {
        if (empty($this->settingsService->get(CompanySetting::KEY_PDF_ARCHIVE_USER))) {
            return false;
        }
        if ($this->archiveQueueMapper->existsPending($close->getEmployeeId(), $close->getYear(), $close->getMonth())) {
            return true;
        }
        try {
            $job = new ArchiveQueue();
            $job->setEmployeeId($close->getEmployeeId());
            $job->setYear($close->getYear());
            $job->setMonth($close->getMonth());
            $job->setApproverId($closerEmployeeId);
            $job->setApprovedAt($close->getClosedAt());
            $job->setSubmittedAt($close->getClosedAt());
            $job->setStatus(ArchiveQueue::STATUS_PENDING);
            $job->setAttempts(0);
            // tz-ok: Zeitstempel des Warteschlangen-Eintrags
            $job->setCreatedAt(new DateTime());
            $this->archiveQueueMapper->insert($job);
            return true;
        } catch (\Exception $e) {
            $this->logger->error('Failed to queue archive job for month close', ['exception' => $e]);
            return false;
        }
    }

    public function cleanupArchive(int $employeeId, int $year, int $month): void {
        try {
            $this->archiveQueueMapper->deletePendingFor($employeeId, $year, $month);
            $archiveUserId = $this->settingsService->get(CompanySetting::KEY_PDF_ARCHIVE_USER);
            if (!empty($archiveUserId)) {
                $this->pdfService->deleteArchivedReport($archiveUserId, $this->employeeMapper->find($employeeId), $year, $month);
            }
        } catch (\Throwable $e) {
            $this->logger->warning('Archive cleanup on reopen failed', ['exception' => $e]);
        }
    }
}
