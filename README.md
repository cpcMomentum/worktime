# WorkTime

Nextcloud App zur Arbeitszeiterfassung für Unternehmen.

## Features

- **Zeiterfassung**: Tägliche Arbeitszeiten mit Start, Ende und Pause erfassen
- **Pausenberechnung**: Automatischer Vorschlag gemäß §4 ArbZG (deutsches Arbeitszeitgesetz)
- **Projekterfassung**: Zeiteinträge optional Projekten zuordnen
- **Monatsübersicht**: Soll/Ist-Vergleich mit Überstundenberechnung
- **PDF-Export**: Monatsbericht als PDF herunterladen
- **Abwesenheitsverwaltung**: Urlaub, Krankheit, Sonderurlaub etc.
- **Urlaubskonto**: Automatische Berechnung verbleibender Urlaubstage
- **Feiertage**: Automatische Generierung deutscher Feiertage pro Bundesland
- **Team-Übersicht**: Vorgesetzte sehen Statistiken ihrer Teammitglieder
- **Genehmigungsworkflow**: Optionale Freigabe von Zeiteinträgen und Abwesenheiten

## Voraussetzungen

- Nextcloud 33 bis 35
- PHP 8.2+
- MySQL/MariaDB oder PostgreSQL

## Installation

### Über den App Store (empfohlen)

In Nextcloud als Admin unter **Apps** nach „WorkTime“ suchen und auf **Herunterladen und aktivieren** klicken. Alternativ auf der Kommandozeile:

```bash
sudo -u www-data php occ app:install worktime
```

### Manuell, ohne App Store

