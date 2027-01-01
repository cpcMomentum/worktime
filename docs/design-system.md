> Extends: node_modules/nc-app-tooling/docs/design-system.md

# Design-System WorkTime

Es gilt das Design-System der App-Flotte. Hier steht nur, was WorkTime zusätzlich festlegt.

## Seiten

| Seite | Route | Inhalt |
|---|---|---|
| Einstellungen | `/my-settings` | Persönlich: Standard-Arbeitszeiten, Datenschutz, Vertretung (nur Vorgesetzte) |
| Verwaltung | `/settings` | App-weit, für HR, Admins und App-Rollen. Gruppen: Team, Firma, Abläufe, Kalender, Konten, Lizenz |

Die Routen behalten ihre alten Pfade, damit bestehende Links und Benachrichtigungen weiter funktionieren.

## Bausteine

- `src/components/SettingsNav.vue`: Gruppen-Navigation beider Seiten (Abschnitt 3, Navigation). Unter 900 px Breite ein Auswahlfeld statt der Liste, damit der Inhalt gleich zu sehen ist.
- `src/components/SettingsCard.vue`: Abschnitt als Karte (Abschnitt 3, Abschnitt).
- `src/components/FormDialog.vue`: Vorlage für alle Eingabedialoge (siehe unten), Regeln dazu in `src/styles/form.css`.
- `src/components/DateField.vue`: Datumsfeld für Werte im Format `JJJJ-MM-TT`.
- `src/components/HoursInput.vue`: Eingabefeld für Stundensalden, nimmt `12:30` und `12,5` an.
- `src/components/WerkPlusSettings.vue`: WerkPlus-Abschnitt (Abschnitt 5).

## Eigene Farben

Die Abwesenheitsarten haben fachliche Farben als `--wt-*`-Variablen, festgelegt an einer Stelle in `src/App.vue`.

## Marken

Zustände und Arten stehen in einer Marke der Klasse `wt-badge` aus `src/styles/badge.css`, nie in weißer Schrift auf einer `--wt-*`-Farbe.

| Klasse | Bedeutung |
|---|---|
| `wt-badge--success` | genehmigt, aktiv, abgeschlossen |
| `wt-badge--warning` | wartet, wieder geöffnet, Notarbeit |
| `wt-badge--error` | abgelehnt, gelöscht, storniert (Audit-Log) |
| `wt-badge--info` | bearbeitet, Monat, von Hand angelegt |
| `wt-badge--neutral` | inaktiv, Entwurf, storniert (Liste) |

## Schriftgrößen

| Größe | Verwendung |
|---|---|
| 11 px | Kürzel in engen Rastern, Gruppentitel |
| 12 px | Marken, dichte Tabellen |
| 13 px | Hinweise, Beschriftungen, Tabellenköpfe |
| 14 px | Navigation, Tabellen in Karten |
| `var(--default-font-size)` | normaler Text, gilt ohne eigene Angabe |
| 16 px | Zwischentitel |
| 24 px | große Kennzahlen |

Andere Größen und `em`-Werte lässt `tests/frontend/designTokens.spec.js` nicht zu.

## Eingabedialoge

| Verbindlichkeit | Regel |
|---|---|
| Muss | Ein Dialog mit Eingabefeldern nutzt `FormDialog`. Reine Rückfragen („Wirklich löschen?“) bleiben `NcDialog`. |
| Muss | Die Überschrift steht links als `h3` und benennt den Dialog für Screenreader (`label-id`). |
| Muss | Zwei Spalten mit 16 px Abstand, unter 600 px eine Spalte. Nichts ragt heraus, kein Text ist abgeschnitten. |
| Muss | Felder einer Zeile haben gleiche Höhe, gleichen Rahmen und `--border-radius-element`. |
| Muss | Die Beschriftung steht über dem Feld, der Hinweis darunter in 13 px. |
| Muss | Ein Datum wird mit `NcDateTimePicker` im Format `dd.MM.yyyy` eingegeben, nie mit dem Datumsfeld des Browsers. |
| Muss | Warnungen stehen in einer `NcNoteCard`. Schlägt das Speichern fehl, steht der Fehler im Dialog, und die Eingaben bleiben erhalten. |
| Muss | Fußzeile: links „Entfernen“, rechts „Abbrechen“ und die Hauptaktion mit einem Verb. |
| Soll | Abschnitte haben eine Trennlinie und eine kleine Überschrift in Großbuchstaben (`.wt-dialog__section`). |
| Soll | Während des Speicherns sind Felder und Schließen gesperrt. |

## Stunden anzeigen

| Fall | Schreibweise | Funktion in `src/utils/timeUtils.js` |
|---|---|---|
| Gearbeitete Zeit, Soll, Budget | `8:30 h` | `formatHours` |
| Saldo, Übertrag, Überstunden | `+12:30 h`, `−4:00 h`, `0:00 h` | `formatSignedHours` |
| Vertragliche Stunden je Tag oder Woche | `38,5 h` | `formatContractHours` |

- Minus ist das Zeichen „−“, nicht der Bindestrich.
- In schmalen Tabellen steht die Einheit in der Spaltenüberschrift und nicht in jeder Zelle.
- PDF und CSV behalten ihr bisheriges Format.
