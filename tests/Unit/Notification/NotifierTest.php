<?php

declare(strict_types=1);

namespace OCA\WorkTime\Tests\Unit\Notification;

use OCA\WorkTime\AppInfo\Application;
use OCA\WorkTime\Db\ActivePunch;
use OCA\WorkTime\Db\ActivePunchMapper;
use OCA\WorkTime\Db\EmployeeMapper;
use OCA\WorkTime\License\EntitlementService;
use OCA\WorkTime\Notification\Notifier;
use OCA\WorkTime\Service\UserTimeZone;
use OCP\Notification\AlreadyProcessedException;
use OCP\Notification\IAction;
use OCP\AppFramework\Utility\ITimeFactory;
use OCP\IDateTimeFormatter;
use OCP\IL10N;
use OCP\IURLGenerator;
use OCP\L10N\IFactory;
use OCP\Notification\INotification;
use OCP\Notification\UnknownNotificationException;
use PHPUnit\Framework\TestCase;
use ReflectionMethod;

/**
 * Month names in notifications (#537).
 *
 * They used to be a hardcoded German array in NotificationService, so an
 * English or Czech recipient was told their time entries for "März 2026" were
 * approved. The name is now resolved per recipient in the Notifier.
 */
class NotifierTest extends TestCase {

    private ReflectionMethod $formatMonthYear;
    private Notifier $notifier;
    private ActivePunchMapper $activePunchMapper;

    protected function setUp(): void {
        $l10n = $this->createMock(IL10N::class);
        $l10n->method('t')->willReturnCallback(
            static fn (string $text): string => $text
        );
        $l10nFactory = $this->createMock(IFactory::class);
        $l10nFactory->method('get')->willReturn($l10n);

        $this->activePunchMapper = $this->createMock(ActivePunchMapper::class);
        $this->notifier = new Notifier(
            $this->createMock(IURLGenerator::class),
            $l10nFactory,
            $this->activePunchMapper,
            $this->createMock(EntitlementService::class),
            $this->createMock(IDateTimeFormatter::class),
            $this->createMock(UserTimeZone::class),
            $this->createMock(ITimeFactory::class),
            $this->createMock(EmployeeMapper::class),
        );
        $this->formatMonthYear = new ReflectionMethod(Notifier::class, 'formatMonthYear');
        $this->formatMonthYear->setAccessible(true);
    }

    /**
     * @param array<string, mixed> $params
     */
    private function buildNotification(string $subject, array $params, bool $subjectThrows = false, int $objectId = 1): INotification {
        $notification = $this->createMock(INotification::class);
        $notification->method('getApp')->willReturn(Application::APP_ID);
        $notification->method('getSubject')->willReturn($subject);
        $notification->method('getSubjectParameters')->willReturn($params);
        $notification->method('getObjectId')->willReturn((string)$objectId);
        if ($subjectThrows) {
            // Mirrors NC's INotification setters, which validate their input and
            // throw \InvalidArgumentException on an empty/oversized value.
            $notification->method('setParsedSubject')->willThrowException(new \InvalidArgumentException('invalid subject'));
        } else {
            $notification->method('setParsedSubject')->willReturnSelf();
        }
        $notification->method('setParsedMessage')->willReturnSelf();
        $notification->method('setIcon')->willReturnSelf();
        $notification->method('setLink')->willReturnSelf();
        return $notification;
    }

    private function pausedPunch(): ActivePunch {
        $punch = new ActivePunch();
        $punch->setId(1);
        $punch->setPausedAt(new \DateTime('2026-01-01 10:00:00'));
        return $punch;
    }

