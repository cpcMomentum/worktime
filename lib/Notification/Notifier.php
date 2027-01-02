<?php

/**
 * SPDX-FileCopyrightText: 2026 Axel Deffner <axel@cpcmomentum.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

declare(strict_types=1);

namespace OCA\WorkTime\Notification;

use OCA\WorkTime\AppInfo\Application;
use OCA\WorkTime\Db\Absence;
use OCA\WorkTime\Db\ActivePunchMapper;
use OCA\WorkTime\Db\EmployeeMapper;
use OCA\WorkTime\License\EntitlementService;
use OCA\WorkTime\License\TrialNoticeService;
use OCA\WorkTime\License\WerkPlusLinks;
use OCA\WorkTime\Service\UserTimeZone;
use OCP\AppFramework\Db\DoesNotExistException;
use OCP\AppFramework\Utility\ITimeFactory;
use OCP\IDateTimeFormatter;
use OCP\IL10N;
use OCP\IURLGenerator;
use OCP\L10N\IFactory;
use OCP\Notification\AlreadyProcessedException;
use OCP\Notification\IAction;
use OCP\Notification\INotification;
use OCP\Notification\INotifier;
use OCP\Notification\UnknownNotificationException;

class Notifier implements INotifier {

	public const SUBJECT_WERKPLUS_END = 'werkplus_end';
	public const OBJECT_WERKPLUS_END = 'werkplus_end';
	public const SUBJECT_OVERTIME_PAYOUT = 'overtime_payout';
	public const SUBJECT_DELETION_REQUESTED = 'employee_deletion_requested';
	public const SUBJECT_DELETION_REMINDER = 'employee_deletion_reminder';
	public const OBJECT_DELETION = 'employee_deletion';
	public const SUBJECT_TRIAL = 'werkplus_trial';
	public const OBJECT_TRIAL = 'werkplus_trial';

	public function __construct(
		private IURLGenerator $urlGenerator,
		private IFactory $l10nFactory,
		private ActivePunchMapper $activePunchMapper,
		private EntitlementService $entitlement,
		private IDateTimeFormatter $dateTimeFormatter,
		private UserTimeZone $userTimeZone,
		private ITimeFactory $timeFactory,
		private EmployeeMapper $employeeMapper,
	) {
	}

	public function getID(): string {
		return Application::APP_ID;
	}

	public function getName(): string {
		return 'WorkTime';
	}

	public function prepare(INotification $notification, string $languageCode): INotification {
		if ($notification->getApp() !== Application::APP_ID) {
			throw new UnknownNotificationException();
		}
		if ($notification->getSubject() === self::SUBJECT_WERKPLUS_END) {
			return $this->prepareWerkPlusEnd($notification, $this->l10nFactory->get(Application::APP_ID, $languageCode));
		}
		if ($notification->getSubject() === self::SUBJECT_TRIAL) {
			return $this->prepareTrial($notification, $this->l10nFactory->get(Application::APP_ID, $languageCode));
		}

		try {
			return $this->prepareWorkTimeNotification($notification, $languageCode);
		} catch (UnknownNotificationException $e) {
			// Genuinely unknown subject — let NC handle it.
			throw $e;
		} catch (\InvalidArgumentException $e) {
			// Safety net: an NC INotification setter rejected a value while
			// building a known notification. The concrete #551 cause (a relative
			// icon URL) is fixed above with getAbsoluteURL(), so this should no
			// longer fire in normal operation; it stays to guard against any
			// other setter rejection on a future NC version. NC 34+ deprecates
			// letting \InvalidArgumentException escape prepare(), so convert it
			// and discard the undisplayable notification cleanly.
			throw new UnknownNotificationException();
		}
	}

	/**
	 * Build a known WorkTime notification. Any \InvalidArgumentException raised
	 * by an NC setter while building it (e.g. a value NC rejects on a given
	 * version) is caught and handled by prepare().
	 */
	private function prepareWorkTimeNotification(INotification $notification, string $languageCode): INotification {
		$l = $this->l10nFactory->get(Application::APP_ID, $languageCode);
		$params = $notification->getSubjectParameters();
		// Older notifications only stored the German name, newer ones the type.
		$typeName = isset($params['absenceType']) ? Absence::typeLabel($l, (string)$params['absenceType']) : (string)($params['typeName'] ?? '');
		$monthYear = $this->formatMonthYear($params, $languageCode);

		$page = '';

		switch ($notification->getSubject()) {
			case 'absence_submitted':
				$notification->setParsedSubject(
					$l->t(
						'%1$s hat eine Abwesenheit (%2$s, %3$s - %4$s) zur Genehmigung eingereicht',
						[
							$params['employeeName'],
							$typeName,
							$params['startDate'],
							$params['endDate'],
						]
					)
				);
				break;

			case 'absence_approved':
				$notification->setParsedSubject(
					$l->t(
						'Deine Abwesenheit (%1$s, %2$s - %3$s) wurde genehmigt',
						[
							$typeName,
							$params['startDate'],
							$params['endDate'],
						]
					)
				);
				break;

			case 'absence_rejected':
				$notification->setParsedSubject(
					$l->t(
						'Deine Abwesenheit (%1$s, %2$s - %3$s) wurde abgelehnt',
						[
							$typeName,
							$params['startDate'],
							$params['endDate'],
						]
					)
				);
				break;

			case 'absence_informational':
				$notification->setParsedSubject(
					$l->t(
						'Information: %1$s ist abwesend (%2$s, %3$s - %4$s)',
						[
							$params['employeeName'],
							$typeName,
							$params['startDate'],
							$params['endDate'],
						]
					)
				);
				break;

			case 'absence_cancelled':
				$cancelled = [
					$params['employeeName'],
					$typeName,
					$params['startDate'],
					$params['endDate'],
				];
				$notification->setParsedSubject(($params['byEmployee'] ?? true)
					? $l->t('%1$s hat Abwesenheit (%2$s, %3$s - %4$s) storniert', $cancelled)
					: $l->t('Die Abwesenheit von %1$s (%2$s, %3$s - %4$s) wurde storniert', $cancelled));
				break;

			case 'time_entries_submitted':
				$notification->setParsedSubject(
					$l->t(
						'%1$s hat Zeiteinträge für %2$s zur Genehmigung eingereicht',
						[
							$params['employeeName'],
							$monthYear,
						]
					)
				);
				break;

			case 'time_entries_approved':
				$notification->setParsedSubject(
					$l->t(
						'Deine Zeiteinträge für %s wurden genehmigt',
						[$monthYear]
					)
				);
				break;

			case 'emergency_work_recorded':
				$notification->setParsedSubject(
					$l->t(
						'%1$s hat Notarbeit im Urlaub am %2$s erfasst',
						[
							$params['employeeName'] ?? '',
							$params['date'] ?? '',
						]
					)
				);
				break;

			case 'time_entries_rejected':
				if (!empty($params['reason'])) {
					$notification->setParsedSubject(
						$l->t(
							'Deine Zeiteinträge für %1$s wurden abgelehnt (Grund: %2$s)',
							[$monthYear, $params['reason']]
						)
					);
				} else {
					$notification->setParsedSubject(
						$l->t(
							'Deine Zeiteinträge für %s wurden abgelehnt',
							[$monthYear]
						)
					);
				}
				break;

			case 'time_entries_reopened':
				if (!empty($params['reason'])) {
					$notification->setParsedSubject(
						$l->t(
							'Die Genehmigung deiner Zeiteinträge für %1$s wurde zurückgenommen (Grund: %2$s). Bitte erneut einreichen.',
							[$monthYear, $params['reason']]
						)
					);
				} else {
					$notification->setParsedSubject(
						$l->t(
							'Die Genehmigung deiner Zeiteinträge für %s wurde zurückgenommen. Bitte erneut einreichen.',
							[$monthYear]
						)
					);
				}
				break;

			case self::SUBJECT_OVERTIME_PAYOUT:
				// A calendar day without a time: format it in the zone it is parsed in.
				$utc = new \DateTimeZone('UTC');
				$minutes = (int)$params['minutes'];
				$notification->setParsedSubject(
					$l->t('Für dich wurde eine Auszahlung von %1$s h Überstunden zum %2$s eingetragen', [
						sprintf('%d:%02d', intdiv($minutes, 60), $minutes % 60),
						$this->dateTimeFormatter->formatDate(new \DateTime((string)$params['date'], $utc), 'long', $utc, $l),
					])
				);
				break;

			case self::SUBJECT_DELETION_REQUESTED:
			case self::SUBJECT_DELETION_REMINDER:
				try {
					$name = $this->employeeMapper->find((int)$params['employeeId'])->getFullName();
				} catch (DoesNotExistException) {
					throw new AlreadyProcessedException();
				}
				$dueAt = (int)$params['dueAt'];
				$date = $this->dateTimeFormatter->formatDate($dueAt, 'long', $this->userTimeZone->getTimeZone($dueAt, $notification->getUser()), $l);
				if ($notification->getSubject() === self::SUBJECT_DELETION_REQUESTED) {
					$notification->setParsedSubject($l->t('%1$s hat die Löschung von %2$s beantragt', [$params['requestedByName'], $name]));
					$notification->setParsedMessage($l->t('Bestätigt eine zweite Person, wird sofort gelöscht, sonst am %s. Bis dahin lässt sich der Antrag widerrufen.', [$date]));
				} else {
					$notification->setParsedSubject($l->t('Die Daten von %1$s werden am %2$s gelöscht', [$name, $date]));
					$notification->setParsedMessage($l->t('Bis dahin lässt sich der Antrag in der Verwaltung unter Mitarbeiter widerrufen.'));
				}
				$page = '#/settings?sec=sec-mitarbeiter';
				break;

			case 'archive_failed':
				$notification->setParsedSubject(
					$l->t(
						'PDF-Archivierung für %1$s (%2$s) ist fehlgeschlagen',
						[$params['employeeName'], $monthYear]
					)
				);
				if (!empty($params['error'])) {
					$notification->setParsedMessage(
						$l->t('Fehler: %s', [$params['error']])
					);
				}
				break;

			case 'project_budget_threshold':
				$notification->setParsedSubject(
					(int)$params['level'] >= 100
						? $l->t('Das Budget von Projekt %s ist ausgeschöpft', [$params['projectName']])
						: $l->t('Projekt %1$s hat %2$s %% seines Budgets erreicht', [$params['projectName'], (string)$params['level']])
				);
				break;

			case 'punch_pause_reminder':
				// Lazy retract (#588): if the break is no longer running (resumed,
				// punched out, or gone) the reminder is stale — discard it.
				$punch = $this->activePunchMapper->findByIdOrNull((int)$notification->getObjectId());
				if ($punch === null || !$punch->isPaused()) {
					throw new UnknownNotificationException();
				}
				$notification->setParsedSubject(
					$l->t('Bist du noch in der Pause? Sie läuft seit über %d Minuten.', [(int)($params['maxPause'] ?? 60)])
				);
				break;

			case 'punch_out_reminder':
				// Lazy retract (#588): once punched out (row gone) the reminder is
				// stale.
				$punch = $this->activePunchMapper->findByIdOrNull((int)$notification->getObjectId());
				if ($punch === null) {
					throw new UnknownNotificationException();
				}
				$notification->setParsedSubject(
					$l->t('Du bist seit über %d Stunden eingestempelt. Nicht vergessen auszustempeln.', [(int)($params['hours'] ?? 10)])
				);
				break;

			default:
				throw new UnknownNotificationException();
		}

		// #551: NC 34's setIcon() rejects anything that is not an absolute
		// http(s) URL, and imagePath() returns a relative path. Passing the raw
		// imagePath() throws InvalidValueException (⊂ \InvalidArgumentException),
		// which aborts prepare() before setLink() — the notification then loses
		// both its icon and its link (and NC 34 logs the throw on every cycle).
		// Wrap it in getAbsoluteURL() so the icon is a valid absolute URL.
		$notification->setIcon(
			$this->urlGenerator->getAbsoluteURL(
				$this->urlGenerator->imagePath(Application::APP_ID, 'app-dark.svg')
			)
		);
		$notification->setLink(
			$this->urlGenerator->linkToRouteAbsolute('worktime.page.index') . $page
		);

		return $notification;
	}

	/**
	 * Month and year in the recipient's language (#537).
	 *
	 * Notifications written before this change carry a pre-rendered German
	 * `monthYear` string and are still sitting in the notification table. They
	 * keep their old text rather than breaking — a missing parameter would make
	 * prepare() fail and hide the whole entry from the panel.
	 *
	 * @param array<string, mixed> $params
	 */
	private function formatMonthYear(array $params, string $languageCode): string {
		if (isset($params['monthYear'])) {
			return (string)$params['monthYear'];
		}

		$month = (int)($params['month'] ?? 0);
		$year = (int)($params['year'] ?? 0);
		if ($month < 1 || $month > 12) {
			return (string)$year;
		}

		if (class_exists(\IntlDateFormatter::class)) {
			$formatter = new \IntlDateFormatter(
				$languageCode,
				\IntlDateFormatter::LONG,
				\IntlDateFormatter::NONE,
				null,
				null,
				// Standalone month name ("März"), not the genitive form some
				// languages use inside a full date.
				'LLLL yyyy'
			);
			$formatted = $formatter->format(mktime(0, 0, 0, $month, 1, $year));
			if ($formatted !== false) {
				return $formatted;
			}
		}

		// Without intl a numeric month still says which month is meant.
		return sprintf('%02d/%04d', $month, $year);
	}

	private function prepareWerkPlusEnd(INotification $notification, IL10N $l10n): INotification {
		if ($this->entitlement->tier() === 'werkplus') {
			throw new AlreadyProcessedException();
		}
		$labels = self::featureLabels($l10n);
		$features = implode(', ', array_map(static fn (string $flag) => $labels[$flag], EntitlementService::GATED_FLAGS));
		$notification->setParsedSubject($l10n->t('WerkPlus ist für diese Nextcloud nicht mehr aktiv. %s sind jetzt aus, deine gespeicherten Daten bleiben erhalten.', [$features]));
		$notification->setIcon($this->urlGenerator->getAbsoluteURL($this->urlGenerator->imagePath(Application::APP_ID, 'app-dark.svg')));
		$renew = $notification->createAction();
		$renew->setLabel('renew')
			->setParsedLabel($l10n->t('WerkPlus verlängern'))
			->setLink(WerkPlusLinks::BUY, IAction::TYPE_WEB)
			->setPrimary(true);
		$notification->addParsedAction($renew);
		return $notification;
	}

	private function prepareTrial(INotification $notification, IL10N $l10n): INotification {
		$params = $notification->getSubjectParameters();
		$stage = $params['stage'] ?? null;
		$trialEnd = (int)($params['trialEnd'] ?? 0);
		if (!$this->isTrialNoticeCurrent($stage, $trialEnd)) {
			throw new AlreadyProcessedException();
		}
		if ($stage === TrialNoticeService::STAGE_END) {
			$notification->setParsedSubject($l10n->t('Der WerkPlus-Testzeitraum ist beendet.'));
			$notification->setParsedMessage($l10n->t('WorkTime läuft im freien Umfang weiter, deine Daten bleiben erhalten.'));
		} else {
			$zone = $this->userTimeZone->getTimeZone($trialEnd, $notification->getUser());
			$date = $this->dateTimeFormatter->formatDate($trialEnd, 'long', $zone, $l10n);
			$notification->setParsedSubject($l10n->t('Der WerkPlus-Testzeitraum endet am %s.', [$date]));
			$notification->setParsedMessage($l10n->t('Danach läuft WorkTime im freien Umfang weiter, deine Daten bleiben erhalten.'));
		}
		$notification->setIcon($this->urlGenerator->getAbsoluteURL($this->urlGenerator->imagePath(Application::APP_ID, 'app-dark.svg')));
		$buy = $notification->createAction();
		$buy->setLabel('buy')
			->setParsedLabel($l10n->t('Jetzt kaufen'))
			->setLink(WerkPlusLinks::BUY, IAction::TYPE_WEB)
			->setPrimary(true);
		$notification->addParsedAction($buy);
		return $notification;
	}

	// Vorab-Erinnerungen enden mit Kauf, naechster Stufe oder neuem Testzeitraum; die Endmeldung nur mit Kauf.
	private function isTrialNoticeCurrent(mixed $stage, int $trialEnd): bool {
		$trialEndsAt = $this->entitlement->trialEndsAt();
		$now = $this->timeFactory->getTime();
		return match ($stage) {
			TrialNoticeService::STAGE_7D => $trialEndsAt === $trialEnd && $now < $trialEnd - 86400,
			TrialNoticeService::STAGE_1D => $trialEndsAt === $trialEnd && $now < $trialEnd,
			TrialNoticeService::STAGE_END => !($this->entitlement->tier() === 'werkplus' && $trialEndsAt === null),
			default => false,
		};
	}

	/** @return array<string, string> literale t()-Aufrufe, damit die Extraktion die Texte findet */
	public static function featureLabels(IL10N $l10n): array {
		return [
			'wt_punch_only' => $l10n->t('Zeiterfassung nur über die Stempeluhr'),
			'wt_month_close' => $l10n->t('Monatsabschluss durch Mitarbeitende'),
			'wt_project_budget' => $l10n->t('Projektbudget und Spesen'),
			'wt_export_absences' => $l10n->t('Abwesenheiten im Projekt-Export'),
			'wt_project_term' => $l10n->t('Buchungssperre nach Projektlaufzeit'),
			'wt_project_surcharges' => $l10n->t('Projektzuschläge'),
			'wt_overtime_flat' => $l10n->t('Abgegoltene Überstunden'),
			'wt_time_surcharges' => $l10n->t('Zeitzuschläge'),
			'wt_carryover_cap' => $l10n->t('Begrenzung beim Jahresübertrag'),
		];
	}
}
