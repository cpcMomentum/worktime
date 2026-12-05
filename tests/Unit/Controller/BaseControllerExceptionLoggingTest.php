<?php

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Controller;

use OCA\WorkTime\Controller\BaseController;
use OCA\WorkTime\Service\ValidationException;
use OCP\AppFramework\Http;
use OCP\AppFramework\Http\JSONResponse;
use OCP\IRequest;
use PHPUnit\Framework\TestCase;
use Psr\Log\LoggerInterface;

class BaseControllerExceptionLoggingTest extends TestCase {

    private function controller(LoggerInterface $logger): object {
        return new class($this->createMock(IRequest::class), 'alice', $logger) extends BaseController {
            public function __construct(IRequest $request, ?string $userId, LoggerInterface $logger) {
                parent::__construct($request, $userId);
                $this->exceptionLogger = $logger;
            }

            public function handle(\Exception $e, string $context = ''): JSONResponse {
                return $this->handleException($e, $context);
            }
        };
    }

    public function testDatabaseErrorIsLoggedAndAnswersWithGenericMessage(): void {
        $exception = new \Exception('SQLSTATE[42S22]: Column not found: 1054 Unknown column');
        $logger = $this->createMock(LoggerInterface::class);
        $logger->expects($this->once())->method('error')
            ->with($this->anything(), $this->callback(
                static fn(array $ctx): bool => ($ctx['exception'] ?? null) === $exception && ($ctx['app'] ?? null) === 'worktime'
            ));

        $response = $this->controller($logger)->handle($exception, 'updateMyDefaults');

        $this->assertSame(Http::STATUS_INTERNAL_SERVER_ERROR, $response->getStatus());
        $this->assertSame(['error' => 'An unexpected error occurred'], $response->getData());
    }

    public function testExceptionWithoutMessageIsLogged(): void {
        $logger = $this->createMock(LoggerInterface::class);
        $logger->expects($this->once())->method('error');

        $response = $this->controller($logger)->handle(new \RuntimeException(''));

        $this->assertSame(Http::STATUS_INTERNAL_SERVER_ERROR, $response->getStatus());
    }

    public function testValidationErrorIsNotLogged(): void {
        $logger = $this->createMock(LoggerInterface::class);
        $logger->expects($this->never())->method('error');

        $response = $this->controller($logger)->handle(ValidationException::fromSingleError('field', 'kaputt'));

        $this->assertSame(Http::STATUS_BAD_REQUEST, $response->getStatus());
    }

    public function testOtherExceptionWithMessageAnswers400WithoutLogging(): void {
        $logger = $this->createMock(LoggerInterface::class);
        $logger->expects($this->never())->method('error');

        $response = $this->controller($logger)->handle(new \RuntimeException('bad input'));

        $this->assertSame(Http::STATUS_BAD_REQUEST, $response->getStatus());
        $this->assertSame(['error' => 'bad input'], $response->getData());
    }
}