    public function testOvertimePayoutNamesHoursAndTheStoredDay(): void {
        $l10n = $this->createMock(IL10N::class);
        $l10n->method('t')->willReturnCallback(static fn (string $text, array $params = []): string => vsprintf($text, $params));
        $factory = $this->createMock(IFactory::class);
        $factory->method('get')->willReturn($l10n);
        $formatter = $this->createMock(IDateTimeFormatter::class);
        $formatter->method('formatDate')->willReturnCallback(
            static fn (\DateTime $day, string $format, ?\DateTimeZone $zone): string => $day->setTimezone($zone)->format('d.m.Y')
        );
        $notifier = new Notifier(
            $this->createMock(IURLGenerator::class),
            $factory,
            $this->activePunchMapper,
            $this->createMock(EntitlementService::class),
            $formatter,
            $this->createMock(UserTimeZone::class),
            $this->createMock(ITimeFactory::class),
            $this->createMock(EmployeeMapper::class),
        );
        $notification = $this->createMock(INotification::class);
        $notification->method('getApp')->willReturn(Application::APP_ID);
        $notification->method('getSubject')->willReturn('overtime_payout');
        $notification->method('getSubjectParameters')->willReturn(['minutes' => 630, 'date' => '2026-12-31']);
        $notification->expects($this->once())->method('setParsedSubject')
            ->with('Für dich wurde eine Auszahlung von 10:30 h Überstunden zum 31.12.2026 eingetragen')->willReturnSelf();

        $notifier->prepare($notification, 'de');
    }

    /** @dataProvider deletionSubjects */
    public function testEmployeeDeletionLooksTheNameUpAndDisappearsWithThePerson(string $subject, string $expected): void {
        $l10n = $this->createMock(IL10N::class);
        $l10n->method('t')->willReturnCallback(static fn (string $text, array $params = []): string => vsprintf($text, $params));
        $factory = $this->createMock(IFactory::class);
        $factory->method('get')->willReturn($l10n);
        $formatter = $this->createMock(IDateTimeFormatter::class);
        $formatter->method('formatDate')->willReturn('31. Januar 2027');
        $employee = new \OCA\WorkTime\Db\Employee();
        $employee->setFirstName('Jane');
        $employee->setLastName('Doe');
        $gone = false;
        $employees = $this->createMock(EmployeeMapper::class);
        $employees->method('find')->with(7)->willReturnCallback(static function () use (&$gone, $employee) {
            return $gone ? throw new \OCP\AppFramework\Db\DoesNotExistException('') : $employee;
        });
        $notifier = new Notifier($this->createMock(IURLGenerator::class), $factory, $this->activePunchMapper, $this->createMock(EntitlementService::class), $formatter, $this->createMock(UserTimeZone::class), $this->createMock(ITimeFactory::class), $employees);
        $notification = $this->createMock(INotification::class);
        $notification->method('getApp')->willReturn(Application::APP_ID);
        $notification->method('getSubject')->willReturn($subject);
        $notification->method('getSubjectParameters')->willReturn(['employeeId' => 7, 'dueAt' => 1, 'requestedByName' => 'Hanna']);
        $notification->expects($this->once())->method('setParsedSubject')->with($expected)->willReturnSelf();
        $notifier->prepare($notification, 'de');

        $gone = true;
        $this->expectException(\OCP\Notification\AlreadyProcessedException::class);
        $notifier->prepare($notification, 'de');
    }

    public static function deletionSubjects(): array {
        return [
            ['employee_deletion_requested', 'Hanna hat die Löschung von Jane Doe beantragt'],
            ['employee_deletion_reminder', 'Die Daten von Jane Doe werden am 31. Januar 2027 gelöscht'],
        ];
    }

    public function testPunchPauseReminderIsPreparedWhileStillPaused(): void {
        $this->activePunchMapper->method('findByIdOrNull')->with(1)->willReturn($this->pausedPunch());

        $notification = $this->buildNotification('punch_pause_reminder', ['maxPause' => 60]);
        $this->assertSame($notification, $this->notifier->prepare($notification, 'de'));
    }

    public function testPunchPauseReminderIsRetractedOnceResumed(): void {
        // Lazy retract (#588): the pause ended (resumed/punched out) between the
        // reminder being scheduled and the notification being rendered — the
        // punch itself has no pausedAt anymore, so the reminder is stale.
        $punch = new ActivePunch();
        $punch->setId(1);
        $punch->setPausedAt(null);
        $this->activePunchMapper->method('findByIdOrNull')->with(1)->willReturn($punch);

        $this->expectException(UnknownNotificationException::class);
        $this->notifier->prepare($this->buildNotification('punch_pause_reminder', ['maxPause' => 60]), 'de');
    }

    public function testPunchPauseReminderIsRetractedOncePunchGone(): void {
        $this->activePunchMapper->method('findByIdOrNull')->with(1)->willReturn(null);

        $this->expectException(UnknownNotificationException::class);
        $this->notifier->prepare($this->buildNotification('punch_pause_reminder', ['maxPause' => 60]), 'de');
    }

