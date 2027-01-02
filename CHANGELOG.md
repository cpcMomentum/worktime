# Changelog

Alle nennenswerten Änderungen an diesem Projekt werden in dieser Datei dokumentiert.

Das Format basiert auf [Keep a Changelog](https://keepachangelog.com/de/1.0.0/),
und dieses Projekt folgt [Semantic Versioning](https://semver.org/lang/de/).

## [Unreleased]

## [0.32.1] - 2027-01-02

### Added
- **Ausgezahlte Überstunden (#806, #1010)**: Mitarbeitende sehen jetzt jede Auszahlung mit Datum und Stunden, in der Zeiterfassung unter „Jahr“ und bei den Abwesenheiten im Kasten „Überstunden“, nicht nur die Summe. Ausgebuchte Stunden stehen dort ebenso einzeln. Trägt HR eine Auszahlung ein, bekommt die Person eine Nachricht. Wird die Auszahlung gelöscht, verschwindet die Nachricht wieder. Die Bemerkung zur Auszahlung sehen weiterhin nur HR und Admins.

### Changed
- **Mitarbeiter löschen (#424)**: Sind zu einer Person Zeiten, Abwesenheiten, Überträge, Auszahlungen oder eine laufende Stempeluhr erfasst, löscht WorkTime nicht mehr sofort. HR oder Admin beantragt die Löschung mit einem Grund. Bestätigt eine zweite Person mit HR- oder Adminrecht, wird sofort gelöscht, sonst nach 30 Tagen. Bis dahin lässt sich der Antrag widerrufen. Alle mit HR- oder Adminrecht bekommen beim Antrag und noch einmal mindestens sieben Tage vor der Löschung eine Nachricht. Der Dialog zeigt, was gelöscht wird und wie viele Datensätze jünger als acht Jahre sind. Die acht Jahre sind ein Vorschlag, die Frist legt die Firma fest. Personen ohne solche Daten lassen sich weiterhin sofort löschen, außer sie haben HR- oder Adminrechte oder in WorkTime schon selbst etwas eingetragen, geändert oder genehmigt. Der Aufruf `DELETE /api/employees/{id}` verlangt in diesen Fällen jetzt einen Grund (`reason`) und legt einen Antrag an.
- **Protokoll der Löschung (#424)**: Im Audit-Log steht nach einer Löschung, wer sie beantragt und bestätigt hat, der Grund und die Zahl der gelöschten Datensätze, aber nicht mehr, um wen es ging. Einträge ab dieser Version bleiben auch stehen, wenn später die Person gelöscht wird, die sie ausgelöst hat.
- **Jahreswechsel**: Mitarbeitende können Zeiten und Abwesenheiten im Dezember jetzt noch bis zum 31. Januar selbst eintragen, ändern und löschen. Bisher war der Dezember ab dem 1. Januar für sie gesperrt. Er bleibt zu, wenn er eingereicht, genehmigt oder abgeschlossen ist oder wenn HR den Übertrag der Person ins neue Jahr durchgeführt hat. Bereits begonnene genehmigte Abwesenheiten ändert weiterhin nur HR, Krankmeldungen ausgenommen. Für HR und Admins gilt der offene Dezember wie ein laufender Monat: Korrekturen brauchen keine Begründung, genehmigte und eingereichte Einträge lassen sich dort nicht direkt löschen.
- **Jahresübertrag**: Hat sich der Stand einer Person geändert, seit die Seite geöffnet wurde, wird ihr Übertrag nicht gebucht. Die Seite zeigt dann den neuen Stand zur Prüfung. Der Dialog weist außerdem darauf hin, dass Mitarbeitende den Dezember nach dem Übertrag nicht mehr selbst ändern können.
- **Offene Anträge beim Jahresübertrag**: Hat jemand im alten Jahr noch einen Abwesenheitsantrag offen, zeigt die Seite ihn an und der Übertrag dieser Person wartet, bis darüber entschieden ist. Bisher ließ sich ein Urlaub aus dem alten Jahr auch nach dem Übertrag noch genehmigen, und der übertragene Resturlaub war dann zu hoch. Gibt es nach einem Übertrag noch offene Anträge aus dem alten Jahr, kann sie nur HR oder Admin genehmigen. Ein Hinweis erinnert daran, den Übertrag danach zu korrigieren.

### Fixed
- **Mitarbeiter löschen**: Eine laufende Stempeluhr und die für Push-Nachrichten angemeldeten Handys der Person blieben bisher in der Datenbank zurück. Jetzt werden sie mitgelöscht.
- **Jahresübertrag**: Wer in der Auswahl das Jahr wechselte und sofort in der Tabelle weiterschrieb, konnte die Werte des einen Jahres ins andere speichern, weil noch die alten Zeilen zu sehen waren. Die Tabelle ist jetzt leer, bis die Werte des gewählten Jahres geladen sind, und speichert immer in das Jahr, zu dem die Zeilen gehören.
- **Schnelles Blättern**: Klickte man zügig durch Jahre oder Monate, konnten unter der richtigen Überschrift die Zahlen des vorherigen Zeitraums stehen bleiben. Das betraf Zeiterfassung, Abwesenheiten, Team, Auswertung, Monatsabschluss und die Feiertage. Jetzt zählt immer die zuletzt gewählte Auswahl. Dasselbe gilt für die Projektsuche und für den Wechsel der Person. Lässt sich die Auswertung nicht laden, bleibt die Tabelle leer, statt die Zahlen des vorherigen Zeitraums zu zeigen.
- **Export der Auswertung**: War eine Abteilung gewählt und gab es für sie im Zeitraum keine Buchungen, enthielt die Datei alle Abteilungen. Der Export ist in diesem Fall jetzt gesperrt, und die Auswahl zeigt weiterhin die gewählte Abteilung statt „Alle Abteilungen“.
- **Stempeluhr**: Wer sofort nach dem Öffnen der Seite einstempelte, konnte kurz darauf wieder „nicht eingestempelt“ sehen, obwohl die Uhr lief.

## [0.32.0] - 2027-01-01

### Added
- **Beginn des Stundenkontos (#624, #905)**: Für jede Person lässt sich jetzt ein Tag festlegen, ab dem Stunden für das Stundenkonto zählen, zusammen mit einem Anfangsbestand. Das hilft, wenn jemand seit Jahren beschäftigt ist, die Zeiten aber erst seit Kurzem in WorkTime stehen. Bisher entstanden dann hohe Minusstunden. Einträge davor bleiben erhalten und werden getrennt ausgewiesen, der Urlaub ändert sich nicht. Vor dem Speichern zeigt eine Vorschau den alten und den neuen Stand je Jahr und nennt gebuchte Überträge, Auszahlungen und genehmigte Monate, die betroffen sind. Festlegen können das HR und Admins im Mitarbeiterformular. Wer nichts festlegt, für den ändert sich nichts.
- **Genehmigte Abwesenheiten (#1052)**: Unter Verwaltung › Genehmigung lässt sich festlegen, ob Mitarbeitende genehmigten Urlaub und andere genehmigte Abwesenheiten selbst ändern und stornieren dürfen. Ab Werk ist das wie bisher erlaubt. Ist es ausgeschaltet, können das nur HR und Admins. Offene Anträge und Krankmeldungen bleiben für Mitarbeitende änderbar.
- **Benachrichtigung (#1052)**: Vorgesetzte bekommen eine Nachricht, wenn eine genehmigte Abwesenheit storniert wird oder wenn jemand die eigene genehmigte Abwesenheit ändert und sie neu genehmigt werden muss.
- **Audit-Log (#1055)**: Ein Klick auf die ID eines Eintrags zeigt die ganze Historie dieses Datensatzes, zum Beispiel wann ein Urlaub beantragt, genehmigt und storniert wurde. Gesetzte Filter und Zeiträume spielen dabei keine Rolle und bleiben für die Rückkehr zur Liste erhalten.

### Changed
- **Audit-Log**: Änderungen stehen jetzt mit verständlichen Bezeichnungen da, zum Beispiel „Gültig ab: 01.04.2019“ statt „validFrom: 2019-04-01“.
- **Stunden**: Stunden stehen in der ganzen App gleich da, zum Beispiel „8:30 h“ und bei Salden „+12:30 h“. Bisher gab es daneben „8,50 Std.“ und „8 h 30 min“. Nur vertragliche Stunden bleiben dezimal („38,5 h“). PDF und CSV sind unverändert.
- **Jahresübertrag, Krankheit und Freistellung**: Stunden lassen sich als „12:30“ oder als „12,5“ eintragen.
- **Dialoge**: Alle Eingabefenster haben denselben Aufbau, gleich hohe Felder und dieselbe Datumsauswahl. Schlägt das Speichern fehl, steht der Grund im Fenster und die Eingaben bleiben stehen.
- **Verwaltung und Einstellungen am Handy**: Statt der langen Liste steht oben ein Auswahlfeld, der Inhalt ist gleich zu sehen.
- **Marken**: Status und Aktionen sind in der ganzen App gleich gestaltet und besser lesbar, auch im dunklen Design.

### Fixed
- **Zeiterfassung (#1052)**: Liegt Urlaub auf einem halben Feiertag wie Heiligabend oder Silvester, stehen jetzt beide da. Bisher war nur der Feiertag zu sehen, und ein fehlender Urlaub fiel nicht auf. Der Kalender zeigt außerdem die Stunden, wenn an einem Feiertag gearbeitet wurde.
- **Abwesenheiten**: Sind alle Einträge ausgeblendet, steht das jetzt da, statt einer leeren Tabelle.
- **Kleinigkeiten**: Bei Feiertagen steht „1 Bundesland“ statt „1 Bundesländer“, und die Teamansicht zeigt keine leere Legende mehr.
- **Verwaltung**: In mehreren Listen, etwa bei Mitarbeitern, Projekten, Feiertagen und Betriebsferien, lagen die Knöpfe zum Bearbeiten und Löschen oft außerhalb des sichtbaren Bereichs, bei den Mitarbeitern auch auf großen Bildschirmen. Jetzt sind sie ohne seitliches Schieben erreichbar. In der Mitarbeiterliste stehen Bundesland, Abteilung und Personalnummer dafür unter dem Namen.
- **Schmale Bildschirme**: Auf dem Handy waren beim Eintragen einer Abwesenheit, bei den Genehmigungen, in der Monatsprüfung und in mehreren Formularen Knöpfe und Felder abgeschnitten. Listen erscheinen dort jetzt untereinander statt als breite Tabelle.
- **Auswertung**: Auf Handy und Tablet waren in der Übersicht, bei den Projekten und bei den Budgets Spalten und Knöpfe abgeschnitten. Jetzt sind sie vollständig zu sehen. Nur die Einzelbuchungen auf dem Tablet und das Monatsdetail muss man weiterhin zur Seite schieben.
- **Tablet**: In der Abwesenheitsliste steht die Bemerkung jetzt unter der Art, bei genehmigten Anträgen das Genehmigungsdatum unter den Details. So bleibt Platz für die Knöpfe.
- **Arbeitszeitprofile**: Mit den Spalten „Abgegolten“ und „Zuschläge“ war der Knopf zum Bearbeiten im Mitarbeiterformular abgeschnitten. Beide Angaben stehen jetzt unter dem Profil.
- **Neuerungen**: Das Fenster öffnete sich mitten im Text. Jetzt beginnt es oben mit der Überschrift.
- **PDF über Zeitraum**: Das Menü blieb über dem geöffneten Fenster stehen. Jetzt schließt es sich.
- **Audit-Log**: Lange Bezeichnungen liefen in die Nachbarspalte, und auf schmalen Bildschirmen war die Spalte „Änderung“ nicht zu sehen.

## [0.31.3] - 2026-12-29

### Fixed
- **Austrittsdatum**: Mitarbeitende konnten auch nach ihrem Austrittsdatum noch Zeiten, Urlaub und Krankheit eintragen und die Stempeluhr starten, obwohl das Formular das Gegenteil versprach. Jetzt ist der Austrittstag der letzte Tag, für den sie etwas eintragen können. Eigene Einträge danach lassen sich weiter löschen oder zurückziehen, solange der Monat offen ist. HR und Admins können weiterhin korrigieren.
- **Jahresübertrag**: Nach dem Übertragen war der Knopf „Korrektur“ am rechten Rand der Tabelle abgeschnitten, bei einer langen Bemerkung war er gar nicht zu sehen. Lange Namen und Bemerkungen brechen jetzt um, der Knopf bleibt sichtbar. Nur in schmalen Fenstern muss man die Tabelle weiterhin zur Seite scrollen.

### Changed
- axios auf 1.23.0 aktualisiert. Die damit geschlossene Sicherheitslücke betraf WorkTime nicht.

## [0.31.2] - 2026-12-29

### Changed
- **Genehmigten Urlaub ändern und stornieren (#1052)**: Mitarbeitende konnten genehmigten Urlaub auch dann noch selbst stornieren, wenn er schon vorbei oder der Monat bereits genehmigt war. Ab dem ersten Tag einer genehmigten Abwesenheit kann sie jetzt nur noch HR oder Admin ändern oder stornieren. In eingereichten, genehmigten und abgeschlossenen Monaten können Mitarbeitende nichts mehr stornieren. Künftigen Urlaub, offene Anträge und Krankmeldungen können sie weiterhin selbst ändern und stornieren.
- **Krankmeldung über genehmigtem Urlaub (#1052)**: Eine Krankmeldung kürzt genehmigten Urlaub oder storniert ihn. Wird sie entfernt, kommt der Urlaub nicht zurück. Deshalb kann eine solche Krankmeldung nur noch HR oder Admin verkürzen oder entfernen, verlängern können Mitarbeitende sie weiterhin. Den übrigen Urlaub kann ab dem ersten Tag des ursprünglichen Urlaubs ebenfalls nur HR oder Admin ändern oder stornieren. Das gilt nicht für Urlaub, den eine Krankmeldung schon vor diesem Update geteilt hat.
- **Meldung an Vorgesetzte (#1052)**: Vorgesetzte werden jetzt auch benachrichtigt, wenn eine Krankmeldung verschoben, verlängert oder verkürzt wird, nicht nur beim ersten Eintragen.

### Security
- **Vertretung bei Genehmigungen**: Wer eine abwesende Führungskraft vertritt, konnte auch die eigenen Zeiten und Abwesenheiten genehmigen und den eigenen Monat wieder öffnen. Das können jetzt nur noch HR oder Admin.
- **Freigegebene Notarbeit im Urlaub**: Mitarbeitende konnten die Zeiten nach der Freigabe noch ändern, und die Freigabe blieb bestehen. Ist die Freigabe Pflicht, muss die Notarbeit jetzt neu freigegeben werden, sobald Mitarbeitende Datum, Zeiten oder Pause ändern. Vorgesetzte werden dann erneut benachrichtigt. Bis zur Freigabe zählt der Eintrag nicht zu den Überstunden. Frühere Freigaben bleiben bestehen. Wer sie prüfen möchte, findet sie im Audit-Log unter der Aktion „Notarbeit freigegeben“.
- **Notarbeit in der Genehmigungsliste**: Änderten Mitarbeitende eine noch wartende Notarbeit, während die Liste offen war, gab der Klick auf „Genehmigen“ die neuen Zeiten ungesehen frei. WorkTime lehnt das jetzt ab und lädt die Liste neu. Die Liste zeigt außerdem Beginn, Ende und Pause.
- **Unmögliche Uhrzeiten**: Über die Schnittstelle ließen sich Uhrzeiten wie 34:00 speichern. Angezeigt wurde dann 10:00, gezählt wurde ein ganzer Tag mehr. Solche Uhrzeiten werden jetzt abgelehnt.
- **Abwesenheitsübersicht**: Wer im Team nur „Abwesend“ sehen darf, bekommt keine stundenweisen Angaben mehr mitgeliefert. Daran ließ sich eine Krankmeldung erkennen.

## [0.31.1] - 2026-12-28

### Fixed
- **WorkTime startete unter PHP 8.2 und 8.3 nicht (#1064)**: Seit 0.30.0 erschien beim Öffnen ein interner Serverfehler, und die Hintergrundjobs von Nextcloud (Cron) brachen ab. Unter PHP 8.4 und neuer trat das nicht auf. Erfasste Zeiten und Abwesenheiten sind erhalten.
- **Gesetzliche Feiertage nachgetragen (#1064)**: Wer unter PHP 8.2 oder 8.3 von 0.29.0 oder älter direkt auf 0.30.0 oder 0.31.0 aktualisiert hat, dem fehlen die mit 0.29.1 ergänzten Feiertage (zum Beispiel der Buß- und Bettag in Sachsen) in bereits erzeugten Jahren ab 2026. Dieses Update trägt sie nach und zählt Urlaub über diesen Tagen neu, auch vergangenen und genehmigten. Beides steht im Protokoll. **Bitte prüfen, wenn Mitarbeitende in Sachsen arbeiten:** Für alle, die mittwochs arbeiten, sinkt das Soll am 18.11.2026, auch wenn der Monat schon genehmigt ist. Wer den Tag mit einem Arbeitseintrag ausgeglichen hat, löscht diesen Eintrag, sonst entstehen zu viele Überstunden. Gebuchte Jahresüberträge und archivierte PDFs ändern sich nicht; ist der Übertrag nach 2027 schon gebucht, bitte prüfen.
- **Monats-PDF bei vorzeitiger Abgabe (#1071)**: Wurde ein Monat vor seinem Ende eingereicht oder genehmigt, rechnete das PDF Soll und Ist nur bis zum aktuellen Tag. Spätere Arbeitstage fehlten im Soll, die Gutschrift späterer Abwesenheiten im Ist. Das PDF eines abgegebenen Monats und das PDF im Archiv rechnen jetzt immer mit dem ganzen Monat. Die Stände in der App waren nicht betroffen. **Bitte prüfen:** Bereits archivierte PDFs vorzeitig abgegebener Monate ändern sich nicht von selbst. Wird der Monat wieder geöffnet und erneut genehmigt oder abgeschlossen, ersetzt WorkTime das PDF.

## [0.31.0] - 2026-12-25

### Added
- **Abo in der Handy-App**: Vorbereitung für das Abo „WerkPlus für WorkTime“ in einer kommenden Version der iPhone- und iPad-App. Die heutige Handy-App bleibt unverändert nutzbar. Mit einer WerkPlus-Lizenz oder in der Testphase braucht niemand ein Abo, und im Browser ändert sich nichts. Für das Abo speichert WorkTime je Person zufällige Kennungen und ein Zugangs-Token und fragt den WerkPlus-Server; Namen und Arbeitszeiten gehen nicht dorthin. **Für das Abo braucht die Handy-App diese Version der Server-App.**
- **Befehl `occ worktime:seat:reset <user>`**: setzt den gespeicherten Abo-Zugang einer Person zurück, falls er unlesbar ist.
- **Mit dem Gehalt abgegoltene Überstunden (#996, WerkPlus)**: Im Arbeitszeitprofil lässt sich festlegen, wie viele Plusstunden im Monat mit dem Gehalt bezahlt sind, als Stunden oder als Prozent vom Monats-Soll. Abgezogen werden nur Plusstunden; Minusmonate bleiben unverändert. Monatsansicht, Jahrestabelle, Monats-PDF und Schnittstelle zeigen die Werte vor und nach dem Abzug.
- **Zeitzuschläge (#459, WerkPlus)**: Unter Verwaltung › Zeitzuschläge gibt es je Kategorie einen Satz in Prozent: Samstag, Sonntag, Feiertag, Sondertage und Nacht, jeweils mit eigenem Gültigkeitsdatum und optionalem Zeitfenster. WorkTime weist die Zuschläge als Stunden aus. Im Arbeitszeitprofil lässt sich einstellen, dass sie zusätzlich dem Stundenkonto gutgeschrieben werden.
- **Höchstgrenze beim Jahresübertrag (#587, WerkPlus)**: Im Jahresübertrag lässt sich eine Höchstgrenze für Überstunden festlegen. Wer darüber liegt, für den entscheidet HR beim Übertrag, ob der Überhang übertragen, ausgezahlt oder ausgebucht wird. Ohne diese Entscheidung wird nichts gekürzt. Ausgebuchte Stunden stehen als eigene Zeile in der Jahresübersicht und im Audit-Log.
- **Regeln gelten je Monat**: Für abgegoltene Überstunden und Zeitzuschläge merkt sich WorkTime, in welchen Monaten WerkPlus galt. Endet WerkPlus, ändern sich vergangene Monate nicht. Bereits gebuchte Auszahlungen und Ausbuchungen zählen weiter, und gespeicherte Einstellungen bleiben sichtbar.

### Fixed
- **Bericht über einen Zeitraum**: Die Überstunden eines frei gewählten Zeitraums heißen im PDF jetzt „(Zeitraum)“ statt „(Monat)“. Berührt der Zeitraum einen Monat mit abgegoltenen Überstunden oder Zeitzuschlägen, heißt der Wert „vor Abgeltung (Zeitraum)“, und ein Hinweis nennt, dass beide nur in der Monatsabrechnung enthalten sind.

## [0.30.0] - 2026-12-22

### Added
- **Bezahlte Freistellung (#1031)**: HR und Admins können Mitarbeitende bezahlt freistellen, ganztägig oder für eine bestimmte Dauer. Stundenweise Einträge werden bis zum Rest des Tagessolls angerechnet, wie stundenweise Krankheit; Urlaub und Überstunden werden nicht abgezogen. Die Freistellung gilt sofort als genehmigt und ist für Mitarbeitende gesperrt. Unter Verwaltung › Bezahlte Freistellung lässt sie sich für mehrere Mitarbeitende auf einmal eintragen, auch nach Abteilung ausgewählt.
- **Betriebsferien nachträglich bearbeiten (#1032)**: Ein Betriebsferien-Block zeigt jetzt, wer darin steht. Einzelne Mitarbeitende lassen sich entfernen oder mit eigenem Zeitraum hinzufügen. Beim Eintragen lassen sich Mitarbeitende nach Abteilung auswählen.
- **Ruhezeitraum sichtbar und korrigierbar (#1041)**: Ein gespeicherter Ruhezeitraum war nach der Reaktivierung weder zu sehen noch zu ändern, das Soll fehlte ohne Hinweis. Der Mitarbeiter-Dialog zeigt ihn jetzt und erlaubt Ändern und Entfernen. Beim Reaktivieren wird der letzte Ruhetag abgefragt. Die Monatsansicht markiert Ruhetage, nennt sie in der Soll-Berechnung und warnt, wenn an einem Ruhetag Zeit erfasst ist. Änderungen sind gesperrt, soweit sie abgeschlossene oder genehmigte Monate betreffen, und stehen im Protokoll.
- **Audit-Log: Filter nach betroffener Person (#1042)**: Der bisherige Personenfilter filterte nach dem Bearbeiter und heißt jetzt „Geändert von“. Der neue Filter „Betroffene Person“ zeigt alle Änderungen, die eine Person betreffen, auch solche von HR und an später gelöschten Einträgen.
- **Jahresübertrag erklärt und für mehrere auf einmal**: Die Tabelle trennt „Stand 31.12.“ und „Übertrag“ und zeigt aufgeklappt, wie sich der Stand zusammensetzt (erarbeitet, Übertrag aus dem Vorjahr, ausgezahlt; Anspruch, Übertrag, anderswo bereits genommen, genehmigter Urlaub, Ausgleich bei Austritt). Weicht der Übertrag vom Stand ab, steht die Differenz darunter; verfällt dabei Urlaub, erscheint ein Hinweis. Mitarbeitende lassen sich per Kästchen auswählen und nach einer Rückfrage gemeinsam übertragen.
- **Quellcode-Link (#1047)**: Unten in der Navigation führt „Quellcode (AGPL)“ zum Quellcode genau der installierten Version.

### Fixed
- **Jahresübertrag ohne Monatsfreigabe (#1026)**: Der Jahresübertrag zeigte nur dann einen Endstand und einen Vorschlag, wenn mindestens ein Monat eingereicht war. Ohne Monatsfreigabe (Standard) bekam niemand einen Wert. Jetzt zählt jeder, der im Ausgangsjahr beschäftigt war. Die Tabelle passt außerdem in ihre Karte, Werte wie -453,07 werden nicht mehr abgeschnitten.
- **Abwesenheiten im Folgejahr (#1043)**: Ein Antrag für das nächste Jahr verschwand direkt nach dem Speichern aus der Liste. Die Liste springt jetzt in das Jahr des Antrags, und der Hinweis zum Urlaubsstand nutzt das Jahr des Antrags.
- **Betriebsferien für Mitarbeitende (#1027, #1028)**: Mitarbeitende sahen bei zentral eingetragenen Betriebsferien Knöpfe zum Bearbeiten und Stornieren, die der Server ablehnte. Dort steht jetzt „Zentral eingetragen“. Das Audit-Log kennt alle Arten von Einträgen, auch Jahresübertrag, Auszahlung, Feiertag, Arbeitszeitprofil, Projektbudget und Abteilung.
- **Stundensätze im Projekt (#1029)**: „Gültig ab“ hat eine sichtbare Überschrift und wird mit dem ersten Buchungstag des Mitarbeiters im Projekt vorbelegt statt mit heute, damit frühere Buchungen nicht ohne Satz bleiben. Gespeicherte Daten ändern sich nicht.
- **SQLite: Arbeitszeitprofil ab dem ersten Tag (#1014)**: Auf SQLite galt ein Arbeitszeitprofil erst ab dem Tag nach seinem Beginn. Eine Abwesenheit am Starttag wurde mit dem alten Profil angerechnet, ein Profil ab dem Monatsletzten fehlte im Soll dieses Monats.
- **SQLite: Überstunden-Auszahlung (#1012)**: Auf SQLite ließ sich keine Auszahlung anlegen, und eine Auszahlung am 31.12. wurde nicht mitgezählt.
- **Farbige Texte lesbar (#1016)**: Zwölf Textstellen nutzten die hellen Hintergrundfarben von Nextcloud als Schriftfarbe, ein negativer Saldo in der Auszahlungsübersicht war fast weiß. Sie nutzen jetzt die Textfarben.

### Security
- **Notizen in der Abwesenheitsübersicht (#1037)**: Für Kolleginnen und Kollegen ohne Leserecht war nur die Art der Abwesenheit verborgen, die Notiz wurde aber mitgeliefert. Notizen können Gesundheitsangaben enthalten. Sie werden jetzt für alle maskierten Ansichten entfernt; Admins, HR und Vorgesetzte sehen sie weiter.

### Changed
- **Tschechisch**: Die neuen Texte zu Betriebsferien, Ruhezeitraum, Abteilungsauswahl, Stundensätzen und Audit-Filter sind übersetzt.
- Wartung: Überstunden des Monats und Jahressaldo laufen durch eine gemeinsame Rechenkette (keine Änderung am Ergebnis). Eine Musterfirma mit von Hand gerechneten Sollwerten prüft die Berechnung. Abhängigkeiten aktualisiert.

## [0.29.1] - 2026-12-17

### Added
- **Wochenstunden in der Zeiterfassung (#993)**: Mitarbeitende sehen in der Monatsansicht neben „Ist / Soll“ ihre Wochenstunden, ohne die Berechnung aufzuklappen. Es gilt das Arbeitszeitprofil des angezeigten Monats. Wechselt es innerhalb des Monats, stehen beide Werte da, zum Beispiel „40 → 32 Std./Woche“.

### Fixed
- **Fehlende gesetzliche Feiertage (#960)**: Der Buß- und Bettag in Sachsen, der Internationale Frauentag (08.03.) in Berlin und Mecklenburg-Vorpommern, der Weltkindertag (20.09.) in Thüringen und der einmalige Feiertag am 17.06.2028 in Berlin sind jetzt enthalten. Das Update trägt sie auch in bereits erzeugte Jahre ab 2026 nach; eigene Einträge bleiben erhalten, frühere Jahre bleiben unverändert. Urlaub über einem dieser Tage wird neu gezählt, auch vergangener und genehmigter, nachgetragene Feiertage und korrigierte Urlaube stehen im Protokoll. **Bitte prüfen, wenn Mitarbeitende in Sachsen arbeiten:** Für alle, die mittwochs arbeiten, sinkt das Soll am 18.11.2026, auch wenn der Monat schon genehmigt ist. Wer den Tag bisher mit einem Arbeitseintrag ausgeglichen hat, löscht diesen Eintrag, sonst entstehen zu viele Überstunden. Gebuchte Jahresüberträge und archivierte PDFs ändern sich nicht; ist der Übertrag nach 2027 schon gebucht, bitte prüfen.
- **Urlaub wird neu gezählt, wenn sich seine Arbeitstage ändern (#959)**: Wird ein Feiertag angelegt, geändert, gelöscht oder neu erzeugt, oder ändert sich ein Arbeitszeitprofil oder ein Sondertag, wird der betroffene Urlaub neu gezählt, auch laufender, vergangener und genehmigter. Bisher behielt solcher Urlaub die alte Zahl. Gezählt wird nur Urlaub, dessen Arbeitstage sich durch die Änderung verschieben; das Update selbst zählt nur Urlaub über den oben genannten neuen Feiertagen neu. Jede Neuberechnung steht im Protokoll.
- **Urlaubsvorschlag bei Teilzeit (#958)**: Der Vorschlag rechnet jetzt mit den eingestellten Standard-Urlaubstagen statt immer mit 30 und wird aufgerundet. Er erscheint auch beim Anlegen eines Mitarbeiters. Bei einem Folgeprofil mit abweichendem Anspruch wird vom bisherigen Profil umgerechnet. Neue Mitarbeiter beginnen mit den eingestellten Standard-Wochenstunden und Standard-Urlaubstagen; beide Einstellungen hatten bisher keine Wirkung. **Bitte unter Verwaltung prüfen, ob die Werte stimmen.** Neu ist dort „Arbeitstage der Standardwoche“ (5, bei einer Sechs-Tage-Woche 6). Sind Standard-Urlaubstage und Arbeitstage eingetragen, weist die Bearbeitung eines Arbeitszeitprofils darauf hin, wenn es trotz anderer Arbeitstage noch den vollen Firmenwert enthält. Urlaubstage sind immer ganze Zahlen. Gespeicherte Ansprüche ändern sich nicht.
- **Arbeitszeitprofil über die Schnittstelle ändern (#962)**: Fehlende Werte bleiben jetzt unverändert. Bisher setzte eine unvollständige Anfrage das Profil still auf 30 Urlaubstage und Montag bis Freitag je 8 Stunden. Stunden, die keine Zahl sind, Urlaubstage außerhalb ganzer Zahlen von 0 bis 365 und Anfragen ohne Änderung werden abgelehnt, statt still als 0 gespeichert zu werden. Die Oberfläche war nicht betroffen. Danke an @Beehtrix.
- **Auswertung, Einzelbuchungen**: Lange Texte brechen jetzt um. Am Bildschirm liefen Beschreibungen bisher rechts aus der Tabelle, lange Projekt-, Kunden- und Mitarbeiternamen überlagerten sich. Im PDF wurden sie mit „…“ abgeschnitten und stehen jetzt vollständig da; die Spaltenüberschriften wiederholen sich auf jeder Seite. Die Tätigkeit bekommt im PDF mehr Platz.
- **Arbeitszeitnachweis (PDF)**: Die Wochenstunden im Kopf stimmen jetzt auch, wenn jemand mitten im Monat anfängt. Bisher stand dort 40, wenn das Arbeitszeitprofil erst nach dem ersten Tag des Berichtszeitraums begann. Bei einem Profilwechsel im Berichtszeitraum stehen beide Werte da. Die Berechnung war nicht betroffen.

### Changed
- **Tschechisch**: Die neuen Texte aus 0.29.0 sind jetzt übersetzt (Teilurlaub, Rundung, Arbeitszeit-Prüfstufen, Feiertage, Krank im Urlaub, Ruhend-Zeitraum, PDF-Abwesenheiten).
- Wartung: Ein Test vergleicht die Feiertage aller 16 Bundesländer für 2026 bis 2035 mit der unabhängigen Bibliothek Yasumi (nur Entwicklung, nicht Teil der App).

### Security
- **CSV-Export der Projektauswertung**: Freitext wie die Tätigkeit läuft in Tabellenprogrammen nicht mehr als Formel. Zellen, die mit `=`, `+`, `-` oder `@` beginnen, bekommen ein vorangestelltes Hochkomma, auch wenn Leerzeichen, Tabulator oder Zeilenumbruch davor stehen. Der Budget-Export schützt jetzt ebenfalls diese Fälle. Reine Zahlen bleiben unverändert. Danke an @Gamerhund.

## [0.29.0] - 2026-12-13

### Added
- **Projektlaufzeit mit Buchungssperre (#909, WerkPlus)**: Projekte bekommen ein optionales Feld „Projektlaufzeit bis“. Nach diesem Tag lässt sich auf das Projekt nichts mehr buchen, auch nicht per Stempeluhr, und die Projektauswahl bietet es für spätere Tage nicht mehr an. Bestehende Einträge lassen sich weiter korrigieren. In der Projektliste steht die Laufzeit, ein abgelaufenes Projekt ist markiert. Ohne WerkPlus bleibt das gespeicherte Datum erhalten, sperrt aber nichts. Projekte deaktivieren bleibt wie bisher frei.
- **Projektzuschlag (#790, WerkPlus)**: Im Budget eines Projekts lässt sich ein Zuschlag in Prozent festlegen. Er erhöht die Euro-Beträge aller Buchungen auf dem Projekt und zählt damit auch gegen das Budget und die Benachrichtigungen bei 80 % und 100 %. Die Stunden bleiben unverändert. Die Budget-Auswertung und der CSV-Export nennen den Zuschlag. Ohne WerkPlus bleibt der gespeicherte Wert erhalten, wird aber nicht eingerechnet.
- **Arbeitszeit-Prüfstufen (#968)**: Unter Verwaltung › Arbeitszeit-Regeln lässt sich wählen, wie WorkTime Verstöße gegen Mindestpause und Höchstarbeitszeit behandelt: aus, Warnung (Standard) oder Sperre. Die Sperre gilt nur für manuell erfasste oder geänderte Einträge; eine Änderung, die den Tag nicht verschlechtert, wird gespeichert, und Ausstempeln speichert immer. Mindestpause (0 bis 120 Minuten) und Höchstarbeitszeit (1 bis 24 Stunden) prüft der Server, Werte unter dem ArbZG sind mit Hinweis erlaubt.
- **Krank im Urlaub (#969)**: Wird eine Krankmeldung über genehmigten Urlaub gelegt, kürzt oder storniert WorkTime den betroffenen Urlaubsteil in einem Schritt (§ 9 BUrlG, mit ärztlichem Attest). Das Formular weist nur dann auf das Attest hin und sagt, dass der Urlaub beim Löschen oder Verschieben der Krankmeldung nicht von selbst zurückkommt. Das Protokoll verweist auf die auslösende Krankmeldung.
- **Genehmigte Abwesenheiten im Reiter „Genehmigt“ (#805)**: Die Genehmigungsübersicht zeigt neben genehmigten Monaten auch genehmigte Abwesenheiten (Urlaub, Sonderurlaub, Fortbildung, unbezahlt, Zeitausgleich) des laufenden und des Vorjahres, mit Filter nach Art und Abteilung. Admin und HR können dort direkt stornieren.
- **Urlaubsstand im Arbeitszeitnachweis (#897)**: Monats-, Zeitraum- und Archiv-PDF zeigen den Urlaubsstand des Jahres zum letzten Tag des Berichtszeitraums: Anspruch, Übertrag, genommen, genehmigt und noch nicht genommen, Resturlaub, aus derselben Rechnung wie die Urlaubsübersicht der App.
- **Feiertage: eigene Änderungen bleiben (#967)**: Bearbeitete oder gelöschte automatische Feiertage merkt sich WorkTime. Beim Neu-Erzeugen wird gefragt, ob die eigenen Änderungen bleiben oder alles auf den automatischen Stand zurückgeht. Unter Sondertage gibt es den Schalter „Mariä Himmelfahrt (15.08.) gilt bei uns in Bayern“; vergangene Jahre bleiben unverändert.
- **Teilurlaub bei Ein- und Austritt (#591)**: Unter Verwaltung › Firmendaten gibt es die Einstellung „Teilurlaub nach Bundesurlaubsgesetz“ (Standard an) mit Rundung (aufrunden als Standard, ab 0,5 oder keine). Sie gilt für Eintritt, Austritt und Profilwechsel, nie unter 1/12 je vollem Monat. Bestehende Jahre und Austritte bleiben geschützt; die Regeln gelten ab dem gespeicherten Startjahr. Zu viel genommener Urlaub vor dem Austritt wird nicht zurückgefordert.
- **Tschechisch**: 120 bisher fehlende Übersetzungen ergänzt. Einzelne neue Texte dieser Version erscheinen noch auf Deutsch.

### Changed
- **Resturlaub in der Anzeige**: Die Urlaubsanzeige (Abwesenheiten, Hinweis im Antragsformular, Zeiterfassung) zeigt die noch beantragbaren Tage, also abzüglich genehmigter und offener Anträge, wie die Prüfung beim Beantragen.
- Wartung: nc-app-tooling 1.31.0. Das Release liefert `vendor/` aus dem letzten Commit statt aus dem Arbeitsordner aus und prüft die Pakete vorher auf bekannte Sicherheitslücken. Die CI meldet, wenn `vendor/` nicht zu `composer.lock` passt.
- Wartung: nc-app-tooling 1.30.0. `vendor/` wird mit `npm run vendor:build` (nc-vendor-build) gebaut, der Release prüft `vendor/` gegen `composer.lock`

### Fixed
- **PDF-Tabellen**: Leere Bemerkungszellen behalten ihren Rahmen. Zeilenumbrüche in einzeiligen Zellen (z. B. Tätigkeit im Projekt-Export) sprengen die Zeile nicht mehr.
- **Ruhend gestellte Mitarbeitende (#964)**: Während der Ruhezeit gibt es weder Soll noch Gutschrift aus Abwesenheiten, auch in künftigen Monaten. Beim Ruhend-Stellen und Reaktivieren listet WorkTime die Abwesenheiten im Ruhezeitraum auf; storniert wird nichts automatisch.
- **Jahresansicht und Jahresübertrag (#965)**: Die Jahresansicht nimmt den Überstundensaldo vom Server, Auszahlungen eingerechnet; Kennzahl, Summenzeile und Monatszeilen stimmen überein. Der Jahresübertrag zeigt Jahreswert, Endsaldo und Auszahlung getrennt und schlägt den Endsaldo vor.
- **Stundenweise Krankmeldung (#966)**: An einem ganzen Feiertag ist sie nicht möglich, an einem halben Feiertag wird sie auf das verbleibende Soll begrenzt. Tagesanteile und Überstundengutschrift richten sich nach dem Tagessoll des Arbeitszeitprofils.
- **Abwesenheitstabelle im Monats-PDF (#970)**: Die Spalte „Tage“ zeigt die Tage im Monat, die Bemerkung die Gesamtdauer. Offene Anträge stehen in einem eigenen Block und zählen noch nicht; abgelehnte und stornierte fehlen.
- **Tagesprüfung**: Lücken zwischen Einträgen werden nur noch einmal abgezogen (#968).
- **Einträge mit 0 Minuten Arbeitszeit (#972)**: Speichern scheiterte mit einem Serverfehler, ebenso ein Stundensatz von 0. Gleicher Beginn und gleiches Ende werden jetzt mit einer Meldung abgelehnt.

### Security
- **PDF-Erzeugung auf tcpdf 7**: tcpdf 7 ersetzt tcpdf 6 und schließt die gemeldete Sicherheitslücke (SSRF über Weiterleitungen beim Laden externer Ressourcen). Die PDF-Bibliothek wird zudem mit eigenem Namensraum ausgeliefert und kann daher nicht mehr mit einer anderen App kollidieren, die dieselbe Bibliothek mitbringt.

## [0.28.1] - 2026-12-07

### Fixed
- **Sondertage wirken auch auf bestehende Feiertage (#915)**: Heiligabend und Silvester lassen sich unter Verwaltung › Sondertage als Arbeitstag, halber oder ganzer freier Tag festlegen. Bisher galt eine Änderung nur für Jahre, deren Feiertage noch nicht erzeugt waren. Jetzt passt WorkTime beim Speichern den 24.12. und 31.12. ab heute an und rechnet die Tage künftiger Urlaube neu. Vergangene Tage und von Hand angelegte Feiertage bleiben unverändert. Beispiel: Urlaub vom 23.12. bis 03.01. zählt mit „Ganzer freier Tag“ 4 statt 5 Tage.
- **Aktionen im Audit-Log übersetzt**: Wieder geöffnet, Storniert und Notarbeit freigegeben erschienen im Audit-Log als interner Schlüssel.

### Changed
- **WerkPlus-Bereich (#869)**: Zeigt den Testzeitraum mit Datum und verbleibenden Tagen sowie die Laufzeit der Lizenz. Admins erhalten 7 Tage und 1 Tag vor Ende des Testzeitraums sowie zum Ende eine Erinnerung. Hinweise an Funktionen, die WerkPlus brauchen, verlinken direkt zur Freischaltung.
- **App Store**: Neuer Screenshot der Budget-Auswertung.
- **Abhängigkeiten aktualisiert**: @nextcloud/vue 9.15.0, vue 3.5.47, vue-router 5.6.1, vite 8.4.1.

## [0.28.0] - 2026-12-06

### Added
- **Monatsabschluss durch Mitarbeitende (#792, WerkPlus)**: Unter Verwaltung › Genehmigung gibt es jetzt drei Modi: aus, Genehmigung durch Vorgesetzte und Selbstabschluss durch Mitarbeitende. Im Selbstabschluss schließen Mitarbeitende ihren Monat ab dem letzten Tag selbst ab, HR und Admins können das auch für sie tun. Danach ist der Monat gesperrt wie ein genehmigter Monat. Wieder öffnen können nur HR und Admins, mit Begründung und Eintrag im Protokoll. In den Genehmigungen sieht man je Monat, wer abgeschlossen hat. Ist ein PDF-Archiv eingerichtet, wird der Monat beim Abschluss archiviert. Ohne WerkPlus ist der dritte Modus ausgegraut; war er gewählt, gilt wieder die gespeicherte Genehmigungs-Einstellung.
- **Projekt-Export mit Abwesenheiten (#908, WerkPlus)**: In der Auswertung lässt sich der Projekt-Export (CSV und PDF) um die genehmigten Abwesenheiten ergänzen. Die Stunden folgen der Rechnung der App, z. B. halbe Tage und halbe Feiertage. Ohne WerkPlus ist die Option ausgegraut, der Export bleibt wie bisher.
- **Projektbudget und Stundensätze (#793, WerkPlus)**: HR hinterlegt im Projekt eine PO-Nummer, ein Budget in Stunden und/oder Euro, die Projektleitung und Stundensätze je Mitarbeitendem mit Gültig-ab-Datum. Für jede Buchung gilt der Satz, der am Buchungstag gültig ist. Unter Auswertung › Budgets sehen HR, Admins und die Projektleitung Verbrauch und Rest je Projekt, je Mitarbeitendem und je Monat, dazu einen CSV-Export. Bei 80 % und 100 % des Budgets erhalten HR (ohne eingerichtetes HR die Admins) und die Projektleitung eine Benachrichtigung; Buchungen bleiben auch darüber möglich. Dazu kommt die Spesenpauschale: Der Admin legt unter Arbeitszeit-Regeln einen Betrag je Tag fest, Mitarbeitende markieren Buchungen im Zeiteintrag oder beim Ausstempeln als „außer Haus“. Je Tag zählt höchstens eine Pauschale, sie erscheint in der Monatsübersicht und im Monats-PDF und wird nicht vom Projektbudget abgebucht. Der Betrag wird beim Markieren festgehalten, eine spätere Änderung der Pauschale verändert vergangene Monate nicht. Ohne WerkPlus bleiben die Werte gespeichert, wirken aber nicht.
- **Hinweis bei Ende von WerkPlus (#930)**: Endet WerkPlus für die Instanz, erhalten die Admins einmalig eine Nextcloud-Benachrichtigung. Sie nennt die Funktionen, die jetzt aus sind, sagt, dass die gespeicherten Daten erhalten bleiben, und verlinkt die Verlängerung. Ist WerkPlus wieder aktiv, verschwindet der Hinweis. Testzeiträume lösen keinen Hinweis aus.
- **Abteilungsfilter in der Team-Abwesenheitsübersicht (#923)**: Die Team-Ansicht lässt sich wie Freigaben und Auswertung nach Abteilung filtern. Der Filter erscheint, sobald mindestens zwei Abteilungen (oder „Ohne Abteilung“) in der Liste vorkommen.

### Changed
- **Kontakt im App Store (#917)**: Anfragen über den App Store gehen jetzt an support@werkwolke.de.
- **Abhängigkeiten aktualisiert**: vue 3.5.46, vue-router 5.5.3, vite 8.4.0, dompurify 3.5.1.

### Fixed
- **Eingereichter Monat bleibt unverändert (#926)**: Bei aktiver Genehmigung nahm ein eingereichter Monat weiter neue Zeiteinträge und Abwesenheiten an. Der neue Eintrag blieb Entwurf, und der Monat galt nach dem Genehmigen nie als abgeschlossen. Solange ein Monat auf Genehmigung wartet, lehnt WorkTime solche Änderungen jetzt mit einem Hinweis ab. Für Korrekturen weist die Freigabe den Monat zurück; Korrekturen durch HR oder Admin bleiben möglich.
- **Speicherfehler bei fehlenden Datenbankspalten (#916)**: Auf manchen Instanzen galt eine frühere Migration als ausgeführt, obwohl eine Spalte der Mitarbeiter-Tabelle fehlte. Das Speichern der Standard-Arbeitszeiten brach dann mit „An unexpected error occurred“ ab. Eine Reparatur-Migration ergänzt fehlende Spalten und Indizes mit ihrer ursprünglichen Definition und tut auf gesunden Instanzen nichts. Unerwartete Serverfehler stehen jetzt mit der genauen Meldung im Nextcloud-Log.
- **Archiviertes Monats-PDF rechnet wie die App (#921)**: Das beim Genehmigen archivierte PDF nutzte eine eigene, ältere Rechnung. Bei Eintritt oder Austritt mitten im Monat zählte es das Soll des ganzen Monats, ein halber Abwesenheitstag zählte als ganzer Tag. Auch stundenweise Krankheit, halbe Feiertage, Notarbeit ohne Freigabe und Ruhend-Zeiten konnten abweichen. Das archivierte PDF zeigt jetzt dieselben Zahlen wie die App und das PDF auf Abruf. Dazu gehört auch die Aufteilung von Urlaub und Krankheit auf Soll und Ist; die Überstunden blieben dabei schon vorher gleich. **Hinweis:** Bereits archivierte PDFs ändern sich nicht von selbst. Wurden Monate mit Eintritt, Austritt, Halbtagen, stundenweiser Krankheit, Notarbeit oder Ruhend-Zeit schon genehmigt, kann das archivierte PDF falsche Soll- und Überstundenwerte enthalten. Maßgeblich sind die Werte in der App. Wird ein solcher Monat wieder geöffnet, entfernt WorkTime das archivierte PDF; mit der erneuten Genehmigung entsteht es mit den korrigierten Werten neu.
- **Abwesenheiten nur an Arbeitstagen (#915)**: Ein Urlaub über einen Zeitraum erschien in Tagesliste, Monatskalender und PDF auch an Wochenenden, an freien Wochentagen und im PDF an Feiertagen. Gezählt wurde schon vorher richtig.
- **Einstellungen löschen keine Arbeitszeiten mehr (#918)**: Das Speichern der Abwesenheits-Sichtbarkeit setzte Arbeitsbeginn und Arbeitsende zurück. Fehler beim Speichern nennen jetzt den Grund, z. B. eine zu lange Pause.

## [0.27.1] - 2026-11-23

### Added
- **Datum beim Neuanlegen änderbar (#884)**: Im Tagespanel hat „Eintrag hinzufügen“ jetzt ein Datumsfeld, vorbelegt mit dem Tag des Panels. Nach dem Speichern wechselt die Ansicht auf den Tag des Eintrags, bei Bedarf auch in einen anderen Monat. Überschneidungen und Sperren werden gegen das gewählte Datum geprüft.
- **Begründung bei zurückgewiesenem Monat (#885)**: Die Benachrichtigung an die Mitarbeitenden nennt jetzt den Grund, den die Freigabe beim Zurückweisen eingetragen hat. Die Push-Nachricht ans Handy bleibt ohne Grund.

### Fixed
- **Monatsdetails für Vorgesetzte (#888)**: Vorgesetzte sahen in den Monatsdetails einer Freigabe „Keine Einträge“, obwohl Einträge vorhanden waren.
- **Doppelte Jahresüberträge (#889)**: Gleichzeitiges Speichern konnte zwei aktive Jahresüberträge für dieselbe Person und dasselbe Jahr anlegen, danach schlug die Team-Jahresübersicht fehl. Eine Datenbankregel verhindert das jetzt. Vorhandene Doppelungen werden beim Update aufgelöst, ohne etwas zu löschen: Die gesperrte oder zuletzt gespeicherte Zeile bleibt, die übrigen werden storniert und im Audit-Log vermerkt.
- **Falscher Tag in anderen Zeitzonen (#891)**: Bei Browsern westlich von UTC (z. B. Amerika) zeigten und speicherten mehrere Formulare den Vortag. Reine Datumsangaben werden jetzt als lokales Datum gelesen.
- **Kleinigkeiten nach der Umstellung auf Vue 3 (#890)**: „0 + 3 beantragt“ wieder mit Leerzeichen, Datums- und Auswahlfelder tragen wieder ihren Namen für Screenreader, die Berechnung bleibt beim Wechsel zwischen Monat und Jahr aufgeklappt, und die Mitarbeiterliste aktualisiert sich nach einer Profiländerung im offenen Formular.

### Changed
- **Installationsanleitung (#878)**: Die README empfiehlt die Installation über den App Store oder das signierte Paket. composer und npm sind nur für die Entwicklung nötig.

## [0.27.0] - 2026-11-20

### Changed
- **Technische Grundlage erneuert (#436)**: Die Oberfläche läuft jetzt auf Vue 3 mit den aktuellen Nextcloud-Bausteinen. An Funktionen und Berechnungen ändert sich nichts. Auswahlfelder und Datumsfelder sehen aus wie in der übrigen Nextcloud, Datumsfelder lassen sich mit einem Klick leeren. Dialogtitel stehen im Dialog statt über der Suchleiste.

## [0.26.0] - 2026-11-17

### Added
- **WerkPlus-Lizenz (#871)**: Neuer Punkt Verwaltung › WerkPlus. WorkTime bleibt ohne Schlüssel vollständig nutzbar. Ein WerkPlus-Schlüssel gilt für alle Werk-Apps einer Nextcloud und muss nur in einer davon eingetragen werden, ein Testzeitraum von 30 Tagen ist ohne Zahlungsdaten möglich. Die Lizenz wird auf dem eigenen Server geprüft. Übertragen werden nur eine aus der Nextcloud abgeleitete Kennung, die Versionen der aktivierten Werk-Apps und der Schlüssel, keine Arbeitszeiten oder Personendaten. Ist WerkPlus nicht erreichbar, arbeitet WorkTime normal weiter.
- **Zeiterfassung nur über die Stempeluhr (#849, WerkPlus)**: Unter Verwaltung › Arbeitszeit-Regeln lässt sich festlegen, dass Mitarbeitende ihre Zeiten nur noch über die Stempeluhr erfassen. Einträge von Hand anlegen, ändern oder löschen und die Endzeit beim Ausstempeln verschieben ist dann gesperrt, auch serverseitig. HR und Admins pflegen Einträge weiter. Ohne WerkPlus ist die Einstellung ausgegraut, ein gespeicherter Wert bleibt erhalten.
- **Einstempelzeit sichtbar (#849)**: Die Stempeluhr zeigt „seit 08:12“ statt nur der laufenden Dauer.

### Changed
- **Verwaltung und Einstellungen (#874)**: Die firmenweiten Einstellungen heißen jetzt „Verwaltung“, die persönlichen („Meine Einstellungen“) heißen „Einstellungen“. Im Fuß der Navigation stehen Neuerungen, Einstellungen und Verwaltung in dieser Reihenfolge. Jeder Abschnitt steht in einer eigenen Karte, die persönliche Seite hat dieselbe Navigation mit Gruppen wie die Verwaltung. Bestehende Links funktionieren weiter.

### Fixed
- **Links auf einen Abschnitt der Verwaltung (#874)**: Ein Link wie `#/settings?sec=sec-feiertage` landete beim Öffnen auf der zuletzt besuchten Ansicht statt auf dem gewählten Abschnitt.

## [0.25.0] - 2026-11-13

### Added
- **Angerechnete Stunden an Urlaubs- und Krankheitstagen (#833)**: Bezahlte Abwesenheiten zählten schon immer ins Ist, die Tagesliste zeigte an diesen Tagen aber einen Strich. Die Spalte „Stunden“ ergab deshalb nicht das Ist. Jetzt steht dort die Gutschrift des Tages, an Tagen mit Arbeit und Abwesenheit die Summe mit dem Hinweis „davon … h Urlaub“. Kalender, Tagesdetail und Arbeitszeitnachweis (PDF) zeigen dieselben Werte. Unbezahlter Urlaub, Freizeitausgleich, Feiertage und nicht genehmigte Abwesenheiten behalten den Strich. An der Rechnung von Soll, Ist und Saldo ändert sich nichts.
- **Anrede nach eingestellter Sprache (#839, #814)**: Mit „Deutsch“ duzt WorkTime, mit „Deutsch (Förmlich)“ siezt es. „English (UK)“ wird jetzt ebenfalls erkannt. Bisher fiel WorkTime bei diesen beiden Sprachen auf die Sprache des Browsers zurück.

### Fixed
- **Zeiterfassung auf dem Handy (#861)**: Auf schmalen Bildschirmen überlappten sich in der Tagesliste Zeiten und Pause, die Spalte „Stunden“ und die dritte Kennzahl-Karte wurden abgeschnitten. Die Karten stehen jetzt untereinander, die Tagesliste zeigt Tag, Zeiten mit Pause darunter und Stunden rechts.
- **Tagesdetail bei stundenweiser Krankheit (#862)**: Das Tagesdetail nannte die gemeldeten Stunden, angerechnet wird aber höchstens das restliche Tagessoll. Es zeigt jetzt den angerechneten Wert und nennt den gemeldeten zusätzlich, wenn beide abweichen.
- **Fehlende Übersetzungen (#863)**: „Soll“ in der Kennzahl-Karte und mehrere Fehlermeldungen vom Server (z. B. beim Löschen genehmigter Abwesenheiten oder Zeiteinträge) erschienen nicht in der eingestellten Sprache.
- **Abwesenheitsübersicht startet im richtigen Monat**: Die Vorgabe für Jahr und Monat richtete sich nach UTC statt nach der Zeitzone des Nutzers und konnte am Monatswechsel den falschen Monat zeigen.

### Changed
- Abhängigkeiten aktualisiert, darunter Sicherheitsupdates für qs, follow-redirects und fast-xml-parser (#860).

## [0.24.4] - 2026-11-10

### Fixed
- **Voller Urlaub bei Eintritt in der ersten Jahreshälfte (#840)**: Seit 0.16.0 bekam jeder Neuzugang ohne „Resturlaub übernehmen“ im Eintrittsjahr nur anteiligen Urlaub, auch bei Eintritt im Frühjahr (z. B. 23 statt 30 Tage bei Eintritt am 1. April). Nach § 4 BUrlG entsteht nach sechs Monaten Wartezeit der volle Anspruch. Teilurlaub gibt es nur, wenn die Wartezeit im Eintrittsjahr nicht mehr erfüllt werden kann. Bei Eintritt bis einschließlich 1. Juli gilt jetzt der volle Jahresanspruch, abzüglich des Urlaubs, den ein früherer Arbeitgeber schon gewährt hat (§ 6). Bei späterem Eintritt bleibt es beim Teilurlaub. Danke an @matt-ek und @bentuna für die Hinweise.

### Changed
- Abhängigkeiten aktualisiert (u. a. @nextcloud/vue 8.42, axios 1.20, webpack 5.112).

## [0.24.3] - 2026-11-06

### Changed
- **Auswertungen in der Sprache des Nutzers (#822)**: Arbeitszeitnachweis (Monat und Zeitraum) und Projektauswertung (PDF und CSV) erscheinen jetzt in der eingestellten Sprache (Deutsch, Englisch, Tschechisch), einschließlich der Dateinamen. Monats- und Wochentagsnamen folgen der Sprache, Datum und Zahlen der Locale-Einstellung. Das automatisch archivierte PDF ist ein Firmennachweis und nutzt die Standardsprache der Instanz (`default_language`). Ist keine gesetzt, bleibt es wie bisher deutsch. Der Dateiname im Archiv bleibt unverändert.
- **PDF-Schrift FreeSans statt Helvetica (#822)**: Zeichen wie č, ř, ě oder ł erschienen im PDF als „?“, auch in Mitarbeiternamen. FreeSans sieht aus wie Helvetica und enthält diese Zeichen. Ein Monatsbericht ist dadurch etwa 90 KB groß.

### Fixed
- **Abwesenheitstypen übersetzt (#814)**: Mit englischer oder tschechischer Oberfläche zeigte das Auswahlfeld „Typ“ beim Anlegen einer Abwesenheit deutsche Namen. Auch Benachrichtigungen, Push-Nachrichten und Fehlermeldungen nennen den Typ jetzt in der Sprache des Empfängers. Bestehende Benachrichtigungen behalten ihren Text.
- **„1 Tag“ statt „1 Tage“ (#772)**: Tagesangaben in Abwesenheitsformular, Urlaubskonto, Genehmigungen und Auswertung stehen jetzt in Einzahl oder Mehrzahl.
- **Feiertagszahl passt zum Soll (#797)**: „davon Feiertage“ in der Monatsübersicht und „Feiertage“ im PDF zählten auch Feiertage am Wochenende, an freien Tagen von Teilzeitkräften und vor dem Eintritt. Halbe Feiertage zählten als ganzer Tag. Gezählt werden jetzt nur Feiertage, die das Soll senken, halbe mit 0,5. Soll und Saldo waren schon vorher richtig.

## [0.24.2] - 2026-11-01

### Added
- **Arbeitszeit je Wochentag schon beim Anlegen (#579)**: Im Dialog „Neuer Mitarbeiter“ ersetzen sieben Tagesfelder (vorbelegt mit 8 Stunden Montag bis Freitag) die Felder Wochenstunden und Arbeitstage pro Woche. Muster wie Montag, Mittwoch und Freitag lassen sich damit direkt beim Anlegen erfassen; Wochenstunden und Arbeitstage berechnet WorkTime daraus. Mitarbeiter und erstes Arbeitszeitprofil werden gemeinsam angelegt, ein Fehler hinterlässt keinen halb angelegten Mitarbeiter. Fehler beim Speichern werden jetzt im Dialog angezeigt.
- **Ostersonntag und Pfingstsonntag in Brandenburg (#784)**: Für Brandenburg werden Ostersonntag und Pfingstsonntag jetzt automatisch als gesetzliche Feiertage erzeugt. Wer sonntags regulär arbeitet, bekommt an diesen Tagen kein Soll mehr. Danke an @mamhoff für den Beitrag. Bereits erzeugte Jahre werden nicht automatisch ergänzt: Für **2027 und spätere Jahre**, die schon erzeugt sind, unter Einstellungen › Feiertage verwalten einmal „Auto-Generieren“ ausführen. **2026 nicht neu erzeugen**: Beide Tage liegen schon zurück, ein Neu-Erzeugen würde das Soll bereits abgeschlossener Monate nachträglich ändern. Manuelle Feiertage bleiben erhalten.

### Fixed
- **Urlaubsvorschau rechnet wie das Urlaubskonto (#807)**: Die Anzeige „N Tage“ im Abwesenheitsformular zählte nur Montag bis Freitag. Feiertage, Heiligabend und Silvester (halb oder ganz frei) sowie das Arbeitszeitmodell bei Teilzeit blieben unberücksichtigt, z. B. 8 statt 5 Tage für den 22. bis 31.12. Abgezogen wurde schon immer der richtige Wert. Die Vorschau und der Resturlaub-Hinweis zeigen jetzt dieselbe Zahl, die gespeichert wird. Beim Bearbeiten einer stundenweisen Krankmeldung, nachdem stundenweise Krank abgeschaltet wurde, zeigt das Formular die gespeicherten Stunden statt „1 Tage“.
- **Keine Fehlermeldung mehr auf der Genehmigungsseite (#782)**: HR-Manager und Vorgesetzte sahen beim Öffnen der Genehmigungen „Genehmigungsdaten konnten nicht vollständig geladen werden“, obwohl alle Anträge geladen waren.
- **Tab springt in Zeitfeldern direkt ins nächste Feld (#798)**: In Chrome und Edge brauchte jedes Uhrzeitfeld einen zusätzlichen Tab-Druck für das Uhr-Symbol. Das Symbol ist ausgeblendet, Eintippen und Pfeiltasten funktionieren wie bisher.
- **Info-Symbole ohne Konsolenfehler (#781)**: Das Öffnen eines Info-Symbols schrieb jedes Mal einen Fehler in die Browser-Konsole. Sonst unverändert.

## [0.24.1] - 2026-09-30

### Added
- **Zeiterfassung springt zu „Heute" (#754)**: Beim Öffnen des aktuellen Monats scrollt die Listenansicht automatisch zum heutigen Tag, mit zwei Vortagen darüber. Ein neuer Knopf „Heute" neben der Monatsnavigation bringt aus jedem Monat zurück zum heutigen Tag.

### Fixed
- **Stempeluhr bucht nicht mehr 1 bis 2 Stunden zu früh (#757)**: Ohne in Nextcloud gespeicherte Zeitzone (z. B. nach Anmeldung per SSO oder nur über die App) rechnete WorkTime Stempelzeiten und den Tag „heute“ in UTC. Die Zeitzone wird jetzt an einer zentralen Stelle bestimmt: Nutzer-Einstellung, sonst Zeitzone des Browsers (wird einmalig gespeichert), sonst die neue Einstellung **Zeitzone** unter Einstellungen › Firmendaten, sonst die Server-Standardzeitzone, sonst Europe/Berlin. Bereits falsch gebuchte Einträge werden nicht automatisch korrigiert.
- **Liste bleibt nach dem Speichern an ihrer Position (#754)**: Nach dem Anlegen, Bearbeiten oder Löschen eines Eintrags, nach dem Stempeln und nach dem Einreichen sprang die Liste bisher an den Monatsanfang zurück. Die Scrollposition bleibt jetzt erhalten.
- **Mitarbeiter-Dialog nicht mehr rechts abgeschnitten (#765)**: Bundesland, Vorgesetzter und Abteilung standen in einer Zeile und liefen über den rechten Rand des Dialogs. Bundesland steht jetzt allein, Vorgesetzter und Abteilung teilen sich eine Zeile.
- **Gäste und deaktivierte Konten nicht mehr zur Auswahl (#766)**: Beim Anlegen eines Mitarbeiters bietet die Liste „Nextcloud-Benutzer“ keine Gastkonten (Gäste-App) und keine deaktivierten Konten mehr an. Bestehende Mitarbeiter sind nicht betroffen.
- **Abwesenheiten im nächsten Jahr ansehen (#762)**: Der Jahreswähler unter „Abwesenheiten“ lässt sich jetzt bis ins Folgejahr blättern, wie in der Zeiterfassung. Bisher ließen sich Abwesenheiten für das nächste Jahr zwar anlegen, aber nicht ansehen.
- **Abwesenheit auf einen Tag kürzen (#761)**: Wurde eine mehrtägige Abwesenheit beim Bearbeiten auf einen Tag gekürzt, zeigte die Vorschau „0 Tage“ und Speichern war gesperrt. Ursache: Das gespeicherte Datum wurde als UTC-Mitternacht gelesen, das neu gewählte Ende als lokale Mitternacht.
- **Vorbelegung „Eintrag hinzufügen“ ohne Ende vor dem Beginn (#763)**: Reicht ein Eintrag von heute über die aktuelle Uhrzeit hinaus, bleibt das vorgeschlagene Ende jetzt leer. Bisher wurde die aktuelle Uhrzeit vorgeschlagen, die vor dem Beginn lag, und das Formular hätte daraus einen fast 24-stündigen Eintrag über Mitternacht gemacht.

## [0.24.0] - 2026-09-28

### Added
- **Menüeintrag „Neuerungen" (#747)**: Unten in der Navigation öffnet „Neuerungen" jederzeit das „Was ist neu?"-Fenster mit allen bisherigen Punkten, nach Version gruppiert (neueste zuerst). Wer das Fenster nach einem Update verpasst oder weggeklickt hat, kann so nachlesen. Nachlesen quittiert nichts; das automatische Fenster nach einem Update bleibt unverändert.
- **Tagessoll für heute über die API (#739)**: `/employees/me` liefert zusätzlich `todayTargetMinutes`, das Soll des heutigen Tages nach dem tatsächlichen Wochentagsmuster des Arbeitszeitprofils (an einem freien Tag 0). Der Mobile-Client rechnet damit nicht mehr selbst mit dem Wochendurchschnitt, der bei ungleich verteilten Wochen falsch war.

### Changed
- **Kompatibilität mit Nextcloud 35 (#727)**: `max-version` von 34 auf 35 gehoben. Die Unit-Suite läuft gegen die `nextcloud/ocp`-Stubs von NC 35 (PHP 8.4/8.5) durch und die App wurde auf einer echten `nextcloud:35`-Instanz gegengeprüft (Aktivierung, Tabellen, Oberfläche).
- **Mindestversion auf Nextcloud 33 gehoben (nc-app-tooling#15)**: `min-version` von 32 auf 33 angehoben (`max-version` bleibt 35). Ohne `<database>`-Deklaration legte NC bei min-version 32 die scharfen Oracle-11-Namensgrenzen (30/27/22 Zeichen) an; seit NC 33 gilt stattdessen eine einheitliche Grenze von 63 Zeichen. Oracle bleibt installierbar. Nutzerinnen und Nutzer auf NC 32 erhalten kein Update mehr.
- **Abhängigkeiten aktualisiert**: PDF-Bibliothek TCPDF 6.11.4 (Monatsberichte), `@nextcloud/vue` 8.41.0, `@nextcloud/router` 3.2.0, webpack 5.111.1 sowie Entwicklungswerkzeuge (nc-app-tooling 1.17.0 mit zentraler Prüfung der Was-ist-neu-Datei, gemeinsame CI-Action für die getesteten Nextcloud-Versionen).

### Fixed
- **Gespeicherte Pause beim Bearbeiten nicht mehr überschrieben (#729)**: Beim Öffnen eines bestehenden Eintrags zum Bearbeiten wurde die gespeicherte Pause bisher sofort durch den automatischen Vorschlag (gesetzliche Mindestpause bzw. persönliche Standard-Pause) ersetzt. Der Vorschlag wird jetzt nur noch beim Neuanlegen eines Eintrags berechnet; beim Bearbeiten bleibt der gespeicherte Wert erhalten, bis Beginn oder Ende manuell geändert werden.

## [0.23.0] - 2026-09-21

### Added
- **„Was ist neu?"-Fenster (#730)**: Nach einem Update zeigt WorkTime einmal je Version kurz, was sich geändert hat. Das Fenster erscheint pro Nutzerin und Nutzer genau einmal, ist per Knopf, „X" oder Escape wegklickbar und kommt danach für diese Version nicht wieder. Bei einer Neuinstallation erscheint es bewusst nicht. Verfügbar in Deutsch, Englisch und Tschechisch.
- **Hinweis bei Kontingent-Überschreitung nach Profiländerung (#724)**: Wird ein Arbeitszeitprofil geändert, berechnet WorkTime bereits geplante Zukunftsurlaube neu. Schiebt diese Neuberechnung ein Urlaubsjahr über das verfügbare Kontingent, erscheint jetzt eine nicht-blockierende Warnung, welche Mitarbeiterin oder welcher Mitarbeiter betroffen ist. Die Profiländerung selbst wird nicht verhindert.

### Fixed
- **Weitere „heute"-Stellen in der Nutzer-Zeitzone (#716)**: Als Folge des Zeitzonen-Fixes (#713) werden nun auch die übrigen kalendertagsbezogenen Prüfungen (u. a. „Zur Kenntnisnahme"-Liste, aktives Arbeitszeitprofil, Zukunfts-Monats-Erkennung in der Auswertung, Jahres­wechsel-Sperre) in der Zeitzone der Nutzerin oder des Nutzers statt in der Weltzeit ausgewertet. Damit sind die letzten Stellen geschlossen, an denen zwischen Mitternacht und den frühen Morgenstunden das Datum um einen Tag verrutschen konnte.

## [0.22.0] - 2026-09-19

### Added
- **Projekt-Favoriten in der Zeiterfassung (#710, #711)**: Häufig gebuchte Projekte lassen sich jetzt mit einem Stern als Favorit markieren. Favoriten stehen in der Projektauswahl ganz oben, das Setzen und Entfernen geschieht direkt im Auswahl-Dropdown. Die Favoriten gelten pro Mitarbeiterin und Mitarbeiter und stehen auch der mobilen App zur Verfügung.
- **Genehmiger sichtbar im Monats-Überblick (#707)**: Ist ein Monat genehmigt, sehen Mitarbeitende jetzt, wer ihn wann genehmigt hat („Genehmigt von … am …"). (Danke an Florian Sick für die Anregung.)
- **Capabilities-Endpunkt für Clients (#714)**: Ein neuer Endpunkt `GET /api/capabilities` liefert die Backend-Version und die verfügbaren Funktionen. Damit kann vor allem die mobile App die Server-Version anzeigen und neue Funktionen gezielt freischalten.

### Fixed
- **Nächtliche Buchungen außerhalb von UTC (#713)**: Zwischen Mitternacht und den frühen Morgenstunden ließ sich für das heutige Datum kein Zeiteintrag anlegen; es kam fälschlich „Zukünftige Einträge sind nicht erlaubt". Ursache war, dass „heute" in der Weltzeit (UTC) statt in der lokalen Zeitzone bestimmt wurde. Das betraf praktisch alle Installationen in Deutschland. „Heute" wird jetzt in der Zeitzone der Nutzerin oder des Nutzers ermittelt. (Danke an Moira für die genaue Fehlerbeschreibung.)
- **Zukünftige Urlaube bei Wechsel des Arbeitszeitprofils (#717)**: Wurde ein Arbeitszeitprofil geändert (z. B. von zwei auf vier Arbeitstage pro Woche), blieb der Urlaubsabzug bereits geplanter, in der Zukunft liegender Urlaube auf dem alten Wert stehen. Diese Urlaube werden jetzt bei einer Profiländerung automatisch neu berechnet, sodass der Abzug zum neuen Profil passt. (Danke an Udo Dahl für den Hinweis.)

## [0.21.0] - 2026-09-17

### Added
- **Uhrzeit in den Einzelbuchungen der Auswertung (#703)**: Die Einzelbuchungs-Tabelle zeigt jetzt zusätzlich die tatsächliche Buchungszeit als eigene Spalte „Zeit" (z. B. 08:00–17:00) – in der Weboberfläche sowie im CSV- und PDF-Export. Ist bei einem Eintrag keine Uhrzeit hinterlegt (reiner Dauer-Nachtrag), steht dort „–".

### Fixed
- In der Einzelbuchungs-Ansicht lief langer Beschreibungstext aus der Tabelle heraus (horizontaler Überlauf). Lange Beschreibungen brechen jetzt innerhalb der Spalte um; Datum, Zeit und Stunden bleiben einzeilig.

## [0.20.0] - 2026-09-15

### Added
- **Persönliche Standard-Pause pro Mitarbeiter (#696)**: Jede und jeder kann in „Meine Einstellungen" bei den Standard-Arbeitszeiten eine gewohnte Pause hinterlegen (z. B. 45 Minuten), die neue Zeiteinträge vorbelegt. Die gesetzliche Mindestpause (§4 ArbZG) wird dabei nie unterschritten: Vorbelegt wird immer der höhere der beiden Werte, und die Server-Prüfung bleibt unverändert. Leer lassen bedeutet weiterhin die gesetzliche Mindestpause. Der Wert steht auch der mobilen App zur Verfügung.
- **Projektsuche in der Zeiterfassung (#682)**: Die Projektauswahl beim Erfassen und Stempeln sucht jetzt serverseitig. Beim Tippen werden nur die passenden Projekte geladen, statt beim Öffnen die komplette Liste vorzuhalten. Das macht die Auswahl bei Instanzen mit sehr vielen aktiven Projekten (mehrere hundert oder mehr) schnell und übersichtlich. Es gibt auch einen neuen API-Endpunkt für die Projektsuche, den die mobile App nutzt. (Danke an Thorsten Vogt für die Anregung.)

### Changed
- Die Zeiterfassung lädt nicht mehr beim Start die gesamte Projektliste; Einträge in den Tages- und Detailansichten bekommen den Projektnamen direkt vom Server.

## [0.19.0] - 2026-09-03

### Added
- **Abteilungen / Organisationseinheiten (#570)**: Mitarbeitende lassen sich jetzt zusätzlich zum Vorgesetzten einer Abteilung zuordnen (z. B. Wohngruppe, Standort, Fachbereich). Abteilungen werden in den Einstellungen zentral verwaltet – anlegen, umbenennen, deaktivieren, löschen; beim Löschen bleibt die Zeiterfassung unberührt, die Mitglieder verlieren nur die Zuordnung. Die Mitarbeiterliste erhält eine Abteilungs-Spalte und einen Abteilungsfilter. In der Auswertung (Mitarbeiter- und Projektansicht) und in den Genehmigungen gibt es ebenfalls einen Abteilungsfilter. Wichtig: Der Filter grenzt immer nur die Daten ein, die man ohnehin sehen darf, und weitet nie den Zugriff – ein Abteilungsleiter, der Vorgesetzter seiner Abteilung ist, sieht und filtert weiterhin genau sein Team. Die Abteilung ist ein rein organisatorisches, optionales Feld: Wer keine Abteilungen anlegt, merkt nichts von der Funktion. (Danke an Wendepunkt Velbert und Thorsten Vogt für die Anregung.)

## [0.18.0] - 2026-09-01

### Added
- **Kein Sollstunden-Aufbau während einer Ruhendstellung (#497)**: Ruhend gestellte Mitarbeitende ohne Austrittsdatum (Elternzeit, Mutterschutz, Langzeiterkrankung, Sabbatical) sammelten bisher weiter Sollstunden und damit unabbaubare Minusstunden. Die Ruhendstellung ist jetzt ein Zeitraum: Beim Ruhendsetzen wird ein „Ruhend ab"-Datum erfasst (Standard: heute), ab dem kein Soll mehr anfällt; die Reaktivierung schließt den Zeitraum. Bereits vor diesem Update inaktiv gesetzte Mitarbeitende behalten ihren Stand, bis das Ruhend-ab-Datum nachgetragen wird.

### Fixed
- **Genehmigung einer ganztägigen Abwesenheit bei laufender Stempelung (#665)**: Lief eine Stempeluhr und wurde für denselben Tag eine ganztägige Abwesenheit genehmigt, saß die Stempelung fest (ließ sich nicht mehr beenden). Die Genehmigung prüft jetzt auch die laufende Stempelung und blockt mit klarer Meldung, wenn sie sonst in der Falle säße; die Begründung wird dem/der Genehmigenden nun angezeigt.
- **Projekt beim Ausstempeln entfernen (#615)**: Die Auswahl „Kein Projekt" im Ausstempel-Dialog hatte keine Wirkung – der Eintrag behielt das beim Einstempeln gesetzte Projekt. Ein Projekt lässt sich jetzt beim Ausstempeln wieder entfernen.
- **Vergessene Stempelung über 24 Stunden (#613)**: Eine über mehrere Kalendertage offen gebliebene Stempelung wurde still auf ~24 Stunden gedeckelt gebucht. Solche Stempelungen werden jetzt beim Ausstempeln abgelehnt; stattdessen gibt es einen „Verwerfen"-Button, um die Stempelung zu verwerfen und die Zeit manuell zu erfassen.

## [0.17.1] - 2026-08-31

### Fixed
- **Stempeln am Urlaubstag lief in eine Sackgasse (#664)**: An einem genehmigten Urlaubstag konnte man per Stoppuhr einstempeln, aber nicht mehr ausstempeln, und die einzige angebotene Auflösung war das Löschen des Urlaubs. Jetzt greift die Notarbeit-Regelung auch beim Stempeln: Bei ausgeschalteter Notarbeit wird das Einstempeln am Urlaubstag früh und mit klarer Meldung verhindert; bei eingeschalteter Notarbeit läuft die Uhr, und beim Ausstempeln wird eine Begründung verlangt und die Zeit als Notarbeit im Urlaub gebucht (der Urlaub bleibt voll bestehen, die geleistete Zeit zählt zusätzlich als Überstunden).
- **Urlaubsanspruch bei unterjährigem Eintritt um einen Tag zu hoch (#629)**: Bei Mitarbeitenden, deren erstes Arbeitszeitprofil erst im Laufe des Jahres beginnt (etwa bei Eintritt zur Jahresmitte), wurde der angezeigte Jahresurlaubsanspruch um einen Tag zu hoch berechnet und aufgerundet. Der Wert wurde nie falsch gespeichert, sondern nur falsch angezeigt. Der Zeitraum vor dem ersten Profil wird jetzt mit dem tatsächlichen Profil berechnet statt mit einem internen Standardwert. (Danke an Nils Dohms für die genaue Meldung samt Datenbank-Analyse.)

## [0.17.0] - 2026-08-30

### Added
- **Stundenweise Krankmeldung an einem Einzeltag (#625)**: Mitarbeitende können an einem einzelnen Tag stundenweise krank sein und die restliche Zeit arbeiten. Die Krank-Stunden füllen bis zum Tagessoll, ohne künstliche Überstunden zu erzeugen; der Krank-Anteil erscheint im Tagesdetail, Kalender und PDF-Bericht. Firmenweit über einen Admin-Schalter aktivierbar, standardmäßig aus. (Danke an Thorsten Vogt für die Meldung.)
- **Notarbeit/Bereitschaft an einem genehmigten Urlaubstag (#626)**: Wer während eines genehmigten vollen Urlaubstags außerplanmäßig arbeitet (z. B. Notfall oder Bereitschaft), kann diese Zeit jetzt erfassen, ohne den Urlaub stornieren zu müssen. Der Urlaub bleibt voll bestehen, die geleistete Arbeit zählt zusätzlich als Überstunden. Eine Begründung ist Pflicht, der/die Vorgesetzte wird informiert, und optional muss die Notarbeit vor der Anrechnung freigegeben werden (in der Genehmigungen-Ansicht). Firmenweit über einen Admin-Schalter aktivierbar, standardmäßig aus. Der stundenweise Urlaubsabzug aus dem Vorschlag wurde bewusst nicht umgesetzt, da er krumme Urlaubstage gegen das Jahreskontingent erzeugt hätte; der halbe Urlaubstag deckt diesen Fall weiterhin. (Danke an Thorsten Vogt für die Meldung.)

## [0.16.6] - 2026-08-28

### Fixed
- **HR-Manager ohne eigenes Profil sah im Korrekturmodus die Reiter Zeiterfassung und Abwesenheiten nicht (#631)**: Ein HR-Manager oder Geschäftsführer, dessen Rolle aus der Gruppenmitgliedschaft kommt und der kein eigenes Mitarbeiterprofil hat, konnte im Korrekturmodus keine Abwesenheiten des korrigierten Mitarbeiters bearbeiten (z. B. Urlaub zurücknehmen und Krankheit eintragen), weil die beiden Reiter fehlten. Die Reiter richten sich jetzt nach dem aktiven Mitarbeiter (eigenes Profil oder Korrektur-Ziel) und erscheinen im Korrekturmodus. (Danke an Thorsten Vogt für die Meldung.)

## [0.16.5] - 2026-08-27

### Added
- **Sondertage: Heiligabend und Silvester wahlweise als ganzer freier Tag (#569)**: In den Admin-Einstellungen unter „Sondertage" lässt sich für den 24.12. und 31.12. jetzt je wählen zwischen normalem Arbeitstag, halbem freien Tag (wie bisher) und ganzem freien Tag. „Ganzer freier Tag" setzt das Tagessoll auf null, wie ein gesetzlicher Feiertag; das passt etwa zu Tarifverträgen wie BAT-KF, unter denen der 24.12. und 31.12. ganz frei sind. Bestehende Instanzen bleiben unverändert (bisheriges Verhalten entspricht dem halben Tag). (Danke an Wendepunkt-Velbert für den Vorschlag.)
- **Abwesenheitsliste: stornierte und abgelehnte Einträge ausblenden (#586)**: Über der Abwesenheitsliste gibt es jetzt einen Schalter, der stornierte und abgelehnte Einträge ausblendet (standardmäßig aktiv). Ein Hinweis zeigt die Zahl der ausgeblendeten Einträge und blendet sie per Klick wieder ein. Reine Anzeige, keine Datenänderung. (Danke an Jana Grieb für den Vorschlag.)

### Changed
- **Push-Benachrichtigungen: Anbindung der Ereignisse (#593)**: Die serverseitige Push-Grundlage aus 0.16.4 ist jetzt an die relevanten Ereignisse angebunden (Einreichen und Genehmigen/Ablehnen von Abwesenheiten und Zeiteinträgen, Stoppuhr-Erinnerungen). Der Versand läuft aus dem Anfrage-Pfad heraus über einen Hintergrundjob. Für Nutzer noch ohne sichtbare Funktion; die mobile App und die Server-Konfiguration folgen separat.

## [0.16.4] - 2026-08-23

### Added
- **Stempeluhr — Live-Zeiterfassung per Ein- und Ausstempeln (#583, #584, #585)**: In der Zeiterfassung gibt es jetzt eine Stempeluhr. Einstempeln startet einen laufenden Timer mit Pausentaste; Ausstempeln erzeugt daraus einen normalen Zeiteintrag und durchläuft alle Prüfungen (Überlappung, Monatssperre, Pausenvorschlag nach §4 ArbZG, Pflichtfelder). Der laufende Timer liegt serverseitig, ist damit geräteübergreifend und übersteht ein Schließen der App.
- **Erinnerungen der Stempeluhr (#588)**: Optionale Benachrichtigungen „Pause läuft zu lange" und „Ausstempeln vergessen" per Nextcloud-Benachrichtigung (Server-Hintergrundjob).
- **Push-Benachrichtigungen — serverseitige Grundlage (#593)**: Fundament für spätere App-Push-Benachrichtigungen (Geräte-Registrierung, direktes APNs, ohne Drittdienste). Für Nutzer noch ohne sichtbare Funktion — die mobile App folgt separat.

### Fixed
- **„PDF über Zeitraum" schlug mit „CSRF check failed" fehl (#620)**: Der Zeitraum-Export erzeugte kein PDF, sondern die Nextcloud-Fehlerseite „Zugriff verboten – CSRF check failed"; der Monatsbericht funktionierte dagegen. Ursache war ein fehlendes CSRF-Attribut am Zeitraum-Endpunkt. Der Export erzeugt jetzt das PDF. (Danke an Ben v. Haxthausen für die Meldung.)
- **Ausstempeln während einer laufenden Pause buchte die Pause als Arbeitszeit (#617)**: Wer aus einer laufenden Pause ausstempelte, ohne vorher „Weiter" zu drücken, bekam einen Eintrag, der bis zum Ausstempel-Zeitpunkt lief und die offene Pause als Arbeitszeit zählte. Der Eintrag endet jetzt beim Beginn der Pause (Feierabend), die offene Pause wird verworfen; bereits abgeschlossene Pausen bleiben erfasst.
- **Team-Reiter für Admin und HR ohne eigenes Mitarbeiterprofil (#604)**: Admin- und HR-Manager ohne eigenes Profil sahen die Teamübersicht nicht. Der Team-Reiter ist jetzt unabhängig von einem eigenen Profil zugänglich.

## [0.16.3] - 2026-08-18

### Fixed
- **Benachrichtigungen kamen auf Nextcloud 34 ohne Symbol und ohne Verlinkung an (#551)**: Auf Nextcloud 34 fehlte allen WorkTime-Benachrichtigungen das App-Symbol und der Link, mit dem man aus der Benachrichtigung in die App springt. Ursache war eine relative Symbol-Adresse, die Nextcloud 34 nicht mehr akzeptiert. Das Symbol wird jetzt als absolute Adresse gesetzt, Symbol und Verlinkung erscheinen wieder. (Der zugehörige wiederholte Log-Eintrag war bereits mit 0.16.1 verstummt; dies behebt die eigentliche Ursache.)

## [0.16.2] - 2026-08-18

### Fixed
- **Halbe Urlaubstage aus dem Jahresübertrag wurden als ganze verrechnet (#525)**: Ein Übertrag von etwa 12,5 Tagen wurde in Guthaben und Antragsprüfung auf 13 aufgerundet, obwohl die Übersicht den halben Tag korrekt anzeigte. Anzeige und Verrechnung stimmen jetzt überein, der Übertrag zählt exakt mit halben Tagen. Betrifft nur Mitarbeitende mit einem halben Tag im Vorjahresübertrag.

## [0.16.1] - 2026-08-17

### Fixed
- **Update auf 0.16.0 brach bei der Migration ab (#596)**: Auf manchen Instanzen scheiterte das Update mit „Column vacation_transferred is type Bool and also NotNull, so it can not store false". Ursache war eine NOT-NULL-Boolean-Spalte, die Nextcloud je nach Datenbank/Plattform ablehnt. Die Spalte wird jetzt nullable angelegt (Standardwert unverändert), das Update läuft wieder durch. Bereits erfolgreich aktualisierte Instanzen sind nicht betroffen.
- **Wiederholte Log-Warnung des Benachrichtigungs-Notifiers (#551)**: Seit Nextcloud 34 konnte `Notifier::prepare()` eine veraltete `\InvalidArgumentException` bis in den Server durchreichen, was das Log im Minutentakt füllte. Beim Aufbau einer nicht mehr darstellbaren Benachrichtigung wird sie jetzt abgefangen und die Benachrichtigung sauber verworfen.

## [0.16.0] - 2026-08-17

### Added
- **Urlaubsanspruch bei unterjährigem Pensumwechsel zeitanteilig (#571)**: Ändert sich im Laufe des Jahres die Zahl der Arbeitstage pro Woche (etwa Teilzeit ↔ Vollzeit), wird der Jahresurlaub jetzt zeitabschnittsweise über die im Jahr geltenden Arbeitszeitprofile berechnet statt aus einem einzelnen Stichtag-Profil. Damit stimmt der Anspruch bei Pensumänderungen mit der Rechtsprechung überein (BAG 19.03.2019). Betrifft nur Mitarbeitende, deren Pensum sich innerhalb eines Jahres ändert.
- **Teilurlaub im Eintrittsjahr für echte Neueinstellungen (#590)**: Wer unterjährig neu eingestellt wird, erhält für das Eintrittsjahr nur noch den anteiligen Urlaub (Teilurlaub, § 5 BUrlG) statt des vollen Jahresanspruchs. Ein neues Kennzeichen „Resturlaub aus vorheriger Beschäftigung übernehmen" im Mitarbeiter-Formular unterscheidet die echte Neueinstellung (anteilig) von einer Übernahme oder durchgehenden Beschäftigung (voller Anspruch abzüglich bereits genommener Tage). Der übernommene Anteil wird nie negativ (§ 6 BUrlG). Bestehende Mitarbeitende bleiben unverändert — die Umstellung setzt alle mit Eintrittsdatum automatisch auf „Übernahme".
- **Mitarbeiter löschen räumt vollständig auf (#424)**: Beim Löschen eines Mitarbeiters werden jetzt alle abhängigen Daten (Zeiteinträge, Abwesenheiten, Arbeitszeitprofile, Jahresüberträge) transaktional mitentfernt. Vorab zeigt ein Dialog beziffert, was gelöscht wird.
- **Erläuternde Hinweise an folgenreichen Entscheidungen (#239)**: An mehreren wirkungsvollen Stellen (Ruhend-Setzen, Vertretung bei genehmigter Abwesenheit, Monatssperre) erscheinen jetzt kurze Hinweise.
- **Projekte nach Projektcode sortieren (#550)**.

### Fixed
- **Neuer Mitarbeiter mit zukünftigem Eintrittsdatum zeigte die Standardwerte (#581)**: Bis das Eintrittsdatum erreicht war, zeigte die obere Anzeige 40 Std. und 30 Urlaubstage statt der Werte aus dem Arbeitszeitprofil — auch beim Mitarbeitenden selbst, wodurch zu viel Urlaub beantragbar war. Jetzt wird durchgängig das (kommende) Profil angezeigt.
- **Arbeitstage pro Woche gehören ins Arbeitszeitprofil (#578)**: Der Wert wird beim Anlegen respektiert (eine 4-Tage-Woche erzeugt ein Mo–Do-Profil) und beim Bearbeiten nicht mehr aus einem toten Steuerpfad überschrieben.
- **Projektfarbe über den NcColorPicker (#548)**: bessere Farbauswahl und lesbarerer Kontrast der Filter-Chips.

### Security
- webdav auf 5.10.0 angehoben (drei ausgelieferte Sicherheitshinweise geschlossen), axios auf 1.19.0.

### Changed (intern)
- Umstellung der CI-, Pre-Commit-Hook- und l10n-Prüfungen auf nc-app-tooling, Secret-Check im Pre-Commit, nachgezogene Review-Fixes aus älteren Release-Branches sowie diverse aktualisierte Entwicklungs-Abhängigkeiten. Keine Auswirkung auf die Funktion.

## [0.15.3] - 2026-08-02

### Added
- **Bereits verbrauchte Urlaubstage beim Eintritt erfassen (#522)**: Wer unterjährig in die App aufgenommen wird — nach einem Firmenwechsel oder bei der Umstellung auf WorkTime —, bekam bisher den vollen Jahresurlaub gutgeschrieben, auch wenn davon längst Tage genommen waren. Im Mitarbeiter-Formular lässt sich jetzt direkt unter dem Eintrittsdatum eintragen, wie viele Urlaubstage in diesem Jahr bereits verbraucht sind. Der Wert gilt ausschließlich für das Eintrittsjahr, halbe Tage sind möglich, und ab dem Folgejahr greift automatisch wieder der volle Jahresanspruch. Die Urlaubsübersicht weist den Abzug als eigene Zeile aus. Bestehende Mitarbeiter sind nicht betroffen.

### Fixed
- **Mitarbeiter konnte sein eigenes Arbeitszeitprofil nicht abrufen (#526)**: Die Schnittstelle `GET api/employees/{id}/schedules` verlangte Verwaltungsrechte und verweigerte deshalb auch den Zugriff auf die eigenen Daten. In der Weboberfläche fiel das nicht auf, da das Arbeitszeitprofil dort nur in der Mitarbeiterverwaltung angezeigt wird; angebundene Anwendungen konnten das eigene Profil jedoch gar nicht lesen. Lesend greift jetzt dieselbe Prüfung wie an vergleichbaren Stellen: eigene Daten, Unterstellte, Personalverwaltung und Administration. Änderungen am Profil bleiben der Verwaltung vorbehalten.
- **Meldungen bei Abwesenheiten erschienen auf Englisch (#528)**: Wurde ein Urlaubsantrag abgelehnt, weil das Kontingent nicht reicht, erschien die Meldung auch bei deutscher Oberfläche auf Englisch. Betroffen waren sechs Hinweise rund um das Beantragen von Abwesenheiten; sie sind jetzt übersetzt.

### Changed (intern)
- Jahresanspruch, Vorjahresübertrag und der neue Eintrittsjahr-Abzug werden an einer zentralen Stelle zusammengeführt. Urlaubsübersicht, Prüfung beim Beantragen, Betriebsferien und Jahresbericht rechnen dadurch nachweislich identisch.
- Aktualisierung dreier Entwicklungs-Abhängigkeiten. Keine Auswirkung auf die Funktion.

## [0.15.2] - 2026-07-24

### Fixed
- **Interner Serverfehler beim Öffnen der App nach einem Update**: Auf manchen aktualisierten Instanzen ließ sich die Zeiterfassung nicht mehr öffnen (interner Serverfehler), weil eine mit der Vertretungsfunktion (0.15.0) eingeführte Datenbankspalte fehlte, obwohl die zugehörige Datenbankänderung als angewendet vermerkt war. Eine neue, wiederholsichere Datenbankänderung trägt die fehlende Spalte samt Index nachträglich nach. Auf korrekt eingerichteten Instanzen ändert sich nichts.

## [0.15.1] - 2026-07-22

### Fixed
- **Urlaubsantrag trotz ausreichendem Guthaben abgelehnt (#500)**: Beim Beantragen von Urlaub wurde der Jahresübertrag aus dem Vorjahr nicht berücksichtigt. Die Urlaubsübersicht zählte ihn zum Guthaben dazu, die Prüfung beim Beantragen jedoch nicht — dadurch wurde ein Antrag abgelehnt, obwohl die Übersicht genügend freie Tage auswies. Beide rechnen jetzt gleich.
- **Falscher Urlaubsanspruch bei geändertem Arbeitszeitprofil (#501)**: Die Prüfung beim Beantragen von Urlaub und beim zentralen Eintragen von Betriebsferien legte immer den heute gültigen Urlaubsanspruch zugrunde. Für ein zurückliegendes Jahr mit anderem Arbeitszeitprofil, oder unmittelbar nach einem zukünftig gültigen Profilwechsel, wich das vom tatsächlichen Anspruch des jeweiligen Jahres ab — den die Urlaubsübersicht bereits korrekt anzeigte. Prüfung und Anzeige verwenden jetzt durchgehend den jahresgenauen Anspruch.

## [0.15.0] - 2026-07-19

### Added
- **Ruhende Mitarbeiter (#486)**: Mitarbeiter, die vorübergehend oder dauerhaft nicht mehr erfassen, lassen sich jetzt auf „Ruhend" setzen — für Elternzeit und Mutterschutz genauso wie für Langzeiterkrankung oder Ausscheiden. Ruhende Mitarbeiter können keine Zeiten und Abwesenheiten mehr erfassen, bleiben aber in der Mitarbeiterverwaltung sichtbar, und ihre bisherigen Daten lassen sich weiterhin einsehen und exportieren. Der Grund wird am Mitarbeiter hinterlegt und dem Betroffenen als Hinweis angezeigt. Beim Ruhendsetzen weist ein Dialog aus, wer davon betroffen ist: Vertretungszuordnungen auf diese Person werden automatisch gestrichen, Teammitglieder ohne Vorgesetzten werden namentlich genannt. Personalverwaltung und Administration können weiterhin Korrekturen an zurückliegenden Einträgen vornehmen.
- **Vertretung bei Abwesenheit (#343)**: Jeder legt in „Meine Einstellungen → Vertretung" selbst fest, wer ihn vertritt. Ist ein Vorgesetzter abwesend, darf seine Vertretung die Anträge seines Teams genehmigen. Die Vertretung ist automatisch auf die Dauer der erfassten Abwesenheit begrenzt — einmal setzen genügt, ein separates Datum ist nicht nötig.

### Changed
- **Überstunden-Bezeichnungen eindeutig (#430)**: Die Kachel „Überstunden" zeigte den Jahressaldo, das PDF hingegen den Monatswert — bei gleicher Beschriftung. Beide sind jetzt eindeutig benannt („Jahressaldo · Stand heute" beziehungsweise „Überstunden (Monat)"). An der Berechnung ändert sich nichts.

### Fixed
- **Halbtags-Abwesenheiten in Zukunftsmonaten (#443)**: Ein halber Urlaubstag in einem noch nicht begonnenen Monat wurde in der Vorausschau als ganzer Tag gewertet.
- **Freizeitausgleich-Hinweis bei abweichender Wochenstruktur (#443)**: Der Tageshinweis zum Freizeitausgleich rechnete fest mit fünf Arbeitstagen und stimmte damit für Teilzeitkräfte mit anderer Wochenstruktur nicht.

### Security
- **Deaktivierte Mitarbeiter konnten weiter erfassen (#486)**: Die Mitarbeiterverwaltung stellte in Aussicht, dass inaktive Mitarbeiter keine Zeiten mehr erfassen können. Tatsächlich wurden sie lediglich aus Auswahllisten ausgeblendet, während Erfassen, Ändern und Löschen unverändert möglich blieb. Der Schutz greift jetzt serverseitig.

### Hinweis zum Update
Mitarbeiter, die bisher auf „inaktiv" gesetzt waren, gelten nach dem Update als ruhend und können keine Zeiten mehr erfassen. Das entspricht dem, was die Oberfläche bereits zugesagt hatte. Wer weiterhin erfassen soll, wird über die Mitarbeiterverwaltung reaktiviert.

## [0.14.0] - 2026-07-12

### Changed
- **Monatsgenehmigung standardmäßig aus (#472)**: Der Genehmigungsworkflow für Monate ist bei neuen Installationen jetzt standardmäßig ausgeschaltet. Wer ihn nutzen möchte, aktiviert ihn bewusst unter „Einstellungen → Genehmigung". Bestehende Instanzen, die den Workflow bereits verwenden, behalten ihre Einstellung unverändert (eine Migration schreibt den bisherigen Zustand fest, damit nichts stillschweigend umschaltet).

### Fixed
- **Abgelehnter Urlaub verbrauchte weiterhin Urlaubstage (#443)**: Ein vom Vorgesetzten abgelehnter Urlaubsantrag wurde weiter als „verbraucht" gezählt und reduzierte dauerhaft das Urlaubskonto. Dadurch konnten spätere, eigentlich zulässige Anträge fälschlich mit „Nicht genügend Urlaubstage" blockiert werden. Abgelehnte Anträge geben die Tage jetzt wieder frei.
- **Abgelehnte Abwesenheit blockierte einen neuen Antrag (#443)**: Nach einer Ablehnung ließ sich für dieselben Tage kein korrigierter Antrag (oder eine Krankmeldung) mehr anlegen, weil die abgelehnte Abwesenheit noch als Überschneidung galt. Nur noch offene und genehmigte Abwesenheiten blockieren.
- **Halber Feiertag bei bezahlter Abwesenheit falsch verrechnet (#443)**: Lag ein genehmigter Urlaub auf einem halben Feiertag (Heiligabend/Silvester, sofern aktiviert), wurde für diesen Tag ein Minus von etwa vier Stunden im Überstundenkonto erzeugt. Der halbe verbleibende Arbeitstag wird jetzt korrekt durch den Urlaub gedeckt.
- **Doppelzählung bei Genehmigung mit vorhandenen Zeiteinträgen (#443)**: Wurde ein ganztägiger Abwesenheitsantrag genehmigt, obwohl am selben Tag bereits Zeiteinträge erfasst waren, entstanden Phantom-Überstunden. Die Genehmigung prüft diesen Konflikt jetzt und weist mit klarer Meldung darauf hin.
- **Team-Jahresübersicht zählte Feiertage und halbe Tage als Urlaub (#443)**: In der Jahresübersicht pro Monat wurden Feiertage innerhalb eines Urlaubs sowie halbe Urlaubstage als volle Urlaubstage gezählt, was der Jahresbilanz auf demselben Bildschirm widersprach. Die Monatswerte berücksichtigen jetzt Feiertage und den Halbtags-Anteil.
- **Pausenwarnung bei geteiltem Arbeitstag mit Lücke (#443)**: Ein durch eine Pausenlücke geteilter Tag mit mehr als neun Stunden reiner Arbeitszeit löste keine §4-Pausenwarnung aus, während derselbe Tag als ein Eintrag mit erfasster Pause korrekt gewarnt hätte. Die Prüfung bezieht sich jetzt einheitlich auf die reine Arbeitszeit.
- **Arbeitszeitprofile rückwirkend anlegbar (#453)**: Ein Arbeitszeitprofil ließ sich für kein Datum vor dem laufenden Monat anlegen. Das Nachtragen wechselnder Arbeitszeiten (etwa beim Umstieg auf die App) ist jetzt bis zum Eintrittsdatum möglich, ohne bereits genehmigte Zeiträume zu verändern.
- **Fehlende Feiertage werden bei der Berechnung erzeugt (#438)**: In Jahren oder Bundesländern, für die noch keine Feiertage generiert waren, wurde ein Feiertag als Arbeitstag gewertet. Fehlende Feiertage werden jetzt bei Bedarf automatisch ergänzt.
- **Betriebsferien überspringen bestehende Abwesenheiten tagegenau (#454)**: Überschnitt sich ein Betriebsferien-Zeitraum mit einer bereits vorhandenen persönlichen Abwesenheit, werden die betroffenen Tage jetzt sauber übersprungen statt doppelt gebucht.
- **Jahresübertrag-Tabelle ohne horizontalen Scrollbalken (#440)**: Die Tabelle unter „Jahresübertrag" passt sich jetzt der Breite an.
- **Bemerkung des Antragstellers in der Genehmiger-Ansicht (#461)**: Die zu einem Urlaubsantrag erfasste Bemerkung ist jetzt auch für den genehmigenden Vorgesetzten sichtbar.

### Changed (intern)
- Härtung des automatischen Code-Reviews in der CI und Aktualisierung einer Entwicklungs-Abhängigkeit. Keine Auswirkung auf die Funktion.

## [0.13.0] - 2026-07-10

### Added
- **Betriebsferien zentral eintragen (#15)**: Admin und HR können unter „Einstellungen → Betriebsferien" einen Schließungszeitraum für alle aktiven oder einzeln ausgewählte Mitarbeiter als genehmigten Urlaub buchen. Die Buchung ist pro Person arbeitszeit- und feiertagsbewusst (Teilzeit, 4-Tage-Woche und ohnehin freie Tage werden korrekt behandelt), zentral markierte Einträge sind vor Mitarbeiter-Bearbeitung geschützt, und bestehende Betriebsferien lassen sich als Ganzes wieder entfernen. Eine Suche filtert die Mitarbeiterauswahl.
- **Konfigurierbare Behandlung von zu wenig Resturlaub (#15)**: Reicht der Resturlaub eines Mitarbeiters nicht für die Betriebsferien, wählt der Admin pro Vorgang bewusst, wie der Überhang behandelt wird — die App trifft keine rechtliche Wertung: (1) nicht buchen und auflisten, (2) bezahlte Freistellung über den neuen Abwesenheitstyp „Betriebsschließung" (kein Urlaubs- oder Überstundenabzug), (3) Freizeitausgleich (baut Überstunden ab) oder (4) Urlaub ins Minus (Vorgriff auf das Folgejahr). Der Resturlaub wird dabei bis 0 aufgebraucht und nur der Rest nach der gewählten Option gebucht; die Aufteilung ist jahresgenau. Mitarbeiter mit bereits erfassten Zeiten im Zeitraum werden nicht gebucht, sondern aufgelistet.

### Changed
- **Härtung des automatischen Code-Reviews in der CI (#451)**: Rein intern, keine Auswirkung auf die Funktion.

## [0.12.4] - 2026-07-07

### Fixed
- **Maximale tägliche Arbeitszeit wird an der Arbeitszeit statt der Anwesenheit gemessen (#437)**: Die Warnung „Maximale tägliche Arbeitszeit überschritten" bezog sich auf die Anwesenheit (inklusive Pause) statt auf die tatsächliche Arbeitszeit. Ein Tag mit z. B. 9:55 Arbeitszeit (10:40 Anwesenheit, 45 Minuten Pause) löste dadurch fälschlich die Warnung aus. Die 10-Stunden-Grenze (§3 ArbZG) bezieht sich jetzt korrekt auf die Arbeitszeit ohne Pause, analog zur Pausenprüfung aus 0.12.2.
- **Urlaub über den Jahreswechsel wird korrekt behandelt (#439)**: Eine Abwesenheit, die über den Jahreswechsel läuft (z. B. Weihnachtsurlaub vom 29.12. bis 02.01.), fehlte in der persönlichen Abwesenheitsliste und wurde nicht vom Urlaubskonto abgezogen, war in der Team-Ansicht aber sichtbar. Solche Urlaube erscheinen jetzt wieder in der eigenen Liste, bleiben ein einziger Eintrag (bearbeit- und stornierbar) und werden tagegenau auf beide Jahre verteilt angerechnet.

### Changed
- **Release-fokussiertes Code-Review in der CI (#435)**: Rein intern, keine Auswirkung auf die Funktion.

## [0.12.3] - 2026-07-05

### Added
- **Nextcloud 34 („Hub 26 Spring") unterstützt (#402)**: Die App ist jetzt für Nextcloud 34 freigegeben und darauf installierbar. Zuvor blockierte die deklarierte Höchstversion (33) die Installation auf NC 34. Die Kompatibilität wurde geprüft (ausschließlich OCP-APIs, keine der in NC 34 entfernten Legacy-Zugriffe), es waren keine Code-Anpassungen nötig.
- **Überstunden-Auszahlung (#401)**: Manager und HR können angesammelte Überstunden in Geld vergüten. Der ausgezahlte Betrag (in Stunden) reduziert den Überstundensaldo — analog zum Freizeitausgleich. Erfassen und Löschen sind möglich (Korrektur = löschen + neu), jede Aktion wird protokolliert. Neuer Einstellungsbereich „Konten" (Jahresübertrag + Auszahlungen).

### Fixed
- **Auszahlung kann den Saldo nicht mehr überziehen (#426, #428)**: Eine Auszahlung wird jetzt server-seitig gegen den verfügbaren Überstundensaldo geprüft und abgelehnt, wenn sie ihn überschreiten würde. Die Prüfung ist gegen gleichzeitige Anfragen abgesichert (Transaktion mit Sperre auf die betroffene Mitarbeiter-Zeile).

### Changed
- **Test- und CI-Härtung (#405, #21)**: Container-freie PHPUnit-Baseline, Test-Matrix über mehrere PHP-/Nextcloud-Versionen (inkl. Frühwarnung gegen die NC-Entwicklungsversion) und ein Build-/Lint-Gate. Rein intern, keine Auswirkung auf die Funktion.

## [0.12.2] - 2026-06-27

### Fixed
- **Automatische Pausenberechnung nach §4 ArbZG (#403)**: Die gesetzliche Mindestpause wurde anhand der Anwesenheitszeit (Kommen bis Gehen) statt der tatsächlichen Arbeitszeit bestimmt. Bei knapp über 9 Stunden Anwesenheit wurden dadurch 45 statt der ausreichenden 30 Minuten vorgeschlagen und beim Speichern verlangt. Die Schwellen orientieren sich jetzt an der Arbeitszeit ohne Pause (§2 Abs. 1 ArbZG): bei einer Anwesenheit bis 9,5 Stunden genügen 30 Minuten. Gilt für den Pausenvorschlag im Eintragsformular und die Tagesprüfung über mehrere nahtlose Einträge.

### Added
- **Vollständigere tschechische Übersetzung (#259)**: 48 bisher unübersetzte Oberflächentexte wurden ins Tschechische übersetzt.

### Changed
- **Übersetzungs-Konsistenzprüfung (#259)**: Ein Wächter (Pre-Commit-Hook + CI) stellt sicher, dass die Übersetzungskataloge exakt zum Code passen, damit Texte nicht mehr unbemerkt auf den deutschen Quelltext zurückfallen.

## [0.12.1] - 2026-06-26

### Added
- **Aktives Archivieren beim Genehmigen (#323)**: Beim Genehmigen eines Monats lässt sich die PDF jetzt sofort ins Archiv schreiben, mit unmittelbarer Rückmeldung, ob sie neu erstellt, aktualisiert oder ersetzt wurde.

### Fixed
- **Genehmigungen für Vorgesetzte wieder zugänglich (#357)**: Nach dem 0.12.0-Redesign sahen Vorgesetzte (ohne Admin-/HR-Rolle) die Tabs „Genehmigungen" und „Auswertung", konnten sie aber nicht öffnen — ein Klick warf sie zurück auf die Zeiterfassung. Die Zugriffsregeln sind wieder konsistent: Vorgesetzte öffnen jetzt die Genehmigungen, die org-weite Auswertung bleibt Admin/HR vorbehalten, und der Team-Tab ist für alle Mitarbeitenden nutzbar.
- **HR-Manager erreichen die Mitarbeiterverwaltung (#394)**: HR-Managern fehlte der Zugang zu Einstellungen → Mitarbeiter, Projekte und Jahresübertrag, obwohl sie die Berechtigung dafür haben. Der Einstellungs-Bereich ist jetzt auch für HR erreichbar; reine Admin-Bereiche bleiben verborgen.
- **Korrektur genehmigter Monate wieder auffindbar (#387)**: Die Schaltfläche zum erneuten Öffnen eines bereits genehmigten Monats war im 0.12.0-Redesign verloren gegangen und ist wieder da.
- **PDF-Download in der Genehmigung (#394)**: Der direkte „Monatsbericht als PDF"-Button pro Mitarbeiter ist im Monats-Dialog der Genehmigungsansicht wieder verfügbar.
- **Wochenstunden im PDF-Arbeitszeitnachweis (#356)**: Bei mehreren Arbeitszeitprofilen zeigte der PDF-Kopf die falschen Wochenstunden. Es wird jetzt das im jeweiligen Monat gültige Profil verwendet.
- **Genehmigende ohne eigenes Profil (#394)**: Approver bzw. HR ohne eigenen Mitarbeiter-Eintrag landeten beim Start auf einer leeren Zeiterfassung; sie werden jetzt auf eine passende Ansicht geleitet.
- **Englische und tschechische Übersetzungen (#396)**: Mehrere Oberflächentexte erschienen in der englischen und tschechischen Ansicht auf Deutsch, weil Katalogeinträge nicht exakt zum Code passten. Abweichende und fehlende Übersetzungen wurden korrigiert (30 Einträge ergänzt).

## [0.12.0] - 2026-06-25

### Added
- **Monats-Details vor dem Genehmigen (#369)**: In den Genehmigungen öffnet ein Klick auf eine Monatszeile jetzt einen Dialog mit allen Zeiteinträgen des Monats (Datum, Zeiten, Pause, Stunden, Projekt, Beschreibung). So lässt sich ein Monat vor der Freigabe prüfen, ohne die Ansicht zu wechseln; Genehmigen und Zurückweisen sind direkt aus dem Dialog möglich.
- **Monats-Zurückweisung mit Begründung (#368)**: Ein eingereichter Monat kann jetzt mit Angabe eines Grundes zurückgewiesen werden. Die Einträge gehen zur Korrektur an die Mitarbeitenden zurück und können nach Anpassung erneut eingereicht werden.
- **Sichtbarer PDF-Archiv-Status (#323)**: Unter Einstellungen → PDF-Archiv zeigt ein neuer Status-Bereich die zuletzt erfolgreich archivierten Monate sowie ausstehende und fehlgeschlagene Archivierungen. Fehlgeschlagene lassen sich per Klick erneut anstoßen, und schlägt eine automatische Archivierung endgültig fehl, erhält der Archiv-Admin eine Nextcloud-Benachrichtigung statt eines stillen Fehlers.
- **Rekursive Team-Sicht für Vorgesetzte (#347)**: Ein Vorgesetzter sieht jetzt nicht nur die direkt zugeordneten Mitarbeitenden, sondern den gesamten Team-Unterbaum.

### Fixed
- **Veraltete Archiv-PDF nach erneuter Genehmigung (#323)**: Wurde ein genehmigter Monat zurückgenommen, korrigiert und erneut genehmigt, blieb die alte PDF im Archiv liegen. Beim Zurücknehmen wird die archivierte PDF jetzt entfernt und bei der erneuten Genehmigung frisch erzeugt. Damit entspricht das Archiv immer dem aktuell genehmigten Monatsstand.
- **Überstunden-Kontostand in der Monatsansicht (#358)**: Die Kennzahl zeigt jetzt den kumulierten Kontostand statt nur des aktuellen Monatswerts.
- **Abwesenheiten**: Überschneidungen zwischen einer Abwesenheit und erfassten Zeiteinträgen werden jetzt verhindert (#360); beim Anlegen folgt das Enddatum automatisch dem Startdatum (#364); die Inline-Bearbeitung und einige Darstellungsdetails wurden korrigiert (#361, #367).
- **Audit-Log (#362)**: Ein Klick auf einen Eintrag öffnet eine Detailsicht mit den vollständigen alten und neuen Werten; lange Änderungstexte brechen jetzt um statt horizontal zu scrollen.

### Changed
- **Einheitliches Design über alle Ansichten (#369)**: Zeiterfassung, Abwesenheiten, Team, Genehmigungen, Auswertung und Audit-Log folgen jetzt einem gemeinsamen Aufbau (einheitlicher Kopfbereich, Umschalter, Breite, Tabellen im Karten-Look). Das Tabellen-Layout der Auswertung wurde überarbeitet (Spaltenbreiten, Wochenstunden), und die Einstellungs-Ansichten wurden angeglichen.
- **Vollständige tschechische Übersetzung (#354, #355)**: Fehlende tschechische und englische Texte (u. a. in Genehmigungen, Team und Auswertung) wurden ergänzt.

## [0.11.2] - 2026-06-19

### Added
- **Arbeitszeitnachweis über frei wählbaren Zeitraum (#102)**: Neben dem monatlichen Arbeitszeitnachweis lässt sich jetzt ein PDF über einen frei wählbaren Zeitraum erzeugen (z. B. vom 20. bis zum 20.). In der Zeiterfassung öffnet die Aktion „PDF über Zeitraum …" einen Dialog mit Start- und Enddatum; der Nachweis wird über genau diese Spanne gerechnet (Arbeitstage, Abwesenheiten, Soll/Ist), lückenlos auch über Monatsgrenzen hinweg. Die monatliche Übersicht, Genehmigung und Monatssperre bleiben unverändert.

### Fixed
- **Pflichtfelder „Projekt erforderlich" / „Beschreibung erforderlich" hatten keine Wirkung (#329)**: Trotz aktivierter Schalter unter Arbeitszeit-Regeln ließen sich Zeiteinträge ohne Projekt bzw. ohne Beschreibung speichern. Beide Regeln werden jetzt im Frontend (Pflichtmarkierung, Hinweis, gesperrtes Speichern) und im Backend (maßgebliche Validierung) durchgesetzt. Damit niemand ausgesperrt wird, greift die Projektpflicht nur für Mitarbeitende, die tatsächlich mindestens ein auswählbares Projekt haben.

## [0.11.1] - 2026-06-18

### Fixed
- **Genehmigung schlug fehl, wenn der Genehmiger kein eigenes Mitarbeiter-Profil hat (#324)**: Als Admin/HR ließ sich ein beantragter Urlaub nicht genehmigen (Meldung „Fehler beim Genehmigen"), während „Ablehnen" funktionierte. Ursache war, dass das Genehmigen fälschlich voraussetzte, dass der genehmigende Account selbst als Mitarbeiter angelegt ist. Genehmigen funktioniert jetzt auch ohne eigenes Mitarbeiter-Profil.
- **Abwesenheits- und Arbeitstage blieben bei „0" trotz erfasster Abwesenheit (#325)**: Wurde ein Mitarbeiter mit 0 Wochenstunden angelegt, entstand ein Arbeitszeitprofil ohne Arbeitstage, wodurch im Monatsbericht und im Arbeitszeitnachweis-PDF alle Tage (auch genehmigte Krankheits- oder Urlaubstage) mit 0 gezählt wurden. Das Anlegen mit 0 Wochenstunden wird jetzt verhindert; zusätzlich weisen Monatsansicht und PDF auf ein fehlendes Arbeitszeitprofil hin, falls ein Monat 0 Arbeitstage ergibt.
- **Speichern/Abbrechen in der Inline-Bearbeitung von Abwesenheiten (#314)**: Die Buttons standen übereinander statt nebeneinander.

### Added
- **Lückenlose Tagesübersicht im Arbeitszeitnachweis-PDF (#318)**: Der Monatsbericht listet jetzt jeden Kalendertag als eigene Zeile. Abwesenheiten (z. B. Krankheit, Urlaub) erscheinen direkt in der jeweiligen Tageszeile statt nur in einer separaten Übersicht; Wochenenden werden dezent grau dargestellt.

### Changed
- Projekt-Auswertung lädt die Projekt- und Mitarbeiterlisten beim PDF-Export nur noch einmal statt doppelt (#311).

## [0.11.0] - 2026-06-16

### Added
- **Projekt-Auswertung für Admin/HR (#57)**: Eine neue Auswertungsansicht summiert die erfassten Arbeitszeiten je Projekt und Mitarbeiter:in über einen wählbaren Zeitraum. Projekte und Mitarbeitende werden über kompakte Chips (Projektfarbe + Kunde bzw. Initialen) aus- und abgewählt, mit Suche und Top-N-Skalierung für größere Teams. Es gibt eine aggregierte Sicht (Summen) und eine Einzelbuchungssicht, beide sortierbar und im App-Stil als Karten dargestellt. Kennzahlen-Karten (Gesamtzeit, Projekte, Mitarbeitende) fassen den gewählten Zeitraum zusammen. Die Auswertung ist auf Admin/HR beschränkt.
- **CSV- und PDF-Export der Projekt-Auswertung (#57)**: Beide Ansichten lassen sich als CSV oder PDF exportieren. Der Export folgt der Auswahl und der aktiven Registerkarte (aggregiert oder Einzelbuchungen) und dokumentiert im Kopf, welche Projekte und Mitarbeitenden ausgewertet wurden.
- **Projekt-Zuordnung pro Mitarbeiter:in (#58)**: Projekte können gezielt einzelnen Mitarbeitenden zur Buchung freigegeben werden – oder per Schalter „für alle freigeben" allen. So sehen Mitarbeitende in der Zeiterfassung nur die für sie relevanten Projekte.
- **Optionales Kundenfeld an Projekten (#292)**: Projekte können einem Kunden zugeordnet werden. Der Kunde erscheint in der Projekt-Auswertung und als eigene **Projekt-Spalte im monatlichen Arbeitszeitnachweis (PDF)**.

### Fixed
- **Datum im eingebetteten Bearbeiten-Modus nicht änderbar (#302)**: Beim Bearbeiten eines Zeiteintrags direkt in der Tag-/Tabellenansicht ließ sich das Datum nicht mehr anpassen. Das Datumsfeld ist im eingebetteten Bearbeiten-Modus jetzt editierbar.

## [0.10.1] - 2026-06-15

### Fixed
- **Monatssperre griff beim Löschen nicht (#296)**: Das Sperren abgeschlossener Monate (HR-Korrekturworkflow, #148) war beim Anlegen und Ändern aktiv, beim **Löschen** von Zeiteinträgen und Abwesenheiten jedoch nicht – ein abgeschlossener Eintrag konnte ohne Pflichtbegründung und ohne erneutes Öffnen des Monats entfernt werden. Das Löschen prüft jetzt denselben Sperr-Mechanismus: Mitarbeiter werden in abgeschlossenen Monaten blockiert, Admin/HR im Korrektur-Modus müssen eine Begründung (min. 10 Zeichen) angeben, die ins Audit-Log geschrieben wird, und der betroffene Monat wird automatisch zur erneuten Genehmigung geöffnet. Zusätzlich wurde ein Bounds-Guard für die Monatsnamen-Auflösung in den Benachrichtigungen ergänzt.

### Added
- **HR-Korrekturworkflow für abgeschlossene Monate (#148)**: Mitarbeiter sind in abgeschlossenen Monaten (vollständig genehmigt oder vergangenes Kalenderjahr) für Änderungen an Zeiteinträgen und Abwesenheiten gesperrt – mit klarer Meldung „Dieser Zeitraum ist abgeschlossen. Bitte wende dich an HR.". Admin/HR wechseln über einen neuen **„Korrigieren"-Einstieg** in der Mitarbeiterliste in einen **Korrektur-Modus**: Sie arbeiten im Kontext des Mitarbeiters (Kontext-Banner über allen Ansichten) und dürfen auch abgeschlossene Monate ändern. Jede Korrektur in einem abgeschlossenen Monat erfordert eine **Pflichtbegründung (min. 10 Zeichen)**, die im **Audit-Log** gespeichert wird. Der betroffene Monat wird automatisch **zur erneuten Genehmigung geöffnet**, und der Mitarbeiter wird per **Benachrichtigung inklusive Begründung** informiert.

### Changed
- App-Store-Screenshot des HR-Korrektur-Modus ergänzt (#293).
- Verwaisten l10n-String aus der Quota-Umstellung entfernt (#287).

## [0.9.4] - 2026-06-14

### Fixed
- **Abweichende Urlaubstage in Team- und Mitarbeiteransicht (#281)**: Der Jahres-Urlaubsanspruch wurde anteilig über alle Arbeitszeitprofile eines Jahres gemittelt. Zusammen mit dem automatisch angelegten Initial-Profil (Default 30 Tage) und einem später mit Startdatum mitten im Jahr gesetzten Profil entstand ein geblendeter Wert (z. B. 30 + 14 → ~21; „bei 30 Tagen geht's", weil 30 dem Default entspricht). Der Anspruch wird jetzt aus dem am Stichtag gültigen Profil genommen (kein Blending), sodass Profil-Editor, Mitarbeiter- und Team-Ansicht denselben Wert zeigen. Bestehende Daten korrigieren sich nach dem Update automatisch. Pro-rata bleibt für die Soll-Stunden erhalten, wo es korrekt ist.
- **Teilzeit konnte keine ganzen Wochen Urlaub beantragen (#282)**: Die Frontend-Vorab-Prüfung zählte naiv Kalender-Werktage (Mo–Fr) und blockierte das Speichern, sobald diese Zahl den Resturlaub überstieg — bei Teilzeitkräften fälschlich (z. B. 3 Wochen = 15 statt der real abgezogenen 6 Tage). Die unzuverlässige Schätzung blockiert nicht mehr; das Backend prüft autoritativ schedule- und feiertagsgenau und zieht nur die tatsächlichen Arbeitstage ab. Die Quota-Warnung wurde zu einem weichen, korrekt formulierten Hinweis.

## [0.9.3] - 2026-06-12

### Changed
- **0.9er-Design der Abwesenheiten- und Übersichtsseiten (#251, #252)**: Umfassende UI-Überarbeitung aus dem Design-Feedback. Quick Wins (#263): „Ist/Soll"-Label, gekürzte Hilfetexte, PDF-Icon, klarere Überschriften „Urlaub"/„Überstunden", ausgeblendete Null-Überträge. Schrift/Kontrast kräftiger (#266), markierte Zeile mit Akzent verbunden (#267), Wochentrennung + kompakte Nicht-Arbeitstage (#268), Abwesenheiten mit KPI-Hierarchie, Jahr-Picker und Hover-Aktionen (#269), Abwesenheitskonto als Themen-Boxen + Listen-Karte (#270).
- **Überstunden-Berechnung & Formate (#251, #252)**: Der laufende Tag zählt erst zum Soll, sobald Zeit erfasst oder eine Abwesenheit eingetragen ist (kein „Morgen-Minus" mehr). Dauer wird am Bildschirm als HH:MM angezeigt (PDF bleibt dezimal), Jahresurlaub als „Rest / Anspruch", Freizeitausgleich als „Tage (≈h)".

### Fixed
- **Manuell erfasste Feiertage um einen Tag verschoben (#273)**: Beim Speichern wurde das Datum aus dem Datepicker mit `toISOString()` (UTC) umgewandelt; in Zeitzonen östlich von UTC (z. B. CH/DE) wurde aus der lokalen Mitternacht der Vortag, sodass der Feiertag −1 Tag gespeichert wurde. Das Feiertags-Formular nutzt jetzt das zeitzonensichere `formatDateISO`. Dieselbe Umstellung wurde am Default-`Gültig-ab` im Arbeitszeitprofil-Editor vorgenommen.
- **Lange Bemerkungen brechen in Abwesenheits- und Genehmigungstabellen um (#275)**: Bemerkungen ohne natürliche Trennzeichen dehnten die Tabellen über ihren Container hinaus (ererbtes `white-space: nowrap`). Anzeigenotiz-Zellen in `AbsenceRow` und `ApprovalOverviewView` bekommen jetzt einen umbrechenden Wrapper (`max-width 22rem`, `white-space: normal`, `overflow-wrap: anywhere`). Die Beschreibungsspalte in der Detail-Tabelle wechselt konsistent von Ellipsis-Abschneiden auf Zeilenumbruch.

### Internationalisierung
- Fehlende de/en-Übersetzungen für die überarbeiteten Views nachgezogen (#271) und die Locale-Ermittlung auf das zentrale `getLocale()` vereinheitlicht (#272).
- Hilfetext am Feld „Urlaubstage" von „Restanspruch" auf „Resturlaub" vereinheitlicht (#276).

### Intern
- CI: `fetch-depth: 0` für die Claude-Review-Workflows, damit der Diff eine Merge-Basis hat (#264).

## [0.9.2] - 2026-06-07

### Added
- **Tschechische Übersetzung (#258)**: Community-Beitrag von @mysticNicoCZ, deckt rund 94 % der Oberflächentexte ab. Der Plural-Header wurde auf das korrekte tschechische Schema (`nplurals=3`) gesetzt (#260).

### Fixed
- **Mitarbeiterübersicht zeigt das heute gültige Arbeitszeitprofil (#202)**: Wochenstunden und Urlaubstage in der Übersicht stammten aus einem zwischengespeicherten Wert, der an das Profil mit dem neuesten Gültig-ab-Datum gekoppelt war. Ein zukünftig datiertes Profil überschrieb damit die Anzeige, sodass die Übersicht (z. B. 40 Std.) vom tatsächlich gültigen Profil (z. B. 31,5 Std.) abweichen konnte. Das Arbeitszeitprofil ist jetzt die alleinige Quelle: Übersicht, Team-Ansicht und Bearbeiten-Dialog leiten die Werte live aus dem heute gültigen Profil ab. Im Bearbeiten-Dialog werden Wochenstunden und Urlaubstage wieder angezeigt (schreibgeschützt, mit Verweis aufs Arbeitszeitprofil).
- **PDF-Export: lange Bemerkungen brechen sauber um (#203)**: In den Tabellen für Zeiteinträge und Abwesenheiten wurden lange Bemerkungen abgeschnitten und sprengten das Layout. Die Zellen nutzen jetzt dynamische Zeilenhöhen, das Tabellenraster bleibt konsistent.

### Changed
- **Aktive-Profil-Auflösung als Batch-Query (#202)**: Mitarbeiterlisten lösen das gültige Profil in einer einzigen Abfrage auf (kein N+1 mehr). `EmployeeService::update()` nimmt Wochenstunden und Urlaubstage nicht mehr entgegen — diese Werte gehören ausschließlich zum Arbeitszeitprofil.

## [0.9.1] - 2026-06-01

### Security
- **Supervisor sieht nur sein eigenes Team in der Abwesenheitsübersicht (#244)**: Vorher behandelte `AbsenceController::overview()` jeden Supervisor pauschal als privilegiert, sodass `isEmployeeVisibleInOverview()` automatisch alle Mitarbeiter freigab. Supervisoren sahen damit Abwesenheiten ALLER Mitarbeiter, nicht nur ihres Teams — DSGVO-relevant, weil Abwesenheits-Typen Krankheits-Info durchscheinen lassen können. Jetzt: Admin/HR sehen weiterhin alle Mitarbeiter unmaskiert; Supervisoren sehen nur Mitarbeiter, deren `supervisor_id` mit ihrer eigenen Employee-ID übereinstimmt, mit Klartext-Typen nur für die eigenen Team-Mitglieder. Fremde Sichten greifen wie bisher auf die per-Employee-Sichtbarkeitsregel zurück.

### Fixed
- **TypeError bei ungültigem Zeitformat in Zeiteinträgen (#245)**: `DateTime::createFromFormat()` liefert bei ungültigem Format `false` — das wurde ungesichert an `validate(?DateTime)` durchgereicht und ergab unter `declare(strict_types=1)` einen `TypeError` statt einer sauberen `ValidationException`. `?: null`-Guard + Skip-Branch für `checkOverlap()` behoben.
- **TypeError bei unvollständigen Abwesenheits-Daten in der Tageliste (#245)**: Wenn die API eine Abwesenheit ohne `startDate`/`endDate` liefert, crashte die Tageliste mit `TypeError` auf `absence.startDate.split('-')`. Null-Guard ergänzt.

### Changed
- **package.json mit info.xml synchronisiert (#246)**: `package.json` und `package-lock.json` standen nach dem 0.9.0-Release auf 0.8.1. Jetzt konsistent mit `info.xml`, damit Tools und der `/release`-Skill korrekte Vorgängerversion sehen.
- **SPDX-Lizenz-Header in allen PHP-Dateien (#248)**: Allen 67 PHP-Dateien in `lib/` wurde der NC-Standard-Header (`SPDX-FileCopyrightText` + `SPDX-License-Identifier: AGPL-3.0-or-later`) hinzugefügt. App-Lizenz bleibt AGPL-3.0-or-later wie in `info.xml`; das schließt die Convention-Lücke für Auditoren und Forks.
- **Integrity-sauberes Upgrade**: Der `CleanupExtraFiles`-Repair-Step räumt jetzt auch veraltete `worktime-<hash>.js`-Bundle-Dateien aus früheren Releases weg. NC kopiert beim App-Update zwar neue Dateien rein, löscht aber keine alten — bei jedem Upgrade blieben sonst stale `.js` / `.js.map` / `.js.LICENSE.txt` aus der Vorversion liegen, die der Integrity-Check als `EXTRA_FILE` flagged hat. Beim ersten Lauf werden alle `worktime-*`-Bundles entfernt, die nicht in der aktuellen `signature.json` stehen.

## [0.9.0] - 2026-06-01

### Added
- **Sidebar-Navigation in System-Einstellungen (#237)**: Statt langer Scrollseite mit Inhaltsübersicht-TOC zeigt die Settings-View jetzt links eine Sidebar mit gruppierten Sektionen (Team · Firma · Abläufe · Kalender) und rechts nur die ausgewählte Sektion. Aktive Sektion persistiert im URL-Hash (`?sec=…`) für Bookmarks und Browser-Back. Mobile: Sidebar fällt unter den Content. Pattern entspricht NCs eigener Server-Settings-UI.
- **Jahresansicht in Zeiterfassung (#235)**: Der Ansichts-Toggle in der Zeiterfassung erhält einen dritten Modus „Jahr" neben „Liste" und „Kalender". Zeigt eine Monatstabelle mit Soll/Ist/Überstunden, hebt den aktuellen Monat mit „Jetzt"-Pille hervor und springt per Klick auf einen vergangenen Monat zurück in die Liste-Ansicht. KPI-Leiste oben aggregiert auf Jahres-Soll/Ist/Überstunden und Urlaub.
- **Sticky Inhaltsübersicht (Anker-Chips) in System-Einstellungen (#222)**: Horizontale TOC-Leiste am Seitenkopf (in 0.9.0 durch die Sidebar-Navigation ersetzt).

### Changed
- **DayList und MonthCalendar in einheitlicher Card-Optik (#233)**: Tagesliste und Monatskalender erhalten denselben Card-Rahmen (`--color-border-dark`, `--border-radius-large`) wie KPI-Leiste und Detail-Panel. Der Tagesheader sitzt jetzt innerhalb der Card statt freistehend darüber.
- **„Heute"-Pille in DayList (#233)**: Der aktuelle Tag wird durch eine kleine blaue „Heute"-Pille markiert, statt durch einen fehlplatzierten Bullet.
- **Stabiler MonthPicker in Zeiterfassung (#235)**: Der Monatswähler bleibt beim Durchsteppen durch Monate an fester Position, auch wenn sich der Status-Badge (Entwurf/Eingereicht/Genehmigt) und der „Monat einreichen"-Button ein- und ausblenden. Liegt nun direkt neben dem Ansichts-Toggle.
- **PDF-Download in NcActions-Overflow-Menü (#235)**: Der PDF-Download-Button wird ins Drei-Punkte-Menü rechts oben verschoben, um die Toolbar zu entlasten.
- **NcSelect in Persönlichen Einstellungen (#227)**: Die Sichtbarkeit-Dropdowns in „Meine Einstellungen" nutzen NcSelect statt nativer Browser-Selects, einheitlich mit dem Rest der App.
- **Stärkere Eingabe-Borders in System-Einstellungen (#237)**: Text- und Zahlen-Inputs erhalten einen kräftigeren Border (`--color-border-dark` statt blasser NC-Default), um Lesbarkeit zu verbessern.
- **Firmendaten + Standardwerte zusammengeführt (#237)**: Die separate Standardwerte-Sektion mit nur zwei Feldern entfällt; Wochenstunden und Urlaubstage wandern als „Standard-Wochenstunden" und „Standard-Urlaubstage" in die Firmendaten-Sektion.
- **Naming-Konsistenz Sidebar/Headline (#237)**: Section-Überschriften wurden auf die Sidebar-Labels gekürzt („Mitarbeiterverwaltung" → „Mitarbeiter", „Genehmigungs-Workflow" → „Genehmigung", „PDF-Archivierung" → „PDF-Archiv").
- **App-Store-Screenshots auf neuen UI-Stand (#241)**: Alle Screenshots in `appinfo/info.xml` und im `screenshots/`-Ordner aktualisiert. Neuer Jahr-Tab-Screenshot ergänzt, veraltete Übersichts-/Monatsbericht-Screenshots entfernt.

### Fixed
- **YearPicker mit min/max-Bounds**: Die Jahresansicht-Pfeile werden an den Jahresgrenzen (frühestes Eintrittsjahr, aktuelles Jahr + 1) deaktiviert.

## [0.8.1] - 2026-05-27

### Fixed
- **Freizeitausgleich senkt jetzt die Überstunden (#186)**: Ein Freizeitausgleich-Tag wurde als Arbeitszeit gutgeschrieben, während das Soll voll bestehen blieb. Beide Effekte hoben sich auf, der Überstunden-Saldo blieb unverändert. Jetzt bleibt der FZA-Tag im Soll und wird nicht ins Ist gerechnet, dadurch sinkt der Saldo um genau die Tagessollzeit. Korrigiert in beiden Berechnungspfaden (Monatsbericht und archivierte PDFs). Die Aufschlüsselung der Monatsübersicht weist den Freizeitausgleich zusätzlich als eigene Zeile aus.

## [0.8.0] - 2026-05-26

### Added
- **Benachrichtigung bei Rücknahme der Genehmigung (#187)**: Wird die Genehmigung eines Monats zurückgenommen, erhält der betroffene Mitarbeiter eine Nextcloud-Benachrichtigung („Die Genehmigung deiner Zeiteinträge für … wurde zurückgenommen. Bitte erneut einreichen.").
- **Eigener Abschnitt „Genehmigungs-Workflow" mit Konsequenzen-Bestätigung (#188)**: Der Schalter „Genehmigung erforderlich" ist aus den Arbeitszeit-Regeln in einen eigenen Abschnitt mit Beschreibung gezogen. Beim Umschalten erscheint ein Bestätigungsdialog, der die firmenweiten Folgen erklärt; bei Abbruch bleibt der alte Zustand erhalten.
- **Bestätigung für folgenreiche Einstellungen (#189)**: Das Entfernen eines HR-Managers fragt jetzt mit Konsequenz-Hinweis nach (Rechteverlust), und das automatische Generieren der Feiertage zeigt vorab einen Hinweisdialog (alle Bundesländer werden neu erzeugt, manuelle Feiertage bleiben erhalten).

### Fixed
- **Resturlaub-Übertrag im Mitarbeiter-Dashboard (#176)**: Der Resturlaub-Übertrag aus dem Vorjahr wird jetzt im Dashboard-Urlaubskonto als eigene Position „Übertrag Vorjahr" ausgewiesen und in „Verbleibend" eingerechnet (analog zum Überstunden-Übertrag und konsistent zum Bericht).
- **Backend-Texte übersetzbar (#192)**: Benachrichtigungs-Subjects und serverseitige Validierungs-Fehlermeldungen laufen jetzt über die Übersetzungsschicht (IL10N) und erscheinen in der Sprache des jeweiligen Nutzers statt fest auf Deutsch.

## [0.7.3] - 2026-05-22

### Added
- **Genehmigungs-Workflow optional schaltbar (#177)**: Der Schalter `approval_required` ist jetzt wirksam. Bei deaktivierter Genehmigung werden Einreichen-Button, Status-Spalte/-Badges und der Zeiteinträge-Abschnitt der Genehmigungsübersicht ausgeblendet. Stundenzählung bleibt statusunabhängig. Default = bisheriges Verhalten.
- **Genehmigten Monat wieder öffnen (#178, #179)**: Admin, HR-Manager und Vorgesetzte (`canApprove`) können einen genehmigten Monat zur Korrektur zurück auf Entwurf setzen. Begründung ist Pflicht, jede Rücknahme wird im Audit-Log (`reopen`) protokolliert.

### Fixed
- **Urlaubs-Genehmigung bleibt erreichbar wenn Workflow aus (#184)**: Bei deaktiviertem Genehmigungs-Workflow blieb auch die Urlaubs-/Abwesenheits-Genehmigung verborgen. Navigation und Route bleiben jetzt immer erreichbar, nur der Zeiteinträge-Abschnitt wird ausgeblendet.
- **Hilfetexte zu Genehmigung und PDF-Archivierung korrigiert (#183)**: Der Tooltip am Genehmigungs-Schalter behauptete fälschlich, ohne Genehmigung flössen Stunden nicht in die Überstunden ein. Text korrigiert, PDF-Archivierungs-Hilfe ergänzt (alle 4 l10n-Dateien).

## [0.7.2] - 2026-05-19

### Fixed
- **Nicht-existierende CSS-Datei (#170)**: `Util::addStyle` für `css/main.css` aus dem PageController entfernt — die Datei existierte nicht (CSS wird von webpack ins JS-Bundle gebündelt). Im Browser-Konsolen-Log keine MIME-Type-Fehlermeldung mehr.

### Changed
- **App Store Screenshots aktualisiert**: Alle 6 Screenshots durch frische Captures mit sauberen Demo-Daten ersetzt. Zusätzlich neues Audit-Log-Screenshot.
- **App-Beschreibung erweitert**: info.xml beschreibt jetzt die Features aus v0.6.x und v0.7.x (Audit-Log, Jahresübertrag, kontextuelle Hilfe, HR-Manager-Rolle, Mehrsprachigkeit).

## [0.7.1] - 2026-05-17

### Fixed
- **Audit-Log Kontrast (#162)**: Schrift in der Änderungsspalte war kaum lesbar (blasse NC CSS-Variablen). Alle Farben durch explizite Hex-Werte ersetzt (`#b91c1c`, `#15803d`, `#555`).
- **Audit-Log Diff-Anzeige (#163)**: Änderungsspalte zeigte bei `update`-Aktionen den kompletten Objekt-Dump. Jetzt werden nur tatsächlich geänderte Felder als `Feld: alt → neu` angezeigt. Interne Felder (id, employeeId, createdAt, updatedAt) werden ausgeblendet.
- **Monatsübergreifende Abwesenheiten in Genehmigungsansicht (#164)**: Eine Abwesenheit die z.B. vom 27.04–08.05 läuft, zeigte im April-View den gesamten Zeitraum. Jetzt wird der Zeitraum auf den angezeigten Monat geclipt (April: 27.04–30.04, Mai: 01.05–08.05).

## [0.7.0] - 2026-05-17

### Added
- **Audit-Log View (#91)**: Neue Ansicht für Admin und HR-Manager mit vollständigem Änderungsprotokoll. Filterbar nach Monat und Mitarbeiter. Farbige Action-Badges (erstellt, aktualisiert, gelöscht) mit Old→New-Diff-Anzeige.
- **Jahresübertrag für Überstunden und Urlaubstage (#100)**: Offene Überstunden und nicht genommene Urlaubstage aus dem Vorjahr werden automatisch ins neue Jahr übertragen. Konfigurierbar in Admin-Einstellungen. Dashboard und Jahresübersicht zeigen Übertragswerte an.
- **Jahresübertrag UX-Überarbeitung (#144)**: Übertragsstatus in Übersicht, manuelle Korrekturmöglichkeit, verbesserter Workflow für HR-Manager.

### Fixed
- **Genehmigungsansicht zeigt jetzt auch Abwesenheiten (#158)**: In der aufgeklappten Detailzeile werden Urlaub, Krankheit etc. neben Zeiteinträgen angezeigt, sortiert nach Datum mit farbigem Typ-Badge.
- **Urlaubsquoten-Validierung (#147)**: Urlaubsantrag wird beim Erstellen und Bearbeiten gegen das verfügbare Kontingent geprüft. Überschreitung zeigt Warnung im Formular.
- **Eintrittsdatum wird bei Sollberechnung berücksichtigt (#145)**: Monate vor dem Eintrittsdatum liefern 0-Stats statt falscher Minusstunden.
- **FZA-Stunden reduzieren Soll nicht mehr (#149)**: Freizeitausgleich wurde fälschlicherweise vom Monatssoll abgezogen.
- **Pausenvalidierung als Toast (#151)**: Blockierende UI-Sperre bei Pausenverstoß durch informativen Toast-Hinweis ersetzt.
- **Warnhinweise mit lesbarem Kontrast (#146)**: Warntexte nutzen jetzt `--color-main-text` statt kaum lesbarer NC-Standardfarbe.

### Changed
- **Batch-Loading für Team-Abfragen**: Team- und Jahresübersicht laden Daten jetzt in einem Batch-Request mit DB-Indizes statt N+1 Queries.

## [0.6.4] - 2026-05-04

### Fixed
- **v0.6.3 war nicht installierbar**: Tarball enthielt `__MACOSX/`-Ordner (macOS-Metadaten). NC verweigert Installation bei mehr als einem Top-Level-Ordner. v0.6.3 wurde aus dem App Store entfernt. Dieses Release ist inhaltlich identisch mit v0.6.3, aber mit korrektem Tarball.

## [0.6.3] - 2026-05-04 [ZURÜCKGEZOGEN]

### Fixed
- **Release v0.6.2 war nicht installierbar**: Kompilierte JS-Dateien enthielten Git-Merge-Conflict-Marker aus dem manuellen Release-Prozess. v0.6.2 wurde aus dem App Store entfernt. Dieses Release ersetzt es mit sauber gebauten Dateien.

### Changed
- **InfoIcon Wrapper-Komponente (#127)**: Shared `InfoIcon.vue` extrahiert. NcPopover+Icon+CSS an einer Stelle statt 9x dupliziert. ~230 Zeilen CSS-Duplizierung entfernt.
- **Pre-commit Hook erweitert**: Blockiert jetzt auch Conflict-Marker in allen Dateitypen (nicht nur OC\*-Check in PHP).

## [0.6.2] - 2026-05-03 [ZURÜCKGEZOGEN]

### Added
- **Kontextuelle Hilfe (#114, #116)**: Info-Icons (ⓘ) mit Popover-Erklaerungen an 32 Stellen in der App. Dashboard (Soll, Noch offen), Jahresuebersicht (Ueberstunden), Zeiterfassung (Minusstunden, Pausenvorschlag), Admin-Settings (13 Einstellungen), Mitarbeiter-Formular (8 Felder), Genehmigungsuebersicht, Monatsübersicht und User-Settings.
- **Abwesenheitstyp-Legende (#97)**: Legende unter der Abwesenheitstabelle mit Farbpunkten und Erklaerungstexten. Farbpunkte neben Typ-Namen in der Tabelle.

### Fixed
- **Timezone-Bug in Datumsvergleich (#113)**: `toISOString().split('T')[0]` durch `formatDateISO()` ersetzt — UTC-Konvertierung konnte Datum um einen Tag verschieben.
- **Info-Icons einheitlich (#122)**: Alle 32 Icons nutzen identisches Popover-Pattern. Kein Fragezeichen-Cursor mehr beim Hover. HR-Manager Rollen-Info von NcNoteCard-Toggle auf Popover umgebaut.

### Changed
- **getStatusLabel() zentralisiert (#117)**: Duplizierte Methode aus TimeEntryRow und AbsenceRow entfernt, zentrale Funktion aus formatters.js verwendet.
- **ABSENCE_TYPE_LABELS() gecacht (#118)**: Label-Lookup wird einmal pro Abwesenheit aufgerufen statt einmal pro expandiertem Tag.

## [0.6.1] - 2026-04-29

### Fixed
- **Uebersetzungen funktionieren jetzt (#103)**: Fehlende `l10n/*.js`-Dateien ergaenzt (NC laedt nur `.js`, nicht `.json`). Alle hardcoded deutschen Strings durch `t()`-Aufrufe ersetzt. Hardcoded `de-DE` Locale durch NC-Locale ersetzt. 51 fehlende Uebersetzungs-Keys ergaenzt (390 Keys gesamt).
- **Dashboard zeigt korrekte Minusstunden (#98)**: Fuer den aktuellen Monat wird jetzt das proportionale Soll (bis heute) statt des vollen Monatssolls angezeigt. Kein irregulaeres Defizit mehr am Morgen.
- **Stornierte Abwesenheiten in Zeiterfassung (#108)**: Stornierte Abwesenheiten (z.B. zurueckgenommener Freizeitausgleich) werden in der Zeiterfassungsliste nicht mehr angezeigt. In der Abwesenheitsuebersicht bleiben sie mit Status "Storniert" sichtbar.

## [0.6.0] - 2026-04-14

### Fixed
- **KRITISCH (#88)**: App-Update und `occ upgrade` stuerzten auf Nextcloud 33 ab, weil der Repair-Step die seit NC 11 deprecated und in NC 33 entfernte `OC_App::getAppPath()` nutzte. Betroffene User konnten ihre Nextcloud-Instanz nicht mehr aktualisieren. Fix nutzt jetzt die OCP-API `IAppManager::getAppPath()`.
- Abwesenheits-Timeline: jede Abwesenheitsart hat jetzt eine eigene, deutlich unterscheidbare Farbe (#87)
- Irrefuehrender Dialog-Text beim Einreichen des Monats: enthielt "keine Aenderungen moeglich", obwohl Nachtraege durchaus eingereicht werden koennen
- Yes/No-Buttons im Bestaetigungsdialog werden jetzt auf Deutsch angezeigt

### Added
- **Genehmigungsansicht (#68)**: Aufklappbare Detailzeile pro Mitarbeiter mit Datum, Beginn/Ende, Pause, Arbeitszeit, Projekt, Beschreibung und Status. PDF-Monatsbericht direkt aus der Detailansicht herunterladbar.
- **Auto-Genehmigung fuer Krankheit und Kind krank (#74)**: Krankmeldungen gehen ohne Genehmigungsworkflow direkt auf "genehmigt". Vorgesetzte sehen sie als "Zur Kenntnisnahme" in der Genehmigungsuebersicht.
- Benachrichtigungs-Flow fuer Krankmeldungen und stornierte Krankmeldungen

### Changed
- **UI-Konsistenz (#69)**: Team-, Genehmigungs- und Abwesenheitsuebersicht nutzen jetzt einheitliche Typografie, Padding und Kartenstil wie die etablierten Referenz-Views (Dashboard, Zeiterfassung, Meine Einstellungen)
- Icon-Unifikation: Entfernen-Buttons nutzen durchgaengig das Close-Icon (statt gemischt Close/Delete)

## [0.5.1] - 2026-04-12

### Fixed
- Header "Abwesenheitsuebersicht" wurde vom Sidebar-Toggle ueberlagert (padding-left: 50px ergaenzt)
- Monat-Navigation im MonthPicker funktionierte nicht (falsches Event-Binding)

### Changed
- Admin/HR/Supervisor sehen in der Abwesenheitsuebersicht die vollstaendige Typ-Legende

## [0.5.0] - 2026-04-12

### Added
- **Abwesenheitsuebersicht** (#3): Neue Timeline-Ansicht, farbige Balken pro Person
- **Datenschutz-Einstellungen** pro Mitarbeiter: Sichtbarkeit (Alle/Team/Niemand) + Detailgrad (Detailliert/Nur abwesend)
- Auto-Save fuer Einstellungen in "Meine Einstellungen"

### Fixed
- **KRITISCH**: Inkonsistenz zwischen v0.4.2 und v0.4.3/v0.4.4 behoben. In v0.4.2 war die `absence_visibility`-DB-Spalte angelegt worden, v0.4.3/v0.4.4 haben den zugehoerigen Code aber wieder entfernt — was zu "Interner Serverfehler" beim Oeffnen der App fuehrte. Dieses Release stellt den konsistenten Zustand her.

## [0.4.4] - 2026-04-12

### Fixed
- `.htaccess` aus TCPDF vendor/ entfernt — NC entfernt diese Datei bei der Installation automatisch (FilenameValidator), was zu FILE_MISSING Integritaetsfehler seit v0.4.0 fuehrte

## [0.4.3] - 2026-04-12

### Fixed
- TCPDF (vendor/) wieder im Tarball enthalten — war in v0.4.1 und v0.4.2 versehentlich ausgeschlossen, was zu Integritaetsfehlern und nicht funktionierendem PDF-Export fuehrte (#50)

## [0.4.2] - 2026-04-11

### Fixed
- Automatische Bereinigung von Extra-Dateien aus frueheren Releases via RepairStep

## [0.4.1] - 2026-04-11

### Fixed
- Integritaetspruefung: `test-results/` und `appinfo/*.crt` aus Tarball entfernt

## [0.4.0] - 2026-04-11

### Added
- Projektverwaltung UI in den Einstellungen (#41)
- Vollstaendige englische Uebersetzungen und Berechtigungsinfo-Button
- Aufklappbare Soll/Ist-Berechnungsdetails in der Ueberstundenanzeige (#52)
- Abwesenheiten und Feiertage werden in der Tagesliste angezeigt (#53)
- Jahresuebersicht im Dashboard mit 12-Monats-Tabelle (#54)
- Mitarbeiter mit 0 Wochenstunden (Aushilfen auf Abruf) koennen angelegt werden (#61)

### Changed
- Dashboard redesigned: flache Cards, Redundanzen entfernt
- Einheitliches Typografie-System ueber alle Views (15px/13px)
- TCPDF Fonts reduziert (24 MB → 640 KB)
- Neues Arbeitszeitprofil hat heute als Default-Datum

### Fixed
- TCPDF Vendor-Dependency im Release enthalten (#50)

## [0.3.0] - 2026-03-24

### Added
- Arbeitszeitprofile mit Wochenprofil und Stichtag (#39)
- Stunden pro Wochentag individuell konfigurierbar (Mo-So)
- Samstag/Sonntag im Profil-Editor anzeigbar
- Soll-Berechnung nutzt das am jeweiligen Tag gueltige Profil
- Pro-rata Urlaubsberechnung bei Profilwechsel
- Max. Tagesstunden aus Einstellungen als Limit im Profil-Editor
- Feld "Arbeitstage pro Woche" pro Mitarbeiter (manuell, Default 5)
- Kontakt-E-Mail in info.xml

### Fixed
- IDOR-Schutz: update/delete pruefen employeeId-Ownership
- Duplicate-Validierung fuer Profil-Stichtage (valid_from)
- Pausenzeit-Einstellungen werden jetzt korrekt ausgewertet (#43)
- Frontend-Validierung mit visueller Rueckmeldung bei Ueberschreitung der Max-Stunden
- Fehlermeldungen im Profil-Editor zeigen konkrete Validierungsfehler

### Changed
- suggestBreak() und validateBreak() nutzen konfigurierte Werte statt hardcoded 30/45 Min

## [0.2.0] - 2026-03-19

### Added
- Team-Jahresuebersicht mit Ueberstunden, Urlaub und Status pro Mitarbeiter (#32)
- Jahres-Picker Komponente fuer Team-View
- API-Endpoint fuer Jahresberichte (ReportController)

### Fixed
- Korrekte Jahres-Ueberstundenberechnung im Dashboard (#37)
- Beschreibungsspalte in der Zeiteintrags-Ansicht sichtbar (#35)
- Null-Guard fuer employeeId in allen Controllern (#33)
- Verbessertes Onboarding fuer Nutzer ohne Mitarbeiterprofil

## [0.1.1] - 2026-02-23

### Added
- Zeiterfassung mit Start, Ende, Pause
- Automatischer Pausenvorschlag gemaess §4 ArbZG
- Projektbezogene Zeiterfassung
- Monatsuebersicht mit Soll/Ist/Ueberstunden-Berechnung
- PDF-Export fuer Monatsberichte (TCPDF)
- Abwesenheitsverwaltung (Urlaub, Krankheit, Sonderurlaub, etc.)
- Urlaubskonto mit automatischer Berechnung verbleibender Tage
- Deutsche Feiertage pro Bundesland (Gauss-Algorithmus fuer Ostern)
- Team-Uebersicht fuer Vorgesetzte
- Genehmigungsworkflow fuer Zeiteintraege und Abwesenheiten
- Berechtigungssystem (Admin, HR Manager, Supervisor, Employee)
- Vollstaendige deutsche und englische Lokalisierung
- E-Mail-Prefill aus Nextcloud-Profil bei Mitarbeiteranlage
- Nextcloud 32 und 33 Kompatibilitaet

### Fixed
- Webpack chunk filenames shortened to avoid hosting provider issues
