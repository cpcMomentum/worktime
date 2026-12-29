import { i, n, r, t } from "./buildMatchPatternFn-CUwTGu0D.chunk.mjs";
// node_modules/date-fns/locale/uz-Cyrl/_lib/formatDistance.js
var e = {
	lessThanXSeconds: {
		one: "1 сониядан кам",
		other: "{{count}} сониядан кам"
	},
	xSeconds: {
		one: "1 сония",
		other: "{{count}} сония"
	},
	halfAMinute: "ярим дақиқа",
	lessThanXMinutes: {
		one: "1 дақиқадан кам",
		other: "{{count}} дақиқадан кам"
	},
	xMinutes: {
		one: "1 дақиқа",
		other: "{{count}} дақиқа"
	},
	aboutXHours: {
		one: "тахминан 1 соат",
		other: "тахминан {{count}} соат"
	},
	xHours: {
		one: "1 соат",
		other: "{{count}} соат"
	},
	xDays: {
		one: "1 кун",
		other: "{{count}} кун"
	},
	aboutXWeeks: {
		one: "тахминан 1 хафта",
		other: "тахминан {{count}} хафта"
	},
	xWeeks: {
		one: "1 хафта",
		other: "{{count}} хафта"
	},
	aboutXMonths: {
		one: "тахминан 1 ой",
		other: "тахминан {{count}} ой"
	},
	xMonths: {
		one: "1 ой",
		other: "{{count}} ой"
	},
	aboutXYears: {
		one: "тахминан 1 йил",
		other: "тахминан {{count}} йил"
	},
	xYears: {
		one: "1 йил",
		other: "{{count}} йил"
	},
	overXYears: {
		one: "1 йилдан кўп",
		other: "{{count}} йилдан кўп"
	},
	almostXYears: {
		one: "деярли 1 йил",
		other: "деярли {{count}} йил"
	}
}, a = (i, n, r) => {
	let t, a = e[i];
	return t = typeof a == "string" ? a : n === 1 ? a.one : a.other.replace("{{count}}", String(n)), r?.addSuffix ? r.comparison && r.comparison > 0 ? t + "дан кейин" : t + " олдин" : t;
}, o = {
	date: i({
		formats: {
			full: "EEEE, do MMMM, y",
			long: "do MMMM, y",
			medium: "d MMM, y",
			short: "dd/MM/yyyy"
		},
		defaultWidth: "full"
	}),
	time: i({
		formats: {
			full: "H:mm:ss zzzz",
			long: "H:mm:ss z",
			medium: "H:mm:ss",
			short: "H:mm"
		},
		defaultWidth: "full"
	}),
	dateTime: i({
		formats: { any: "{{date}}, {{time}}" },
		defaultWidth: "any"
	})
}, 
// node_modules/date-fns/locale/uz-Cyrl/_lib/formatRelative.js
s = {
	lastWeek: "'ўтган' eeee p 'да'",
	yesterday: "'кеча' p 'да'",
	today: "'бугун' p 'да'",
	tomorrow: "'эртага' p 'да'",
	nextWeek: "eeee p 'да'",
	other: "P"
}, 
// node_modules/date-fns/locale/uz-Cyrl.js
c = {
	code: "uz-Cyrl",
	formatDistance: a,
	formatLong: o,
	formatRelative: (i, n, r, t) => s[i],
	localize: {
		ordinalNumber: (i, n) => String(i),
		era: r({
			values: {
				narrow: ["М.А", "М"],
				abbreviated: ["М.А", "М"],
				wide: ["Милоддан Аввалги", "Милодий"]
			},
			defaultWidth: "wide"
		}),
		quarter: r({
			values: {
				narrow: [
					"1",
					"2",
					"3",
					"4"
				],
				abbreviated: [
					"1-чор.",
					"2-чор.",
					"3-чор.",
					"4-чор."
				],
				wide: [
					"1-чорак",
					"2-чорак",
					"3-чорак",
					"4-чорак"
				]
			},
			defaultWidth: "wide",
			argumentCallback: (i) => i - 1
		}),
		month: r({
			values: {
				narrow: [
					"Я",
					"Ф",
					"М",
					"А",
					"М",
					"И",
					"И",
					"А",
					"С",
					"О",
					"Н",
					"Д"
				],
				abbreviated: [
					"янв",
					"фев",
					"мар",
					"апр",
					"май",
					"июн",
					"июл",
					"авг",
					"сен",
					"окт",
					"ноя",
					"дек"
				],
				wide: [
					"январ",
					"феврал",
					"март",
					"апрел",
					"май",
					"июн",
					"июл",
					"август",
					"сентабр",
					"октабр",
					"ноябр",
					"декабр"
				]
			},
			defaultWidth: "wide"
		}),
		day: r({
			values: {
				narrow: [
					"Я",
					"Д",
					"С",
					"Ч",
					"П",
					"Ж",
					"Ш"
				],
				short: [
					"як",
					"ду",
					"се",
					"чо",
					"па",
					"жу",
					"ша"
				],
				abbreviated: [
					"якш",
					"душ",
					"сеш",
					"чор",
					"пай",
					"жум",
					"шан"
				],
				wide: [
					"якшанба",
					"душанба",
					"сешанба",
					"чоршанба",
					"пайшанба",
					"жума",
					"шанба"
				]
			},
			defaultWidth: "wide"
		}),
		dayPeriod: r({
			values: { any: {
				am: "П.О.",
				pm: "П.К.",
				midnight: "ярим тун",
				noon: "пешин",
				morning: "эрталаб",
				afternoon: "пешиндан кейин",
				evening: "кечаси",
				night: "тун"
			} },
			defaultWidth: "any",
			formattingValues: { any: {
				am: "П.О.",
				pm: "П.К.",
				midnight: "ярим тун",
				noon: "пешин",
				morning: "эрталаб",
				afternoon: "пешиндан кейин",
				evening: "кечаси",
				night: "тун"
			} },
			defaultFormattingWidth: "any"
		})
	},
	match: {
		ordinalNumber: t({
			matchPattern: /^(\d+)(чи)?/i,
			parsePattern: /\d+/i,
			valueCallback: (i) => parseInt(i, 10)
		}),
		era: n({
			matchPatterns: {
				narrow: /^(м\.а|м\.)/i,
				abbreviated: /^(м\.а|м\.)/i,
				wide: /^(милоддан аввал|милоддан кейин)/i
			},
			defaultMatchWidth: "wide",
			parsePatterns: { any: [/^м/i, /^а/i] },
			defaultParseWidth: "any"
		}),
		quarter: n({
			matchPatterns: {
				narrow: /^[1234]/i,
				abbreviated: /^[1234]-чор./i,
				wide: /^[1234]-чорак/i
			},
			defaultMatchWidth: "wide",
			parsePatterns: { any: [
				/1/i,
				/2/i,
				/3/i,
				/4/i
			] },
			defaultParseWidth: "any",
			valueCallback: (i) => i + 1
		}),
		month: n({
			matchPatterns: {
				narrow: /^[яфмамииасонд]/i,
				abbreviated: /^(янв|фев|мар|апр|май|июн|июл|авг|сен|окт|ноя|дек)/i,
				wide: /^(январ|феврал|март|апрел|май|июн|июл|август|сентабр|октабр|ноябр|декабр)/i
			},
			defaultMatchWidth: "wide",
			parsePatterns: {
				narrow: [
					/^я/i,
					/^ф/i,
					/^м/i,
					/^а/i,
					/^м/i,
					/^и/i,
					/^и/i,
					/^а/i,
					/^с/i,
					/^о/i,
					/^н/i,
					/^д/i
				],
				any: [
					/^я/i,
					/^ф/i,
					/^мар/i,
					/^ап/i,
					/^май/i,
					/^июн/i,
					/^июл/i,
					/^ав/i,
					/^с/i,
					/^о/i,
					/^н/i,
					/^д/i
				]
			},
			defaultParseWidth: "any"
		}),
		day: n({
			matchPatterns: {
				narrow: /^[ядсчпжш]/i,
				short: /^(як|ду|се|чо|па|жу|ша)/i,
				abbreviated: /^(якш|душ|сеш|чор|пай|жум|шан)/i,
				wide: /^(якшанба|душанба|сешанба|чоршанба|пайшанба|жума|шанба)/i
			},
			defaultMatchWidth: "wide",
			parsePatterns: {
				narrow: [
					/^я/i,
					/^д/i,
					/^с/i,
					/^ч/i,
					/^п/i,
					/^ж/i,
					/^ш/i
				],
				any: [
					/^як/i,
					/^ду/i,
					/^се/i,
					/^чор/i,
					/^пай/i,
					/^жу/i,
					/^шан/i
				]
			},
			defaultParseWidth: "any"
		}),
		dayPeriod: n({
			matchPatterns: { any: /^(п\.о\.|п\.к\.|ярим тун|пешиндан кейин|(эрталаб|пешиндан кейин|кечаси|тун))/i },
			defaultMatchWidth: "any",
			parsePatterns: { any: {
				am: /^п\.о\./i,
				pm: /^п\.к\./i,
				midnight: /^ярим тун/i,
				noon: /^пешиндан кейин/i,
				morning: /эрталаб/i,
				afternoon: /пешиндан кейин/i,
				evening: /кечаси/i,
				night: /тун/i
			} },
			defaultParseWidth: "any"
		})
	},
	options: {
		weekStartsOn: 1,
		firstWeekContainsDate: 1
	}
};
export { c as uzCyrl };