    public function testPunchOutReminderIsPreparedWhilePunchStillOpen(): void {
        $punch = new ActivePunch();
        $punch->setId(1);
        $this->activePunchMapper->method('findByIdOrNull')->with(1)->willReturn($punch);

        $notification = $this->buildNotification('punch_out_reminder', ['hours' => 11]);
        $this->assertSame($notification, $this->notifier->prepare($notification, 'de'));
    }

    public function testPunchOutReminderIsRetractedOncePunchedOut(): void {
        // Lazy retract (#588): once the punch row is gone (punched out) the
        // reminder is stale.
        $this->activePunchMapper->method('findByIdOrNull')->with(1)->willReturn(null);

        $this->expectException(UnknownNotificationException::class);
        $this->notifier->prepare($this->buildNotification('punch_out_reminder', ['hours' => 11]), 'de');
    }

    public function testForeignAppNotificationIsUnknown(): void {
        $notification = $this->createMock(INotification::class);
        $notification->method('getApp')->willReturn('some_other_app');

        $this->expectException(UnknownNotificationException::class);
        $this->notifier->prepare($notification, 'de');
    }

    public function testUnknownSubjectIsUnknown(): void {
        $this->expectException(UnknownNotificationException::class);
        $this->notifier->prepare($this->buildNotification('subject_that_does_not_exist', []), 'de');
    }

    public function testKnownNotificationIsPrepared(): void {
        $notification = $this->buildNotification('time_entries_approved', ['month' => 3, 'year' => 2026]);
        $this->assertSame($notification, $this->notifier->prepare($notification, 'de'));
    }

    public function testSetterRejectionIsDiscardedAsUnknown(): void {
        // #551 safety net: if an NC INotification setter rejects a value while
        // building a known notification, the resulting \InvalidArgumentException
        // must not escape prepare() (deprecated on NC 34+). It is converted to
        // UnknownNotificationException so the undisplayable notification is
        // discarded cleanly instead of spamming the log every cron run.
        $notification = $this->buildNotification('time_entries_approved', ['month' => 3, 'year' => 2026], subjectThrows: true);

        $this->expectException(UnknownNotificationException::class);
        $this->notifier->prepare($notification, 'de');
    }

    public function testIconIsSetAsAbsoluteUrl(): void {
        // #551 root cause: NC 34's setIcon() rejects a non-absolute URL, but
        // imagePath() returns a relative path. The notifier must wrap it in
        // getAbsoluteURL(); otherwise setIcon() throws and the notification
        // loses both its icon and its link on NC 34. This locks the icon in as
        // an absolute (http) URL so a regression to raw imagePath() fails here.
        $urlGenerator = $this->createMock(IURLGenerator::class);
        $urlGenerator->method('imagePath')
            ->willReturn('/custom_apps/worktime/img/app-dark.svg');
        $urlGenerator->method('getAbsoluteURL')
            ->willReturnCallback(static fn (string $path): string => 'http://localhost' . $path);
        $urlGenerator->method('linkToRouteAbsolute')
            ->willReturn('http://localhost/apps/worktime/');

        $l10n = $this->createMock(IL10N::class);
        $l10n->method('t')->willReturnCallback(static fn (string $text): string => $text);
        $l10nFactory = $this->createMock(IFactory::class);
        $l10nFactory->method('get')->willReturn($l10n);

        $notifier = new Notifier($urlGenerator, $l10nFactory, $this->createMock(ActivePunchMapper::class), $this->createMock(EntitlementService::class), $this->createMock(IDateTimeFormatter::class), $this->createMock(UserTimeZone::class), $this->createMock(ITimeFactory::class), $this->createMock(EmployeeMapper::class));

        $notification = $this->createMock(INotification::class);
        $notification->method('getApp')->willReturn(Application::APP_ID);
        $notification->method('getSubject')->willReturn('time_entries_approved');
        $notification->method('getSubjectParameters')->willReturn(['month' => 3, 'year' => 2026]);
        $notification->method('setParsedSubject')->willReturnSelf();
        $notification->method('setParsedMessage')->willReturnSelf();
        $notification->method('setLink')->willReturnSelf();
        $notification->expects($this->once())
            ->method('setIcon')
            ->with($this->stringStartsWith('http'))
            ->willReturnSelf();

        $notifier->prepare($notification, 'de');
    }

