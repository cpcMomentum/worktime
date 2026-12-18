import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs'

/** Text eines PDFs, Zeile für Zeile in Lesereihenfolge. */
export async function pdfZeilen(daten: Buffer): Promise<string[]> {
	const dokument = await getDocument({ data: new Uint8Array(daten), verbosity: 0 }).promise
	const zeilen: string[] = []
	for (let seite = 1; seite <= dokument.numPages; seite++) {
		const inhalt = await (await dokument.getPage(seite)).getTextContent()
		const nachHoehe = new Map<number, { x: number, text: string }[]>()
		for (const teil of inhalt.items) {
			if (!('str' in teil) || teil.str.trim() === '') continue
			const y = Math.round(teil.transform[5])
			nachHoehe.set(y, [...(nachHoehe.get(y) ?? []), { x: teil.transform[4], text: teil.str.trim() }])
		}
		for (const [, teile] of [...nachHoehe].sort((a, b) => b[0] - a[0])) {
			zeilen.push(teile.sort((a, b) => a.x - b.x).map((t) => t.text).join(' '))
		}
	}
	return zeilen
}
