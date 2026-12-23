#!/usr/bin/env node
// Das Backend übergeht ungültige Einträge still, deshalb prüfen wir vor dem Release.
import { readFileSync, existsSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import process from 'node:process'

const MAX_FILE = 256 * 1024
const MAX_IMAGE = 400 * 1024
const MAX_ENTRIES_PER_VERSION = 3
const RESERVED_IDS = ['projektbudget', 'monatsabschluss', 'krank-im-urlaub', 'projektlaufzeit', 'bezahlte-freistellung']

function validate(schema, value, node, path, errors) {
	if (node.$ref) {
		const name = node.$ref.replace('#/$defs/', '')
		return validate(schema, value, schema.$defs[name], path, errors)
	}
	if ('const' in node) {
		if (value !== node.const) errors.push(`${path}: erwartet ${JSON.stringify(node.const)}`)
		return
	}
	if (node.type === 'object') {
		if (value === null || typeof value !== 'object' || Array.isArray(value)) {
			errors.push(`${path}: muss ein Objekt sein`)
			return
		}
		for (const key of node.required ?? []) {
			if (!(key in value)) errors.push(`${path}.${key}: fehlt`)
		}
		for (const [key, child] of Object.entries(node.properties ?? {})) {
			if (key in value) validate(schema, value[key], child, `${path}.${key}`, errors)
		}
	} else if (node.type === 'array') {
		if (!Array.isArray(value)) {
			errors.push(`${path}: muss eine Liste sein`)
			return
		}
		value.forEach((item, i) => validate(schema, item, node.items, `${path}[${i}]`, errors))
	} else if (node.type === 'boolean') {
		if (typeof value !== 'boolean') errors.push(`${path}: muss true oder false sein`)
	} else if (node.type !== 'string') {
		errors.push(`${path}: Schema-Typ ${node.type} wird von dieser Prüfung nicht unterstützt`)
	} else {
		if (typeof value !== 'string') {
			errors.push(`${path}: muss Text sein`)
			return
		}
		const length = [...value].length
		if (node.minLength !== undefined && length < node.minLength) errors.push(`${path}: kürzer als ${node.minLength} Zeichen`)
		if (node.maxLength !== undefined && length > node.maxLength) errors.push(`${path}: länger als ${node.maxLength} Zeichen`)
		if (node.pattern && !new RegExp(node.pattern, 'u').test(value)) errors.push(`${path}: passt nicht zu ${node.pattern}`)
	}
}

function imageSize(bytes) {
	if (bytes.length >= 24 && bytes.readUInt32BE(0) === 0x89504e47) {
		return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) }
	}
	if (bytes.length >= 4 && bytes[0] === 0xff && bytes[1] === 0xd8) {
		let pos = 2
		while (pos + 9 < bytes.length) {
			if (bytes[pos] !== 0xff) return null
			const marker = bytes[pos + 1]
			const length = bytes.readUInt16BE(pos + 2)
			if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
				return { width: bytes.readUInt16BE(pos + 7), height: bytes.readUInt16BE(pos + 5) }
			}
			pos += 2 + length
		}
		return null
	}
	if (bytes.length >= 30 && bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP') {
		const chunk = bytes.toString('ascii', 12, 16)
		if (chunk === 'VP8X') return { width: bytes.readUIntLE(24, 3) + 1, height: bytes.readUIntLE(27, 3) + 1 }
		if (chunk === 'VP8L') {
			const bits = bytes.readUInt32LE(21)
			return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 }
		}
		if (chunk === 'VP8 ') return { width: bytes.readUInt16LE(26) & 0x3fff, height: bytes.readUInt16LE(28) & 0x3fff }
	}
	return null
}

function checkImage(dir, file, errors) {
	const path = join(dir, 'news', file)
	if (!existsSync(path)) {
		errors.push(`Bild ${file}: liegt nicht unter website/news/`)
		return
	}
	if (statSync(path).size > MAX_IMAGE) errors.push(`Bild ${file}: größer als 400 KB`)
	const size = imageSize(readFileSync(path))
	if (!size) {
		errors.push(`Bild ${file}: kein lesbares JPEG, PNG oder WebP`)
		return
	}
	if (size.width < 800 || size.width > 2400) errors.push(`Bild ${file}: ${size.width} Pixel breit, erlaubt 800 bis 2400`)
	if (size.width < 1.2 * size.height) errors.push(`Bild ${file}: kein Querformat (${size.width} x ${size.height})`)
}

function checkStyle(item, errors) {
	const texts = [item.title?.de, item.title?.en, item.text?.de, item.text?.en].filter((t) => typeof t === 'string')
	const all = texts.join(' ')
	if (all.includes('!')) errors.push(`Eintrag ${item.id}: Ausrufezeichen`)
	if (/\s[–—-]\s|—|(?<!\d)–(?!\d)/.test(all)) errors.push(`Eintrag ${item.id}: Gedankenstrich als Einschub`)
	if (/(?<![\d.])v?\d{1,3}\.\d{1,3}\.\d{1,3}(?!\d|\.\d)/i.test(all)) errors.push(`Eintrag ${item.id}: Versionsnummer im Text`)
	if (/<[a-z/]|\*\*|`|\]\(|(^|\s)#{1,6}\s|\s[>›]\s/i.test(all)) errors.push(`Eintrag ${item.id}: HTML, Markdown oder Menüpfad im Text`)
}

export function checkWebsiteNews(dir) {
	const errors = []
	const file = join(dir, 'news.json')
	const schemaFile = join(dir, 'website-news-v1.schema.json')
	if (!existsSync(file)) return ['news.json: fehlt']
	if (!existsSync(schemaFile)) return ['website-news-v1.schema.json: fehlt']
	if (statSync(file).size > MAX_FILE) errors.push('news.json: größer als 256 KB')
	const schema = JSON.parse(readFileSync(schemaFile, 'utf8'))
	let news
	try {
		news = JSON.parse(readFileSync(file, 'utf8'))
	} catch (e) {
		return [`news.json: kein gültiges JSON (${e.message})`]
	}
	validate(schema, news, schema, 'news', errors)
	if (!Array.isArray(news?.entries)) return errors

	const seen = new Set()
	const perVersion = new Map()
	for (const item of news.entries) {
		if (!item || typeof item !== 'object') continue
		if (seen.has(item.id)) errors.push(`id doppelt: ${item.id}`)
		seen.add(item.id)
		if (RESERVED_IDS.includes(item.id)) errors.push(`id schon vom Backend vergeben: ${item.id}`)
		const count = perVersion.get(item.version) ?? { entries: 0, images: 0 }
		count.entries++
		if (item.image) count.images++
		perVersion.set(item.version, count)
		if (typeof item.image?.file === 'string' && /^[a-z0-9-]+\.(jpg|png|webp)$/.test(item.image.file)) checkImage(dir, item.image.file, errors)
		checkStyle(item, errors)
	}
	for (const [version, count] of perVersion) {
		if (count.entries > MAX_ENTRIES_PER_VERSION) errors.push(`Version ${version}: ${count.entries} Einträge, höchstens ${MAX_ENTRIES_PER_VERSION}`)
		if (count.images > 1) errors.push(`Version ${version}: ${count.images} Bilder, höchstens 1`)
	}
	return errors
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
	const dir = resolve(process.argv[2] ?? 'website')
	const errors = checkWebsiteNews(dir)
	if (errors.length) {
		console.error(`website/news.json verletzt website-news-v1:\n- ${errors.join('\n- ')}`)
		process.exit(1)
	}
	process.stdout.write('website/news.json passt zu website-news-v1\n')
}