Das signierte Paket `worktime-vX.Y.Z.tar.gz` von der [Releases-Seite](https://github.com/cpcMomentum/worktime/releases) laden und in das App-Verzeichnis entpacken (meist `custom_apps/`, bei manchen Installationen `apps/`):

```bash
cd /var/www/nextcloud/custom_apps
sudo -u www-data tar xzf /pfad/zu/worktime-vX.Y.Z.tar.gz
sudo -u www-data php /var/www/nextcloud/occ app:enable worktime
```

`composer` und `npm` sind dafür nicht nötig: Das Paket enthält die PHP-Abhängigkeiten (`vendor/`, unter anderem für den PDF-Export) und das fertig gebaute Frontend (`js/`, `css/`).

## Konfiguration

### Ersteinrichtung

1. Als Admin die App öffnen → Verwaltung
2. Firmennamen und Standard-Bundesland setzen
3. Feiertage für das aktuelle/nächste Jahr generieren
4. Mitarbeiter anlegen (Employees)

### Berechtigungssystem

| Rolle | Beschreibung |
|-------|--------------|
| **Admin** | Voller Zugriff auf alle Funktionen |
| **HR Manager** | Kann Mitarbeiter, Projekte und Feiertage verwalten |
| **Vorgesetzter** | Kann Zeiteinträge/Abwesenheiten seines Teams genehmigen |
| **Mitarbeiter** | Kann eigene Zeiten und Abwesenheiten erfassen |

### Pausenregelung (§4 ArbZG)

Die App schlägt automatisch Pausenzeiten vor:
- **≤6h Arbeitszeit**: Keine Pause erforderlich
- **>6h bis 9h**: 30 Minuten Pause
- **>9h**: 45 Minuten Pause

Die Werte sind in der Verwaltung konfigurierbar. Der Server erlaubt Pausen von 0 bis 120 Minuten und eine Höchstarbeitszeit von 1 bis 24 Stunden. Lücken zwischen Einträgen zählen nur ab 15 Minuten als Pause.

### Prüfstufen für Pausen und Höchstarbeitszeit

Die Firmeneinstellung hat drei Stufen:
- **Aus**: keine Hinweise.
- **Warnung** (ab Werk): der Tag zeigt einen Hinweis, gespeichert wird immer.
- **Sperre**: ein von Hand angelegter oder in den Zeiten geänderter Eintrag, der Höchstarbeitszeit oder Mindestpause verletzt, wird abgelehnt. Ein Tag, der schon verletzt ist, lässt sich weiter verbessern (kürzer oder mehr Pause), aber nicht verschlechtern. Freigabe und Ablehnung sind nie gesperrt. Wird ein Eintrag auf einen anderen Tag verschoben, wird der Tag, den er verlässt, nicht erneut geprüft, genauso wie beim Löschen.

Das Ausstempeln an der Stempeluhr wird immer gespeichert, auch bei Sperre. Der Tag zeigt dann die Warnung.

### Zeitumstellung

Einträge rechnen mit Uhrzeiten ohne Zeitzone. Eine Nachtschicht in der Nacht der Zeitumstellung zählt deshalb 8 Stunden statt 7 oder 9 Stunden. Das betrifft zwei Nächte im Jahr und höchstens eine Stunde; bitte von Hand korrigieren.

### Urlaub, Krankheit und Verfall

- **Resturlaub-Anzeige**: Der große Wert zeigt, was noch beantragt werden kann (genehmigter und beantragter Urlaub sind abgezogen). Daneben steht bei „Genommen“ der beantragte Anteil. Das Formular und die Prüfung beim Speichern rechnen mit derselben Zahl.
- **Krank im Urlaub** (§ 9 BUrlG): Eine Krankmeldung darf über genehmigtem Urlaub eingetragen werden. Der Urlaub wird automatisch geteilt: Die Krankheitstage fallen heraus und kommen aufs Urlaubskonto zurück, der übrige Urlaub bleibt genehmigt. Deckt die Krankmeldung den ganzen Urlaub ab, wird er storniert. Betriebsurlaub wird genauso geteilt. Die Teilung gilt nur für die eigene Krankheit, nicht für „Kind krank“. Sie steht im Audit-Log, jede Zeile verweist auf die auslösende Krankmeldung. Wird die Krankmeldung später gelöscht, storniert oder verschoben, wird der Urlaub nicht automatisch wiederhergestellt. Liegt der Urlaub in einem Vorjahr mit gesperrtem Übertrag, erreichen die zurückgegebenen Tage das neue Jahr erst, wenn HR den Übertrag neu setzt. Die Krankheitstage gelten nur mit ärztlichem Attest; ob eines vorliegt, prüft HR. Über einem noch nicht genehmigten Urlaubsantrag, bei stundenweiser Krankheit und bei „Kind krank“ bleibt die Überschneidung gesperrt.
- **Kein automatischer Verfall**: Urlaub verfällt in WorkTime nie von selbst. Verfall regelt HR über den Übertrag ins neue Jahr (Resturlaub-Übertrag kleiner setzen oder einen gesperrten Übertrag stornieren und neu setzen). Die Hinweispflicht des Arbeitgebers liegt außerhalb der App.
- **Welche Zahl wo steht**: Resturlaub-Anzeige und Zeiterfassung zeigen den noch beantragbaren Wert; Auswertung, Übertrag-Dialog und PDF bleiben beim tatsächlichen Saldo (nur genehmigter Urlaub abgezogen).

## Entwicklung

Nur für die Arbeit am Code, nicht für den Betrieb. Ein `git clone` gehört auf eine Entwicklungsinstanz, nicht auf ein Produktivsystem.

```bash
git clone https://github.com/cpcMomentum/worktime.git
cd worktime

# Entwicklungswerkzeuge (PHPUnit), siehe Hinweis unten
composer install
npm ci

# Frontend bauen (nach jeder Änderung in src/)
npm run build

# Tests
./vendor/bin/phpunit --testsuite Unit
npm test
```

`vendor/` wird erzeugt und eingecheckt: Die PDF-Engine (tcpdf 7) liegt mit Strauss gescopt unter `vendor/prefixed`. Neu bauen mit `npm run vendor:build` (nc-vendor-build aus nc-app-tooling, braucht Docker), die PDF-Schriften in `lib/Resources/fonts` mit `composer fonts:build`.

Ein einfaches `composer install` im Arbeitsbaum legt die Entwicklungspakete und das ungescopte tcpdf ins eingecheckte `vendor/`. Die Tests deshalb in einer Wegwerf-Kopie laufen lassen oder den eingecheckten Stand danach mit `npm run vendor:build` wiederherstellen.

## Datenbank-Tabellen

| Tabelle | Beschreibung |
|---------|--------------|
| `wt_employees` | Mitarbeiter mit Wochenstunden, Urlaubstagen, Bundesland |
| `wt_time_entries` | Zeiteinträge mit Status (draft/submitted/approved/rejected) |
| `wt_absences` | Abwesenheiten (Urlaub, Krankheit etc.) |
| `wt_holidays` | Feiertage pro Bundesland |
| `wt_projects` | Projekte für Zeiterfassung |
| `wt_audit_logs` | Änderungsprotokoll |
| `wt_company_settings` | App-Einstellungen |

## API Endpoints

### Zeiteinträge
- `GET /api/time-entries` - Liste (Filter: year, month)
- `POST /api/time-entries` - Erstellen
- `PUT /api/time-entries/{id}` - Bearbeiten
- `DELETE /api/time-entries/{id}` - Löschen
- `POST /api/time-entries/suggest-break` - Pausenvorschlag

### Abwesenheiten
- `GET /api/absences` - Liste
- `POST /api/absences` - Erstellen
- `PUT /api/absences/{id}` - Bearbeiten
- `DELETE /api/absences/{id}` - Löschen

### Berichte
- `GET /api/reports/monthly` - Monatsstatistik
- `GET /api/reports/pdf` - PDF-Download
- `GET /api/reports/team` - Team-Übersicht

### Administration
- `GET /api/employees` - Mitarbeiter
- `GET /api/projects` - Projekte
- `POST /api/holidays/generate` - Feiertage generieren
- `GET /api/settings` - Einstellungen

## Lizenz

AGPL-3.0-or-later

WorkTime ist kostenlos und Open Source. Wer die Weiterentwicklung
unterstützen möchte, findet mit WerkPlus optionale Zusatzfunktionen für alle
Werk-Apps. Welche es für WorkTime gibt, steht auf
https://werkwolke.de/funktionen#worktime

Den WerkPlus-Schlüssel tragen Nextcloud-Admins unter Verwaltung › WerkPlus ein. Er gilt
für alle Werk-Apps dieser Nextcloud. Ohne Schlüssel nimmt WorkTime keinen Kontakt zum
Lizenzserver auf, außer jemand nutzt das Handy-Abo. Mit Schlüssel oder Testzeitraum werden nur eine aus der Nextcloud
abgeleitete Kennung, die Versionen der aktivierten Werk-Apps und der Schlüssel übertragen.
Kauft jemand in der Handy-App ein Abo, stellt es wieder her oder prüft es, überträgt WorkTime
auch ohne Schlüssel die Kennung der Nextcloud, den Namen der App und eine zufällige Kennung
dieser Person, nicht ihren Benutzernamen. Nie übertragen werden Arbeitszeiten,
Abwesenheiten, Namen oder Adressen. Die Lizenz wird auf dem eigenen
Server geprüft; ist der Lizenzserver nicht erreichbar, arbeitet WorkTime normal weiter.
