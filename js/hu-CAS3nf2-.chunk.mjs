import { i, n, r, t } from "./buildMatchPatternFn-CUwTGu0D.chunk.mjs";
// node_modules/date-fns/locale/hu/_lib/formatDistance.js
var e = {
	about: "körülbelül",
	over: "több mint",
	almost: "majdnem",
	lessthan: "kevesebb mint"
}, a = {
	xseconds: " másodperc",
	halfaminute: "fél perc",
	xminutes: " perc",
	xhours: " óra",
	xdays: " nap",
	xweeks: " hét",
	xmonths: " hónap",
	xyears: " év"
}, o = {
	xseconds: {
		"-1": " másodperccel ezelőtt",
		1: " másodperc múlva",
		0: " másodperce"
	},
	halfaminute: {
		"-1": "fél perccel ezelőtt",
		1: "fél perc múlva",
		0: "fél perce"
	},
	xminutes: {
		"-1": " perccel ezelőtt",
		1: " perc múlva",
		0: " perce"
	},
	xhours: {
		"-1": " órával ezelőtt",
		1: " óra múlva",
		0: " órája"
	},
	xdays: {
		"-1": " nappal ezelőtt",
		1: " nap múlva",
		0: " napja"
	},
	xweeks: {
		"-1": " héttel ezelőtt",
		1: " hét múlva",
		0: " hete"
	},
	xmonths: {
		"-1": " hónappal ezelőtt",
		1: " hónap múlva",
		0: " hónapja"
	},
	xyears: {
		"-1": " évvel ezelőtt",
		1: " év múlva",
		0: " éve"
	}
}, s = (i, n, r) => {
	let t = i.match(/about|over|almost|lessthan/i), s = t ? i.replace(t[0], "") : i, c = r?.addSuffix === !0, l = s.toLowerCase(), u = r?.comparison || 0, d = c ? o[l][u] : a[l], f = l === "halfaminute" ? d : n + d;
	return t && (f = e[t[0].toLowerCase()] + " " + f), f;
}, c = {
	date: i({
		formats: {
			full: "y. MMMM d., EEEE",
			long: "y. MMMM d.",
			medium: "y. MMM d.",
			short: "y. MM. dd."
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
		formats: {
			full: "{{date}} {{time}}",
			long: "{{date}} {{time}}",
			medium: "{{date}} {{time}}",
			short: "{{date}} {{time}}"
		},
		defaultWidth: "full"
	})
}, 
// node_modules/date-fns/locale/hu/_lib/formatRelative.js
l = [
	"vasárnap",
	"hétfőn",
	"kedden",
	"szerdán",
	"csütörtökön",
	"pénteken",
	"szombaton"
];
function u(i) {
	return (n) => {
		let r = l[n.getDay()];
		return `${i ? "" : "'múlt' "}'${r}' p'-kor'`;
	};
}
var d = {
	lastWeek: u(!1),
	yesterday: "'tegnap' p'-kor'",
	today: "'ma' p'-kor'",
	tomorrow: "'holnap' p'-kor'",
	nextWeek: u(!0),
	other: "P"
}, 
// node_modules/date-fns/locale/hu.js
f = {
	code: "hu",
	formatDistance: s,
	formatLong: c,
	formatRelative: (i, n) => {
		let r = d[i];
		return typeof r == "function" ? r(n) : r;
	},
	localize: {
		ordinalNumber: (i, n) => Number(i) + ".",
		era: r({
			values: {
				narrow: ["ie.", "isz."],
				abbreviated: ["i. e.", "i. sz."],
				wide: ["Krisztus előtt", "időszámításunk szerint"]
			},
			defaultWidth: "wide"
		}),
		quarter: r({
			values: {
				narrow: [
					"1.",
					"2.",
					"3.",
					"4."
				],
				abbreviated: [
					"1. n.év",
					"2. n.év",
					"3. n.év",
					"4. n.év"
				],
				wide: [
					"1. negyedév",
					"2. negyedév",
					"3. negyedév",
					"4. negyedév"
				]
			},
			defaultWidth: "wide",
			argumentCallback: (i) => i - 1,
			formattingValues: {
				narrow: [
					"I.",
					"II.",
					"III.",
					"IV."
				],
				abbreviated: [
					"I. n.év",
					"II. n.év",
					"III. n.év",
					"IV. n.év"
				],
				wide: [
					"I. negyedév",
					"II. negyedév",
					"III. negyedév",
					"IV. negyedév"
				]
			},
			defaultFormattingWidth: "wide"
		}),
		month: r({
			values: {
				narrow: [
					"J",
					"F",
					"M",
					"Á",
					"M",
					"J",
					"J",
					"A",
					"Sz",
					"O",
					"N",
					"D"
				],
				abbreviated: [
					"jan.",
					"febr.",
					"márc.",
					"ápr.",
					"máj.",
					"jún.",
					"júl.",
					"aug.",
					"szept.",
					"okt.",
					"nov.",
					"dec."
				],
				wide: [
					"január",
					"február",
					"március",
					"április",
					"május",
					"június",
					"július",
					"augusztus",
					"szeptember",
					"október",
					"november",
					"december"
				]
			},
			defaultWidth: "wide"
		}),
		day: r({
			values: {
				narrow: [
					"V",
					"H",
					"K",
					"Sz",
					"Cs",
					"P",
					"Sz"
				],
				short: [
					"V",
					"H",
					"K",
					"Sze",
					"Cs",
					"P",
					"Szo"
				],
				abbreviated: [
					"V",
					"H",
					"K",
					"Sze",
					"Cs",
					"P",
					"Szo"
				],
				wide: [
					"vasárnap",
					"hétfő",
					"kedd",
					"szerda",
					"csütörtök",
					"péntek",
					"szombat"
				]
			},
			defaultWidth: "wide"
		}),
		dayPeriod: r({
			values: {
				narrow: {
					am: "de.",
					pm: "du.",
					midnight: "éjfél",
					noon: "dél",
					morning: "reggel",
					afternoon: "du.",
					evening: "este",
					night: "éjjel"
				},
				abbreviated: {
					am: "de.",
					pm: "du.",
					midnight: "éjfél",
					noon: "dél",
					morning: "reggel",
					afternoon: "du.",
					evening: "este",
					night: "éjjel"
				},
				wide: {
					am: "de.",
					pm: "du.",
					midnight: "éjfél",
					noon: "dél",
					morning: "reggel",
					afternoon: "délután",
					evening: "este",
					night: "éjjel"
				}
			},
			defaultWidth: "wide"
		})
	},
	match: {
		ordinalNumber: t({
			matchPattern: /^(\d+)\.?/i,
			parsePattern: /\d+/i,
			valueCallback: (i) => parseInt(i, 10)
		}),
		era: n({
			matchPatterns: {
				narrow: /^(ie\.|isz\.)/i,
				abbreviated: /^(i\.\s?e\.?|b?\s?c\s?e|i\.\s?sz\.?)/i,
				wide: /^(Krisztus előtt|időszámításunk előtt|időszámításunk szerint|i\. sz\.)/i
			},
			defaultMatchWidth: "wide",
			parsePatterns: {
				narrow: [/ie/i, /isz/i],
				abbreviated: [/^(i\.?\s?e\.?|b\s?ce)/i, /^(i\.?\s?sz\.?|c\s?e)/i],
				any: [/előtt/i, /(szerint|i. sz.)/i]
			},
			defaultParseWidth: "any"
		}),
		quarter: n({
			matchPatterns: {
				narrow: /^[1234]\.?/i,
				abbreviated: /^[1234]?\.?\s?n\.év/i,
				wide: /^([1234]|I|II|III|IV)?\.?\s?negyedév/i
			},
			defaultMatchWidth: "wide",
			parsePatterns: { any: [
				/1|I$/i,
				/2|II$/i,
				/3|III/i,
				/4|IV/i
			] },
			defaultParseWidth: "any",
			valueCallback: (i) => i + 1
		}),
		month: n({
			matchPatterns: {
				narrow: /^[jfmaásond]|sz/i,
				abbreviated: /^(jan\.?|febr\.?|márc\.?|ápr\.?|máj\.?|jún\.?|júl\.?|aug\.?|szept\.?|okt\.?|nov\.?|dec\.?)/i,
				wide: /^(január|február|március|április|május|június|július|augusztus|szeptember|október|november|december)/i
			},
			defaultMatchWidth: "wide",
			parsePatterns: {
				narrow: [
					/^j/i,
					/^f/i,
					/^m/i,
					/^a|á/i,
					/^m/i,
					/^j/i,
					/^j/i,
					/^a/i,
					/^s|sz/i,
					/^o/i,
					/^n/i,
					/^d/i
				],
				any: [
					/^ja/i,
					/^f/i,
					/^már/i,
					/^áp/i,
					/^máj/i,
					/^jún/i,
					/^júl/i,
					/^au/i,
					/^s/i,
					/^o/i,
					/^n/i,
					/^d/i
				]
			},
			defaultParseWidth: "any"
		}),
		day: n({
			matchPatterns: {
				narrow: /^([vhkpc]|sz|cs|sz)/i,
				short: /^([vhkp]|sze|cs|szo)/i,
				abbreviated: /^([vhkp]|sze|cs|szo)/i,
				wide: /^(vasárnap|hétfő|kedd|szerda|csütörtök|péntek|szombat)/i
			},
			defaultMatchWidth: "wide",
			parsePatterns: {
				narrow: [
					/^v/i,
					/^h/i,
					/^k/i,
					/^sz/i,
					/^c/i,
					/^p/i,
					/^sz/i
				],
				any: [
					/^v/i,
					/^h/i,
					/^k/i,
					/^sze/i,
					/^c/i,
					/^p/i,
					/^szo/i
				]
			},
			defaultParseWidth: "any"
		}),
		dayPeriod: n({
			matchPatterns: { any: /^((de|du)\.?|éjfél|délután|dél|reggel|este|éjjel)/i },
			defaultMatchWidth: "any",
			parsePatterns: { any: {
				am: /^de\.?/i,
				pm: /^du\.?/i,
				midnight: /^éjf/i,
				noon: /^dé/i,
				morning: /reg/i,
				afternoon: /^délu\.?/i,
				evening: /es/i,
				night: /éjj/i
			} },
			defaultParseWidth: "any"
		})
	},
	options: {
		weekStartsOn: 1,
		firstWeekContainsDate: 4
	}
};
export { f as hu };