    /**
     * @param array<string, mixed> $params
     */
    private function format(array $params, string $languageCode): string {
        return $this->formatMonthYear->invoke($this->notifier, $params, $languageCode);
    }

    public function testKeepsPreRenderedMonthYearOfOlderNotifications(): void {
        // Notifications written before this change are still in the database and
        // carry a pre-rendered string. Dropping it would make prepare() fail and
        // hide the whole entry from the notification panel.
        $this->assertSame('Mai 2026', $this->format(['monthYear' => 'Mai 2026'], 'en'));
    }

    public function testFallsBackToYearOnUnusableMonth(): void {
        $this->assertSame('2026', $this->format(['month' => 0, 'year' => 2026], 'de'));
        $this->assertSame('2026', $this->format(['month' => 13, 'year' => 2026], 'de'));
    }

    public function testDoesNotFailOnMissingParameters(): void {
        $this->assertSame('0', $this->format([], 'de'));
    }

    /**
     * @dataProvider localisedMonths
     */
    public function testUsesRecipientLanguage(string $languageCode, string $expected): void {
        if (!class_exists(\IntlDateFormatter::class)) {
            $this->markTestSkipped('intl not available in this PHP build; the numeric fallback applies instead');
        }

        $this->assertSame($expected, $this->format(['month' => 3, 'year' => 2026], $languageCode));
    }

    /**
     * @return array<string, array{string, string}>
     */
    public static function localisedMonths(): array {
        return [
            'german' => ['de', 'März 2026'],
            'english' => ['en', 'March 2026'],
            'czech' => ['cs', 'březen 2026'],
        ];
    }

    public function testNumericFallbackWithoutIntl(): void {
        if (class_exists(\IntlDateFormatter::class)) {
            $this->markTestSkipped('intl is available, so the localised path is used');
        }

        $this->assertSame('03/2026', $this->format(['month' => 3, 'year' => 2026], 'de'));
    }

    /**
     * @param array<string, mixed> $params
     */
    private function renderAbsenceSubject(array $params): string {
        $l10n = $this->createMock(IL10N::class);
        $l10n->method('t')->willReturnCallback(
            static fn (string $text, $p = []): string => vsprintf($text === 'Urlaub' ? 'Vacation' : $text, (array)$p)
        );
        $l10nFactory = $this->createMock(IFactory::class);
        $l10nFactory->method('get')->willReturn($l10n);
        $notifier = new Notifier($this->createMock(IURLGenerator::class), $l10nFactory, $this->activePunchMapper, $this->createMock(EntitlementService::class), $this->createMock(IDateTimeFormatter::class), $this->createMock(UserTimeZone::class), $this->createMock(ITimeFactory::class), $this->createMock(EmployeeMapper::class));

        $subject = null;
        $notification = $this->createMock(INotification::class);
        $notification->method('getApp')->willReturn(Application::APP_ID);
        $notification->method('getSubject')->willReturn('absence_approved');
        $notification->method('getSubjectParameters')->willReturn($params);
        $notification->method('setParsedSubject')->willReturnCallback(
            function (string $s) use (&$subject, $notification) {
                $subject = $s;
                return $notification;
            }
        );
        $notification->method('setIcon')->willReturnSelf();
        $notification->method('setLink')->willReturnSelf();
        $notifier->prepare($notification, 'en');
        return (string)$subject;
    }

    public function testAbsenceTypeIsTranslatedForRecipient(): void {
        $this->assertSame(
            'Deine Abwesenheit (Vacation, 01.08. - 05.08.) wurde genehmigt',
            $this->renderAbsenceSubject(['absenceType' => 'vacation', 'typeName' => 'Urlaub', 'startDate' => '01.08.', 'endDate' => '05.08.'])
        );
    }

    public function testOlderNotificationFallsBackToStoredTypeName(): void {
        $this->assertSame(
            'Deine Abwesenheit (Krank, 01.08. - 05.08.) wurde genehmigt',
            $this->renderAbsenceSubject(['typeName' => 'Krank', 'startDate' => '01.08.', 'endDate' => '05.08.'])
        );
    }

