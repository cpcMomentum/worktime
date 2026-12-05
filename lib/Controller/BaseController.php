<?php

/**
 * SPDX-FileCopyrightText: 2026 Axel Deffner <axel@cpcmomentum.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

declare(strict_types=1);

namespace OCA\WorkTime\Controller;

use OCA\WorkTime\AppInfo\Application;
use OCA\WorkTime\Service\ForbiddenException;
use OCA\WorkTime\Service\NotFoundException;
use OCA\WorkTime\Service\ValidationException;
use OCP\AppFramework\Controller;
use OCP\AppFramework\Http;
use OCP\AppFramework\Http\JSONResponse;
use OCP\IRequest;
use OCP\Server;
use Psr\Log\LoggerInterface;

/**
 * Base controller with common functionality for all WorkTime controllers.
 *
 * Provides:
 * - Unified authentication checks
 * - Centralized exception handling
 */
abstract class BaseController extends Controller {

    protected ?string $userId;

    protected ?LoggerInterface $exceptionLogger = null;

    public function __construct(
        IRequest $request,
        ?string $userId,
    ) {
        parent::__construct(Application::APP_ID, $request);
        $this->userId = $userId;
    }

    /**
     * Check if user is authenticated and return error response if not.
     *
     * @return JSONResponse|null Returns error response if not authenticated, null otherwise
     */
    protected function requireAuth(): ?JSONResponse {
        if (!$this->userId) {
            return new JSONResponse(['error' => 'Unauthorized'], Http::STATUS_UNAUTHORIZED);
        }
        return null;
    }

    /**
     * Check if employeeId is set and return error response if not.
     *
     * @return JSONResponse|null Returns error response if employeeId is null, null otherwise
     */
    protected function requireEmployeeId(?int $employeeId): ?JSONResponse {
        if ($employeeId === null) {
            return new JSONResponse(
                ['error' => 'No employee profile configured. Please contact your administrator.'],
                Http::STATUS_BAD_REQUEST
            );
        }
        return null;
    }

    /**
     * Handle exceptions and convert them to appropriate JSON responses.
     *
     * @param \Exception $e The exception to handle
     * @param string $context Optional context for logging
     * @return JSONResponse The appropriate error response
     */
    protected function handleException(\Exception $e, string $context = ''): JSONResponse {
        if ($e instanceof NotFoundException) {
            return new JSONResponse(
                ['error' => $e->getMessage()],
                Http::STATUS_NOT_FOUND
            );
        }

        if ($e instanceof ForbiddenException) {
            return new JSONResponse(
                ['error' => $e->getMessage()],
                Http::STATUS_FORBIDDEN
            );
        }

        if ($e instanceof ValidationException) {
            return new JSONResponse(
                ['error' => $e->getMessage(), 'errors' => $e->getErrors()],
                Http::STATUS_BAD_REQUEST
            );
        }

        // For exceptions with meaningful messages (like validation errors), return the message
        // Otherwise return a generic error
        $message = $e->getMessage();
        if (!empty($message) && !str_contains($message, 'SQLSTATE')) {
            return new JSONResponse(
                ['error' => $message],
                Http::STATUS_BAD_REQUEST
            );
        }

        // Generic error response for unexpected exceptions (database errors, etc.)
        $this->resolveExceptionLogger()->error('Unexpected error' . ($context !== '' ? ' in ' . $context : ''), [
            'app' => Application::APP_ID,
            'exception' => $e,
        ]);
        return new JSONResponse(
            ['error' => 'An unexpected error occurred'],
            Http::STATUS_INTERNAL_SERVER_ERROR
        );
    }

    private function resolveExceptionLogger(): LoggerInterface {
        return $this->exceptionLogger ??= Server::get(LoggerInterface::class);
    }

    /**
     * Create a forbidden response.
     *
     * @param string $message Optional custom message
     * @return JSONResponse
     */
    protected function forbiddenResponse(string $message = 'Access denied'): JSONResponse {
        return new JSONResponse(['error' => $message], Http::STATUS_FORBIDDEN);
    }

    /**
     * Create a success response with data.
     *
     * @param mixed $data The data to return
     * @param int $status HTTP status code (default: 200)
     * @return JSONResponse
     */
    protected function successResponse(mixed $data, int $status = Http::STATUS_OK): JSONResponse {
        return new JSONResponse($data, $status);
    }

    /**
     * Create a created response.
     *
     * @param mixed $data The created entity
     * @return JSONResponse
     */
    protected function createdResponse(mixed $data): JSONResponse {
        return new JSONResponse($data, Http::STATUS_CREATED);
    }

    /**
     * Create a deleted response.
     *
     * @return JSONResponse
     */
    protected function deletedResponse(): JSONResponse {
        return new JSONResponse(['status' => 'deleted']);
    }
}
