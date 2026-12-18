# Musterfirma

Erfundene Beschäftigte mit von Hand gerechneten Sollzahlen für das Jahr 2025. Der Test
`tests/e2e/musterfirma.spec.ts` legt sie über die Schnittstelle in einer frischen Nextcloud an und
vergleicht jede Stelle, an der WorkTime Stunden oder Urlaub ausgibt: Monats- und Jahresbericht,
Team-Auswertung, Urlaubskonto, PDF, archiviertes PDF und Jahresansicht am Bildschirm.

| Datei | Inhalt |
|---|---|
| `faelle.json` | Je Person Eingaben, Sollzahlen in Stunden und der Rechenweg |
| `abdeckung.json` | Welcher Fall welche Einstellung, welches Datenfeld und welche Ausgabe prüft |
| `aufbau.ts` | Legt eine Person über die Schnittstelle an |
| `aenderungen.mjs` | Listet im Pull Request geänderte Sollzahlen mit altem und neuem Wert auf |

## Regeln

1. **Sollzahlen nie aus WorkTime übernehmen.** Sie werden aus den Regeln gerechnet, der Rechenweg steht
   beim Fall. Weicht WorkTime ab, gilt zuerst WorkTime als falsch.
2. **Neue Rechenregel: erst der Fall, dann der Code.** Der Fall muss vor der Änderung scheitern.
3. **Gemeldeter Rechenfehler wird ein Fall** oder ergänzt einen bestehenden, bevor er behoben wird.
4. **Bestehende Sollzahlen ändern sich nur mit Begründung** im Pull Request: Welche Regel ist neu,
   oder warum war die alte Zahl falsch? Der Workflow `musterfirma` listet jede Änderung auf.
5. **Bekannter, noch offener Fehler:** `bekannterFehler` am Fall. Der Test verlangt dann genau diese
   Fehlermeldung und schlägt an, sobald der Fehler behoben ist.

## Wenn `MusterfirmaAbdeckungTest` rot wird

Es gibt eine neue Abwesenheitsart, Einstellung, ein neues Datenfeld oder eine neue Ausgabe. Ändert sie
Soll, Ist, Saldo oder Urlaub, bekommt sie einen Fall und steht unter `geprueft`. Ist sie anderswo
geprüft, steht sie unter `andereTests`. Hat sie keinen Einfluss, steht sie mit Grund unter `ohneEinfluss`. Bekannte Lücken stehen mit Grund
unter `offen`, bis ein Fall sie schließt.

Der Wächter prüft, dass alles zugeordnet ist und die genannten Fälle und Testdateien es enthalten.
Ob ein Fall die Einstellung wirklich wirksam prüft, bleibt Sache des Reviews.

## Lokal ausführen

Der Durchlauf braucht eine Wegwerf-Nextcloud mit `tests/e2e/provision.sh`, nie eine Instanz mit echten
Daten: Er legt Personen an und stellt Firmeneinstellungen um.

```
WT_E2E_URL=http://localhost:8093 npx playwright test musterfirma --project chromium --no-deps
```

Trägt ein Fall `bekannterFehler` und betrifft der Fehler nur SQLite, prüft `WT_E2E_DB=mysql` oder `pgsql` ihn voll.