    /**
     * @param array<string, mixed> $params
     */
    private function renderSubject(string $subject, array $params): string {
        $l10n = $this->createMock(IL10N::class);
        $l10n->method('t')->willReturnCallback(
            static fn (string $text, $p = []): string => vsprintf($text, (array)$p)
        );
        $l10nFactory = $this->createMock(IFactory::class);
        $l10nFactory->method('get')->willReturn($l10n);
        $notifier = new Notifier($this->createMock(IURLGenerator::class), $l10nFactory, $this->activePunchMapper, $this->createMock(EntitlementService::class), $this->createMock(IDateTimeFormatter::class), $this->createMock(UserTimeZone::class), $this->createMock(ITimeFactory::class), $this->createMock(EmployeeMapper::class));

        $rendered = null;
        $notification = $this->createMock(INotification::class);
        $notification->method('getApp')->willReturn(Application::APP_ID);
        $notification->method('getSubject')->willReturn($subject);
        $notification->method('getSubjectParameters')->willReturn($params);
        $notification->method('setParsedSubject')->willReturnCallback(
            function (string $s) use (&$rendered, $notification) {
                $rendered = $s;
                return $notification;
            }
        );
        $notification->method('setIcon')->willReturnSelf();
        $notification->method('setLink')->willReturnSelf();
        $notifier->prepare($notification, 'de');
        return (string)$rendered;
    }

    public function testCancellationNamesTheEmployeeOnlyWhenTheyCancelled(): void {
        $params = ['employeeName' => 'Erika Muster', 'absenceType' => 'vacation', 'typeName' => 'Urlaub', 'startDate' => '01.08.', 'endDate' => '05.08.'];

        $own = 'Erika Muster hat Abwesenheit (Urlaub, 01.08. - 05.08.) storniert';
        $this->assertSame($own, $this->renderSubject('absence_cancelled', $params + ['byEmployee' => true]));
        $this->assertSame($own, $this->renderSubject('absence_cancelled', $params));
        $this->assertSame(
            'Die Abwesenheit von Erika Muster (Urlaub, 01.08. - 05.08.) wurde storniert',
            $this->renderSubject('absence_cancelled', $params + ['byEmployee' => false])
        );
    }

    public function testRejectedShowsReason(): void {
        $this->assertStringContainsString(
            'Bitte 14.10. prüfen',
            $this->renderSubject('time_entries_rejected', ['month' => 10, 'year' => 2026, 'reason' => 'Bitte 14.10. prüfen'])
        );
    }

    public function testRejectedWithoutReasonKeepsOldText(): void {
        $this->assertStringStartsWith(
            'Deine Zeiteinträge für ',
            $this->renderSubject('time_entries_rejected', ['month' => 10, 'year' => 2026])
        );
    }

    private function endNotifier(string $tier): Notifier {
        $l10n = $this->createMock(IL10N::class);
        $l10n->method('t')->willReturnCallback(static fn (string $text, array $p = []): string => vsprintf($text, $p));
        $l10nFactory = $this->createMock(IFactory::class);
        $l10nFactory->method('get')->willReturn($l10n);
        $urls = $this->createMock(IURLGenerator::class);
        $urls->method('getAbsoluteURL')->willReturnArgument(0);
        $urls->method('imagePath')->willReturn('/apps/worktime/img/app-dark.svg');
        $entitlement = $this->createMock(EntitlementService::class);
        $entitlement->method('tier')->willReturn($tier);
        return new Notifier($urls, $l10nFactory, $this->activePunchMapper, $entitlement, $this->createMock(IDateTimeFormatter::class), $this->createMock(UserTimeZone::class), $this->createMock(ITimeFactory::class), $this->createMock(EmployeeMapper::class));
    }

    public function testWerkPlusEndNamesTheGatedFeaturesAndOffersRenewal(): void {
        $notification = $this->createMock(INotification::class);
        $notification->method('getApp')->willReturn(Application::APP_ID);
        $notification->method('getSubject')->willReturn(Notifier::SUBJECT_WERKPLUS_END);
        $notification->method('getSubjectParameters')->willReturn(['until' => 1796134323]);
        $notification->method('setIcon')->willReturnSelf();
        $action = $this->createMock(IAction::class);
        $action->method('setLabel')->willReturnSelf();
        $action->expects($this->once())->method('setParsedLabel')->with('WerkPlus verlängern')->willReturnSelf();
        $action->method('setPrimary')->willReturnSelf();
        $action->expects($this->once())->method('setLink')->with('https://werkwolke.de/preis?app=worktime', IAction::TYPE_WEB)->willReturnSelf();
        $notification->method('createAction')->willReturn($action);
        $notification->expects($this->once())->method('addParsedAction')->with($action)->willReturnSelf();
        $notification->expects($this->once())->method('setParsedSubject')
            ->with('WerkPlus ist für diese Nextcloud nicht mehr aktiv. Zeiterfassung nur über die Stempeluhr, Monatsabschluss durch Mitarbeitende, Projektbudget und Spesen, Abwesenheiten im Projekt-Export, Buchungssperre nach Projektlaufzeit, Projektzuschläge, Abgegoltene Überstunden, Zeitzuschläge, Begrenzung beim Jahresübertrag sind jetzt aus, deine gespeicherten Daten bleiben erhalten.')
            ->willReturnSelf();

        $this->endNotifier('free')->prepare($notification, 'de');
    }

