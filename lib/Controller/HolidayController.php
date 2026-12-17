<?php

/**
 * SPDX-FileCopyrightText: 2026 Axel Deffner <axel@cpcmomentum.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

declare(strict_types=1);

namespace OCA\WorkTime\Controller;

use DateTime;
use OCA\WorkTime\Db\Holiday;
use OCA\WorkTime\Service\HolidayService;
use OCA\WorkTime\Service\PermissionService;
use OCA\WorkTime\Service\VacationRecountService;
use OCP\AppFramework\Http;
use OCP\AppFramework\Http\Attribute\NoAdminRequired;
use OCP\AppFramework\Http\JSONResponse;
use OCP\IRequest;

class HolidayController extends BaseController {

    private const FIRST_YEAR = 2000;
    private const LAST_YEAR = 2100;

    public function __construct(
        IRequest $request,
        ?string $userId,
        private HolidayService $holidayService,
        private PermissionService $permissionService,
        private VacationRecountService $vacationRecount,
    ) {
        parent::__construct($request, $userId);
    }

    #[NoAdminRequired]
    public function index(int $year, string $federalState = ''): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }

        if ($federalState === '') {
            $holidays = $this->holidayService->findByYear($year);
        } else {
            $holidays = $this->holidayService->findByYearAndState($year, $federalState);
        }

        return $this->successResponse($holidays);
    }

    #[NoAdminRequired]
    public function show(int $id): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }

        try {
            $holiday = $this->holidayService->find($id);
            return $this->successResponse($holiday);
        } catch (\Exception $e) {
            return $this->handleException($e);
        }
    }

    #[NoAdminRequired]
    public function generate(int $year, string $federalState, string $mode = 'keep'): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }

        if (!$this->permissionService->canManageHolidays($this->userId)) {
            return $this->forbiddenResponse();
        }

        if ($this->isYearOutOfRange($year) || !$this->areKnownStates([$federalState])) {
            return new JSONResponse(['error' => 'Unknown federal state or year out of range'], Http::STATUS_BAD_REQUEST);
        }

        $reset = $mode === 'reset';
        [$from, $to] = $this->generatedRange($year, $reset);
        try {
            $holidays = $this->recountAround([$federalState], $from, $to,
                fn (): array => $this->holidayService->generateHolidays($year, $federalState, $this->userId, $reset));
        } catch (\Exception $e) {
            return $this->handleException($e);
        }

        return $this->createdResponse([
            'count' => count($holidays),
            'holidays' => $holidays,
        ]);
    }

    #[NoAdminRequired]
    public function generateAll(int $year, string $mode = 'keep'): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }

        if (!$this->permissionService->canManageHolidays($this->userId)) {
            return $this->forbiddenResponse();
        }

        if ($this->isYearOutOfRange($year)) {
            return new JSONResponse(['error' => 'Year out of range'], Http::STATUS_BAD_REQUEST);
        }

        $reset = $mode === 'reset';
        [$from, $to] = $this->generatedRange($year, $reset);
        $federalStates = array_keys($this->holidayService->getFederalStates());
        try {
            $totalCount = $this->recountAround($federalStates, $from, $to, function () use ($federalStates, $year, $reset): int {
                $count = 0;
                foreach ($federalStates as $state) {
                    $count += count($this->holidayService->generateHolidays($year, $state, $this->userId, $reset));
                }
                return $count;
            });
        } catch (\Exception $e) {
            return $this->handleException($e);
        }

        return $this->createdResponse([
            'year' => $year,
            'statesCount' => count($federalStates),
            'totalHolidays' => $totalCount,
        ]);
    }

    #[NoAdminRequired]
    public function check(int $year, string $federalState): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }

        $exists = $this->holidayService->existsForYearAndState($year, $federalState);

        return $this->successResponse(['exists' => $exists]);
    }

    #[NoAdminRequired]
    public function federalStates(): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }

        return $this->successResponse($this->holidayService->getFederalStates());
    }

    #[NoAdminRequired]
    public function easter(int $year): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }

        $easterSunday = $this->holidayService->calculateEasterSunday($year);

        return $this->successResponse([
            'year' => $year,
            'date' => $easterSunday->format('Y-m-d'),
        ]);
    }

    #[NoAdminRequired]
    public function byYear(int $year): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }

        try {
            $holidays = $this->holidayService->findByYear($year);
            return $this->successResponse($holidays);
        } catch (\Exception $e) {
            return $this->handleException($e);
        }
    }

    #[NoAdminRequired]
    public function create(): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }

        if (!$this->permissionService->canManageHolidays($this->userId)) {
            return $this->forbiddenResponse();
        }

        $date = $this->request->getParam('date');
        $name = $this->request->getParam('name');
        $federalStates = $this->request->getParam('federalStates', []);
        $scope = (float)$this->request->getParam('scope', 1.0);

        if (!$date || !$name || empty($federalStates)) {
            return new JSONResponse(['error' => 'Missing required parameters: date, name, federalStates'], Http::STATUS_BAD_REQUEST);
        }

        if (!is_string($date) || !is_string($name) || !is_array($federalStates) || !$this->areKnownStates($federalStates)) {
            return new JSONResponse(['error' => 'Invalid date, name or federalStates'], Http::STATUS_BAD_REQUEST);
        }
        $federalStates = array_values(array_unique($federalStates));

        if ($scope < 0 || $scope > 1) {
            return new JSONResponse(['error' => 'Scope must be between 0 and 1'], Http::STATUS_BAD_REQUEST);
        }

        try {
            $holidays = $this->recountAround($federalStates, $date, $date,
                fn (): array => $this->holidayService->createManual($date, $name, $federalStates, $scope, $this->userId));

            return $this->createdResponse([
                'count' => count($holidays),
                'holidays' => $holidays,
            ]);
        } catch (\Exception $e) {
            return $this->handleException($e);
        }
    }

    #[NoAdminRequired]
    public function update(int $id): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }

        if (!$this->permissionService->canManageHolidays($this->userId)) {
            return $this->forbiddenResponse();
        }

        $date = $this->request->getParam('date');
        $name = $this->request->getParam('name');
        $scope = (float)$this->request->getParam('scope', 1.0);

        if (!$date || !$name) {
            return new JSONResponse(['error' => 'Missing required parameters: date, name'], Http::STATUS_BAD_REQUEST);
        }

        if (!is_string($date) || !is_string($name)) {
            return new JSONResponse(['error' => 'Invalid date or name'], Http::STATUS_BAD_REQUEST);
        }

        if ($scope < 0 || $scope > 1) {
            return new JSONResponse(['error' => 'Scope must be between 0 and 1'], Http::STATUS_BAD_REQUEST);
        }

        try {
            $current = $this->holidayService->find($id);
            $dates = [$current->getDate()->format('Y-m-d'), (new DateTime($date))->format('Y-m-d')];
            $holiday = $this->recountAround([$current->getFederalState()], min($dates), max($dates),
                fn (): Holiday => $this->holidayService->update($id, $date, $name, $scope, $this->userId));

            return $this->successResponse($holiday);
        } catch (\Exception $e) {
            return $this->handleException($e);
        }
    }

    #[NoAdminRequired]
    public function destroy(int $id): JSONResponse {
        if ($authError = $this->requireAuth()) {
            return $authError;
        }

        if (!$this->permissionService->canManageHolidays($this->userId)) {
            return $this->forbiddenResponse();
        }

        try {
            $current = $this->holidayService->find($id);
            $day = $current->getDate()->format('Y-m-d');
            $this->recountAround([$current->getFederalState()], $day, $day, function () use ($id): void {
                $this->holidayService->delete($id, $this->userId);
            });

            return $this->successResponse(['deleted' => true]);
        } catch (\Exception $e) {
            return $this->handleException($e);
        }
    }

    private function isYearOutOfRange(int $year): bool {
        return $year < self::FIRST_YEAR || $year > self::LAST_YEAR;
    }

    private function areKnownStates(array $federalStates): bool {
        $known = $this->holidayService->getFederalStates();
        foreach ($federalStates as $state) {
            if (!is_string($state) || !isset($known[$state])) {
                return false;
            }
        }
        return true;
    }

    /**
     * A reset also restores holidays that had been moved to another year.
     *
     * @return array{string, string} from, to
     */
    private function generatedRange(int $year, bool $reset): array {
        return $reset ? ['1900-01-01', '9999-12-31'] : ["$year-01-01", "$year-12-31"];
    }

    /** @param list<string> $federalStates */
    private function recountAround(array $federalStates, string $from, string $to, callable $change): mixed {
        return $this->vacationRecount->aroundHolidayChange($federalStates, new DateTime($from), new DateTime($to), $this->userId, $change);
    }
}
