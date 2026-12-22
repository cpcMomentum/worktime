import { execFileSync } from 'node:child_process'
import { appendFileSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const DATEI = 'tests/musterfirma/faelle.json'

const EINGABEN = ['land', 'eintritt', 'profil', 'uebernommen', 'urlaubVorher', 'schritte', 'bekannterFehler']

/**
 * Nennt jede Änderung an bestehenden Fällen; neue Fälle sind unkritisch und fehlen hier.
 * @param {object[]} vorher Fälle des Zielbranches
 * @param {object[]} nachher Fälle dieses Branches
 * @returns {{fall: string, wert: string, alt: string, neu: string}[]}
 */
export function geaenderteFaelle(vorher, nachher) {
	const neu = new Map(nachher.map((fall) => [fall.kennung, fall]))
	const zeilen = []
	const vergleiche = (fall, wert, a, b) => {
		const [alt, jetzt] = [a, b].map((x) => JSON.stringify(x) ?? 'fehlt')
		if (alt !== jetzt) {
			zeilen.push({ fall, wert, alt, neu: jetzt })
		}
	}
	for (const alt of vorher) {
		const jetzt = neu.get(alt.kennung)
		if (!jetzt) {
			zeilen.push({ fall: alt.kennung, wert: 'ganzer Fall', alt: 'vorhanden', neu: 'entfernt' })
			continue
		}
		for (const wert of new Set([...Object.keys(alt.erwartet), ...Object.keys(jetzt.erwartet)])) {
			vergleiche(alt.kennung, wert, alt.erwartet[wert], jetzt.erwartet[wert])
		}
		for (const wert of EINGABEN) {
			vergleiche(alt.kennung, wert, alt[wert], jetzt[wert])
		}
	}
	return zeilen
}

/** @param {string} basis Commit des Zielbranches */
function berichte(basis) {
	const vorhanden = execFileSync('git', ['ls-tree', '--name-only', basis, DATEI], { encoding: 'utf8' }).trim()
	if (!vorhanden) {
		process.stdout.write('Die Musterfirma ist in diesem Branch neu, es gibt nichts zu vergleichen.\n')
		return
	}
	const vorher = JSON.parse(execFileSync('git', ['show', `${basis}:${DATEI}`], { encoding: 'utf8', maxBuffer: 1 << 26 }))
	const zeilen = geaenderteFaelle(vorher, JSON.parse(readFileSync(DATEI, 'utf8')))
	if (zeilen.length === 0) {
		process.stdout.write('Keine Sollwerte bestehender Fälle geändert.\n')
		return
	}
	const tabelle = [
		'## Musterfirma: geänderte Sollwerte',
		'',
		'Jede Zeile braucht im Pull Request eine Begründung, warum die alte Zahl falsch war oder welche Regel sich ändert.',
		'',
		'| Fall | Wert | alt | neu |',
		'|---|---|---|---|',
		...zeilen.map((z) => `| ${[z.fall, z.wert, z.alt, z.neu].map((x) => x.replaceAll('|', '\\|')).join(' | ')} |`),
		'',
	].join('\n')
	process.stdout.write(`${tabelle}\n`)
	process.stdout.write(`::warning title=Musterfirma::${zeilen.length} Werte bestehender Fälle geändert, siehe Zusammenfassung des Laufs\n`)
	if (process.env.GITHUB_STEP_SUMMARY) {
		appendFileSync(process.env.GITHUB_STEP_SUMMARY, tabelle)
	}
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
	berichte(process.argv[2])
}