    public function testWerkPlusEndIsOutdatedOnceWerkPlusIsActiveAgain(): void {
        $notification = $this->createMock(INotification::class);
        $notification->method('getApp')->willReturn(Application::APP_ID);
        $notification->method('getSubject')->willReturn(Notifier::SUBJECT_WERKPLUS_END);
        $this->expectException(AlreadyProcessedException::class);

        $this->endNotifier('werkplus')->prepare($notification, 'de');
    }

    public function testEveryGatedFlagHasALabel(): void {
        $l = $this->createMock(IL10N::class);
        $l->method('t')->willReturnArgument(0);

        foreach (EntitlementService::GATED_FLAGS as $flag) {
            $this->assertArrayHasKey($flag, Notifier::featureLabels($l));
        }
    }

    public function testEndNoticeMatchesTheEnglishContractText(): void {
        $en = json_decode((string)file_get_contents(__DIR__ . '/../../../l10n/en.json'), true)['translations'];

        $this->assertSame('WerkPlus is no longer active for this Nextcloud. %s are now off; your saved data is kept.', $en['WerkPlus ist für diese Nextcloud nicht mehr aktiv. %s sind jetzt aus, deine gespeicherten Daten bleiben erhalten.'] ?? null);
        $this->assertSame('Renew WerkPlus', $en['WerkPlus verlängern'] ?? null);
    }

    private const TRIAL_END = 1_796_134_323;

    private function trialNotifier(string $tier, ?int $trialEndsAt, int $now, ?\DateTimeZone &$usedZone = null): Notifier {
        $l10n = $this->createMock(IL10N::class);
        $l10n->method('t')->willReturnCallback(static fn (string $text, array $p = []): string => vsprintf($text, $p));
        $l10nFactory = $this->createMock(IFactory::class);
        $l10nFactory->method('get')->willReturn($l10n);
        $urls = $this->createMock(IURLGenerator::class);
        $urls->method('getAbsoluteURL')->willReturnArgument(0);
        $urls->method('imagePath')->willReturn('/apps/worktime/img/app-dark.svg');
        $entitlement = $this->createMock(EntitlementService::class);
        $entitlement->method('tier')->willReturn($tier);
        $entitlement->method('trialEndsAt')->willReturn($trialEndsAt);
        $zones = $this->createMock(UserTimeZone::class);
        $zones->method('getTimeZone')->willReturnCallback(function (int|false $timestamp, ?string $userId) {
            $this->assertSame([self::TRIAL_END, 'alice'], [$timestamp, $userId]);
            return new \DateTimeZone('Pacific/Kiritimati');
        });
        $dates = $this->createMock(IDateTimeFormatter::class);
        $dates->method('formatDate')->willReturnCallback(function ($timestamp, string $format, ?\DateTimeZone $zone) use (&$usedZone): string {
            $usedZone = $zone;
            return (new \DateTime('@' . $timestamp))->setTimezone($zone)->format('d.m.Y');
        });
        $time = $this->createMock(ITimeFactory::class);
        $time->method('getTime')->willReturn($now);
        return new Notifier($urls, $l10nFactory, $this->activePunchMapper, $entitlement, $dates, $zones, $time, $this->createMock(EmployeeMapper::class));
    }

