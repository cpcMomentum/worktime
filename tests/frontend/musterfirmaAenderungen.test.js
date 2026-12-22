import { describe, expect, it } from 'vitest'
import { geaenderteFaelle } from '../musterfirma/aenderungen.mjs'

const fall = (kennung, erwartet, mehr = {}) => ({ kennung, land: 'NW', schritte: [], erwartet, ...mehr })

describe('geaenderteFaelle', () => {
	it('meldet nichts bei gleichen und bei neuen Fällen', () => {
		const alt = [fall('mf01', { jahressaldo: 5 })]
		expect(geaenderteFaelle(alt, [...alt, fall('mf02', { jahressaldo: 1 })])).toEqual([])
	})

	it('nennt alten und neuen Sollwert', () => {
		expect(geaenderteFaelle([fall('mf01', { jahressaldo: 5 })], [fall('mf01', { jahressaldo: 6 })]))
			.toEqual([{ fall: 'mf01', wert: 'jahressaldo', alt: '5', neu: '6' }])
	})

	it('meldet geänderte Eingaben, weggelassene Werte und entfernte Fälle', () => {
		const alt = [fall('mf01', { jahressaldo: 5, urlaub2026: 1 }), fall('mf02', {})]
		expect(geaenderteFaelle(alt, [fall('mf01', { jahressaldo: 5 }, { land: 'BY' })])).toEqual([
			{ fall: 'mf01', wert: 'urlaub2026', alt: '1', neu: 'fehlt' },
			{ fall: 'mf01', wert: 'land', alt: '"NW"', neu: '"BY"' },
			{ fall: 'mf02', wert: 'ganzer Fall', alt: 'vorhanden', neu: 'entfernt' },
		])
	})
})
