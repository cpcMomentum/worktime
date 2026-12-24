import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync, copyFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { createHash } from 'node:crypto'
import { checkWebsiteNews } from '../../bin/website-news-check.mjs'

const repo = resolve(import.meta.dirname, '../..')
const SCHEMA_SHA256 = '3780329e3a27de447368fb1f453052c081c2981eaaa35fbba3fead38507f2ae4'

function png(width, height, padTo = 0) {
	const buf = Buffer.alloc(Math.max(33, padTo))
	Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).copy(buf, 0)
	buf.writeUInt32BE(13, 8)
	buf.write('IHDR', 12, 'ascii')
	buf.writeUInt32BE(width, 16)
	buf.writeUInt32BE(height, 20)
	return buf
}

function jpeg(width, height) {
	const buf = Buffer.alloc(40)
	buf.writeUInt16BE(0xffd8, 0)
	buf.writeUInt16BE(0xffe0, 2)
	buf.writeUInt16BE(4, 4)
	buf.writeUInt16BE(0xffc0, 8)
	buf.writeUInt16BE(17, 10)
	buf[12] = 8
	buf.writeUInt16BE(height, 13)
	buf.writeUInt16BE(width, 15)
	return buf
}

function webp(chunk, width, height) {
	const buf = Buffer.alloc(40)
	buf.write('RIFF', 0, 'ascii')
	buf.write('WEBP', 8, 'ascii')
	buf.write(chunk, 12, 'ascii')
	if (chunk === 'VP8X') {
		buf.writeUIntLE(width - 1, 24, 3)
		buf.writeUIntLE(height - 1, 27, 3)
	} else if (chunk === 'VP8L') {
		buf.writeUInt32LE((width - 1) | ((height - 1) << 14), 21)
	} else {
		buf.writeUInt16LE(width, 26)
		buf.writeUInt16LE(height, 28)
	}
	return buf
}

function entry(overrides = {}) {
	return {
		id: 'teamkalender',
		version: '0.31.0',
		plus: false,
		title: { de: 'Wer ist wann da', en: 'Who is in when' },
		text: {
			de: 'Wer plant, braucht den Überblick. Die Teamübersicht zeigt jetzt alle Abwesenheiten auf einen Blick.',
			en: 'Planning needs an overview. The team view now shows all absences at a glance.',
		},
		...overrides,
	}
}