    private function trialNotification(string $stage, ?string $subject = null, ?string $message = null): INotification {
        $notification = $this->createMock(INotification::class);
        $notification->method('getApp')->willReturn(Application::APP_ID);
        $notification->method('getUser')->willReturn('alice');
        $notification->method('getSubject')->willReturn(Notifier::SUBJECT_TRIAL);
        $notification->method('getSubjectParameters')->willReturn(['stage' => $stage, 'trialEnd' => self::TRIAL_END]);
        $notification->method('setIcon')->willReturnSelf();
        $action = $this->createMock(IAction::class);
        $action->method('setLabel')->willReturnSelf();
        $action->method('setParsedLabel')->with('Jetzt kaufen')->willReturnSelf();
        $action->method('setPrimary')->willReturnSelf();
        $action->method('setLink')->with('https://werkwolke.de/preis?app=worktime', IAction::TYPE_WEB)->willReturnSelf();
        $notification->method('createAction')->willReturn($action);
        $notification->method('addParsedAction')->willReturnSelf();
        if ($subject !== null) {
            $notification->expects($this->once())->method('setParsedSubject')->with($subject)->willReturnSelf();
        } else {
            $notification->method('setParsedSubject')->willReturnSelf();
        }
        if ($message !== null) {
            $notification->expects($this->once())->method('setParsedMessage')->with($message)->willReturnSelf();
        } else {
            $notification->method('setParsedMessage')->willReturnSelf();
        }
        return $notification;
    }

    public function testTrialReminderNamesTheEndInTheTimeZoneOfTheRecipient(): void {
        $zone = null;
        $notification = $this->trialNotification(
            '7d',
            'Der WerkPlus-Testzeitraum endet am ' . (new \DateTime('@' . self::TRIAL_END))->setTimezone(new \DateTimeZone('Pacific/Kiritimati'))->format('d.m.Y') . '.',
            'Danach läuft WorkTime im freien Umfang weiter, deine Daten bleiben erhalten.',
        );
        $notification->expects($this->once())->method('addParsedAction');

        $this->trialNotifier('werkplus', self::TRIAL_END, self::TRIAL_END - 5 * 86400, $zone)->prepare($notification, 'de');
        $this->assertSame('Pacific/Kiritimati', $zone?->getName());
    }

    public function testTrialEndNoticeSaysTheTrialIsOverAndOffersTheBuyLink(): void {
        $notification = $this->trialNotification(
            'end',
            'Der WerkPlus-Testzeitraum ist beendet.',
            'WorkTime läuft im freien Umfang weiter, deine Daten bleiben erhalten.',
        );
        $notification->expects($this->once())->method('addParsedAction');

        $this->trialNotifier('free', null, self::TRIAL_END + 3600)->prepare($notification, 'de');
    }

    /**
     * @return array<string, array{string, string, ?int, int}>
     */
    public static function outdatedTrialNotices(): array {
        return [
            '7 Tage, schon gekauft' => ['7d', 'werkplus', null, self::TRIAL_END - 5 * 86400],
            '7 Tage, 1-Tag-Stufe erreicht' => ['7d', 'werkplus', self::TRIAL_END, self::TRIAL_END - 3600],
            '7 Tage, neuer Testzeitraum' => ['7d', 'werkplus', self::TRIAL_END + 90 * 86400, self::TRIAL_END - 5 * 86400],
            '1 Tag, Ende erreicht' => ['1d', 'free', self::TRIAL_END, self::TRIAL_END + 1],
            '1 Tag, schon gekauft' => ['1d', 'werkplus', null, self::TRIAL_END - 3600],
            'beendet, inzwischen gekauft' => ['end', 'werkplus', null, self::TRIAL_END + 3600],
            'unbekannte Stufe' => ['3d', 'werkplus', self::TRIAL_END, self::TRIAL_END - 3600],
        ];
    }

    #[\PHPUnit\Framework\Attributes\DataProvider('outdatedTrialNotices')]
    public function testOutdatedTrialNoticesAreDiscarded(string $stage, string $tier, ?int $trialEndsAt, int $now): void {
        $this->expectException(AlreadyProcessedException::class);
        $this->trialNotifier($tier, $trialEndsAt, $now)->prepare($this->trialNotification($stage), 'de');
    }

    public function testTrialEndNoticeStaysWhileANewTrialRuns(): void {
        $notification = $this->trialNotification('end', 'Der WerkPlus-Testzeitraum ist beendet.');
        $this->trialNotifier('werkplus', self::TRIAL_END + 90 * 86400, self::TRIAL_END + 3600)->prepare($notification, 'de');
    }
}