describe('website-news-v1 check', () => {
	let dir

	function setup(entries, images = {}) {
		writeFileSync(join(dir, 'news.json'), JSON.stringify({ contract: 'website-news-v1', entries }))
		for (const [name, bytes] of Object.entries(images)) {
			writeFileSync(join(dir, 'news', name), bytes)
		}
		return checkWebsiteNews(dir)
	}

	beforeEach(() => {
		dir = mkdtempSync(join(tmpdir(), 'wt-news-'))
		mkdirSync(join(dir, 'news'))
		copyFileSync(join(repo, 'website/website-news-v1.schema.json'), join(dir, 'website-news-v1.schema.json'))
	})

	afterEach(() => rmSync(dir, { recursive: true, force: true }))

	it('accepts the committed news.json', () => {
		expect(checkWebsiteNews(join(repo, 'website'))).toEqual([])
	})

	it('keeps the schema as copied from werkplus-backend', () => {
		const bytes = readFileSync(join(repo, 'website/website-news-v1.schema.json'))
		expect(createHash('sha256').update(bytes).digest('hex')).toBe(SCHEMA_SHA256)
	})

	it('accepts a valid entry with an image', () => {
		const errors = setup(
			[entry({ image: { file: 'team.png', alt: { de: 'Teamübersicht mit Demo-Daten', en: 'Team view with demo data' } } })],
			{ 'team.png': png(1600, 900) },
		)
		expect(errors).toEqual([])
	})

	it('rejects a wrong contract name', () => {
		writeFileSync(join(dir, 'news.json'), JSON.stringify({ contract: 'website-news-v2', entries: [] }))
		expect(checkWebsiteNews(dir).join('\n')).toMatch(/contract/)
	})

	it('rejects missing required fields and short texts', () => {
		const bad = entry({ text: { de: 'zu kurz', en: 'Long enough english text here' } })
		delete bad.plus
		const errors = setup([bad]).join('\n')
		expect(errors).toMatch(/plus/)
		expect(errors).toMatch(/text\.de/)
	})

	it('rejects an id or version that does not match the pattern', () => {
		const errors = setup([entry({ id: 'Team_Kalender', version: 'v0.31.0' })]).join('\n')
		expect(errors).toMatch(/\.id/)
		expect(errors).toMatch(/\.version/)
	})

	it('rejects line breaks in text', () => {
		const errors = setup([entry({ text: { de: 'Erste Zeile ist lang genug.\nZweite Zeile', en: 'A long enough english text.' } })])
		expect(errors.join('\n')).toMatch(/text\.de/)
	})

	it('rejects duplicate and reserved ids', () => {
		const errors = setup([entry(), entry(), entry({ id: 'bezahlte-freistellung' })]).join('\n')
		expect(errors).toMatch(/doppelt.*teamkalender/)
		expect(errors).toMatch(/vergeben.*bezahlte-freistellung/)
	})

	it('rejects more than three entries or two images per version', () => {
		const alt = { de: 'Bildbeschreibung lang genug', en: 'Image description long enough' }
		const errors = setup(
			[
				entry({ id: 'a', image: { file: 'a.png', alt } }),
				entry({ id: 'b', image: { file: 'b.png', alt } }),
				entry({ id: 'c' }),
				entry({ id: 'd' }),
			],
			{ 'a.png': png(1600, 900), 'b.png': png(1600, 900) },
		).join('\n')
		expect(errors).toMatch(/0\.31\.0.*4 Einträge/)
		expect(errors).toMatch(/0\.31\.0.*2 Bilder/)
	})

	it('rejects a missing image file', () => {
		const errors = setup([entry({ image: { file: 'fehlt.png', alt: { de: 'Bild fehlt hier', en: 'Image missing here' } } })])
		expect(errors.join('\n')).toMatch(/fehlt\.png.*nicht/)
	})

	it('rejects images that are too narrow, portrait or too large', () => {
		const alt = { de: 'Bildbeschreibung lang genug', en: 'Image description long enough' }
		const errors = setup(
			[
				entry({ id: 'schmal', version: '0.31.0', image: { file: 'schmal.jpg', alt } }),
				entry({ id: 'hoch', version: '0.32.0', image: { file: 'hoch.png', alt } }),
				entry({ id: 'gross', version: '0.33.0', image: { file: 'gross.png', alt } }),
			],
			{ 'schmal.jpg': jpeg(600, 300), 'hoch.png': png(1000, 1000), 'gross.png': png(1600, 900, 401 * 1024) },
		).join('\n')
		expect(errors).toMatch(/schmal\.jpg.*600/)
		expect(errors).toMatch(/hoch\.png.*Querformat/)
		expect(errors).toMatch(/gross\.png.*400 KB/)
	})

	it('flags exclamation marks, dash insertions and version numbers in the text', () => {
		const errors = setup([
			entry({ id: 'a', title: { de: 'Endlich da!', en: 'Finally here' } }),
			entry({ id: 'b', text: { de: 'Die Übersicht – jetzt neu – zeigt alle Abwesenheiten im Team.', en: 'The overview shows all absences in the team.' } }),
			entry({ id: 'c', version: '0.32.0', text: { de: 'Ab Version 0.32.0 zeigt die Übersicht alle Abwesenheiten.', en: 'The overview now shows all absences in the team.' } }),
		]).join('\n')
		expect(errors).toMatch(/Eintrag a: Ausrufezeichen/)
		expect(errors).toMatch(/Eintrag b: Gedankenstrich/)
		expect(errors).toMatch(/Eintrag c: Versionsnummer/)
	})

	it('flags unspaced em dashes, a v-prefixed version, markup and menu paths', () => {
		const errors = setup([
			entry({ id: 'a', text: { de: 'Das Team—jetzt neu—sieht alle Abwesenheiten im Überblick.', en: 'The team sees all absences in one overview.' } }),
			entry({ id: 'b', text: { de: 'Ab v0.31.0 sieht das Team alle Abwesenheiten im Überblick.', en: 'The team sees all absences in one overview.' } }),
			entry({ id: 'c', text: { de: 'Das Team sieht **alle** Abwesenheiten im Überblick.', en: 'The team sees all absences in one overview.' } }),
			entry({ id: 'd', version: '0.32.0', text: { de: 'Unter Einstellungen > Team sieht man alle Abwesenheiten.', en: 'The team sees all absences in one overview.' } }),
			entry({ id: 'e', version: '0.32.0', text: { de: 'Alle Abwesenheiten im Überblick, neu seit Version 0.32.0.', en: 'The team sees all absences in one overview.' } }),
		]).join('\n')
		expect(errors).toMatch(/Eintrag e: Versionsnummer/)
		expect(errors).toMatch(/Eintrag a: Gedankenstrich/)
		expect(errors).toMatch(/Eintrag b: Versionsnummer/)
		expect(errors).toMatch(/Eintrag c: HTML, Markdown/)
		expect(errors).toMatch(/Eintrag d: HTML, Markdown oder Menüpfad/)
	})

	it('accepts hyphenated words, number ranges and dates', () => {
		const errors = setup([
			entry({ text: { de: 'Ein- und Ausgang werden von 9–17 Uhr erfasst, Stand 23.12.2026 für alle im Team.', en: 'Clock-in and clock-out from 9–17 are recorded for everyone in the team.' } }),
		])
		expect(errors).toEqual([])
	})

	it('reads the size of WebP images and rejects unreadable files', () => {
		const alt = { de: 'Bildbeschreibung lang genug', en: 'Image description long enough' }
		const errors = setup(
			[
				entry({ id: 'x', version: '0.31.0', image: { file: 'x.webp', alt } }),
				entry({ id: 'l', version: '0.32.0', image: { file: 'l.webp', alt } }),
				entry({ id: 'v', version: '0.33.0', image: { file: 'v.webp', alt } }),
				entry({ id: 'k', version: '0.34.0', image: { file: 'kaputt.png', alt } }),
			],
			{ 'x.webp': webp('VP8X', 600, 400), 'l.webp': webp('VP8L', 1600, 900), 'v.webp': webp('VP8 ', 1600, 1600), 'kaputt.png': Buffer.from('nope') },
		).join('\n')
		expect(errors).toMatch(/x\.webp: 600 Pixel/)
		expect(errors).not.toMatch(/l\.webp/)
		expect(errors).toMatch(/v\.webp: kein Querformat \(1600 x 1600\)/)
		expect(errors).toMatch(/kaputt\.png: kein lesbares/)
	})

	it('reports schema types the check does not support', () => {
		writeFileSync(join(dir, 'website-news-v1.schema.json'), JSON.stringify({ type: 'object', properties: { contract: { type: 'integer' } } }))
		writeFileSync(join(dir, 'news.json'), JSON.stringify({ contract: 1 }))
		expect(checkWebsiteNews(dir).join('\n')).toMatch(/integer wird von dieser Prüfung nicht unterstützt/)
	})

	it('reports a missing news.json without crashing', () => {
		expect(checkWebsiteNews(join(dir, 'news'))).toEqual(['news.json: fehlt'])
	})

	it('keeps website/ out of the app package', () => {
		const attributes = readFileSync(join(repo, '.gitattributes'), 'utf8')
		expect(attributes).toMatch(/^\/website export-ignore$/m)
	})
})
