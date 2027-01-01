import { i, n, r, t } from "./buildMatchPatternFn-CUwTGu0D.chunk.mjs";
// node_modules/date-fns/locale/gd/_lib/formatDistance.js
var e = {
	lessThanXSeconds: {
		one: "nas lugha na diog",
		other: "nas lugha na {{count}} diogan"
	},
	xSeconds: {
		one: "1 diog",
		two: "2 dhiog",
		twenty: "20 diog",
		other: "{{count}} diogan"
	},
	halfAMinute: "leth mhionaid",
	lessThanXMinutes: {
		one: "nas lugha na mionaid",
		other: "nas lugha na {{count}} mionaidean"
	},
	xMinutes: {
		one: "1 mionaid",
		two: "2 mhionaid",
		twenty: "20 mionaid",
		other: "{{count}} mionaidean"
	},
	aboutXHours: {
		one: "mu uair de thìde",
		other: "mu {{count}} uairean de thìde"
	},
	xHours: {
		one: "1 uair de thìde",
		two: "2 uair de thìde",
		twenty: "20 uair de thìde",
		other: "{{count}} uairean de thìde"
	},
	xDays: {
		one: "1 là",
		other: "{{count}} là"
	},
	aboutXWeeks: {
		one: "mu 1 seachdain",
		other: "mu {{count}} seachdainean"
	},
	xWeeks: {
		one: "1 seachdain",
		other: "{{count}} seachdainean"
	},
	aboutXMonths: {
		one: "mu mhìos",
		other: "mu {{count}} mìosan"
	},
	xMonths: {
		one: "1 mìos",
		other: "{{count}} mìosan"
	},
	aboutXYears: {
		one: "mu bhliadhna",
		other: "mu {{count}} bliadhnaichean"
	},
	xYears: {
		one: "1 bhliadhna",
		other: "{{count}} bliadhna"
	},
	overXYears: {
		one: "còrr is bliadhna",
		other: "còrr is {{count}} bliadhnaichean"
	},
	almostXYears: {
		one: "cha mhòr bliadhna",
		other: "cha mhòr {{count}} bliadhnaichean"
	}
}, a = (i, n, r) => {
	let t, a = e[i];
	return t = typeof a == "string" ? a : n === 1 ? a.one : n === 2 && a.two ? a.two : n === 20 && a.twenty ? a.twenty : a.other.replace("{{count}}", String(n)), r?.addSuffix ? r.comparison && r.comparison > 0 ? "ann an " + t : "o chionn " + t : t;
}, o = {
	date: i({
		formats: {
			full: "EEEE, MMMM do, y",
			long: "MMMM do, y",
			medium: "MMM d, y",
			short: "MM/dd/yyyy"
		},
		defaultWidth: "full"
	}),
	time: i({
		formats: {
			full: "h:mm:ss a zzzz",
			long: "h:mm:ss a z",
			medium: "h:mm:ss a",
			short: "h:mm a"
		},
		defaultWidth: "full"
	}),
	dateTime: i({
		formats: {
			full: "{{date}} 'aig' {{time}}",
			long: "{{date}} 'aig' {{time}}",
			medium: "{{date}}, {{time}}",
			short: "{{date}}, {{time}}"
		},
		defaultWidth: "full"
	})
}, 
// node_modules/date-fns/locale/gd/_lib/formatRelative.js
s = {
	lastWeek: "'mu dheireadh' eeee 'aig' p",
	yesterday: "'an-dè aig' p",
	today: "'an-diugh aig' p",
	tomorrow: "'a-màireach aig' p",
	nextWeek: "eeee 'aig' p",
	other: "P"
}, 
// node_modules/date-fns/locale/gd.js
c = {
	code: "gd",
	formatDistance: a,
	formatLong: o,
	formatRelative: (i, n, r, t) => s[i],
	localize: {
		ordinalNumber: (i) => {
			let n = Number(i), r = n % 100;
			if (r > 20 || r < 10) switch (r % 10) {
				case 1: return n + "d";
				case 2: return n + "na";
			}
			return r === 12 ? n + "na" : n + "mh";
		},
		era: r({
			values: {
				narrow: ["R", "A"],
				abbreviated: ["RC", "AD"],
				wide: ["ro Chrìosta", "anno domini"]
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
					"C1",
					"C2",
					"C3",
					"C4"
				],
				wide: [
					"a' chiad chairteal",
					"an dàrna cairteal",
					"an treas cairteal",
					"an ceathramh cairteal"
				]
			},
			defaultWidth: "wide",
			argumentCallback: (i) => i - 1
		}),
		month: r({
			values: {
				narrow: [
					"F",
					"G",
					"M",
					"G",
					"C",
					"Ò",
					"I",
					"L",
					"S",
					"D",
					"S",
					"D"
				],
				abbreviated: [
					"Faoi",
					"Gear",
					"Màrt",
					"Gibl",
					"Cèit",
					"Ògmh",
					"Iuch",
					"Lùn",
					"Sult",
					"Dàmh",
					"Samh",
					"Dùbh"
				],
				wide: [
					"Am Faoilleach",
					"An Gearran",
					"Am Màrt",
					"An Giblean",
					"An Cèitean",
					"An t-Ògmhios",
					"An t-Iuchar",
					"An Lùnastal",
					"An t-Sultain",
					"An Dàmhair",
					"An t-Samhain",
					"An Dùbhlachd"
				]
			},
			defaultWidth: "wide"
		}),
		day: r({
			values: {
				narrow: [
					"D",
					"L",
					"M",
					"C",
					"A",
					"H",
					"S"
				],
				short: [
					"Dò",
					"Lu",
					"Mà",
					"Ci",
					"Ar",
					"Ha",
					"Sa"
				],
				abbreviated: [
					"Did",
					"Dil",
					"Dim",
					"Dic",
					"Dia",
					"Dih",
					"Dis"
				],
				wide: [
					"Didòmhnaich",
					"Diluain",
					"Dimàirt",
					"Diciadain",
					"Diardaoin",
					"Dihaoine",
					"Disathairne"
				]
			},
			defaultWidth: "wide"
		}),
		dayPeriod: r({
			values: {
				narrow: {
					am: "m",
					pm: "f",
					midnight: "m.o.",
					noon: "m.l.",
					morning: "madainn",
					afternoon: "feasgar",
					evening: "feasgar",
					night: "oidhche"
				},
				abbreviated: {
					am: "M.",
					pm: "F.",
					midnight: "meadhan oidhche",
					noon: "meadhan là",
					morning: "madainn",
					afternoon: "feasgar",
					evening: "feasgar",
					night: "oidhche"
				},
				wide: {
					am: "m.",
					pm: "f.",
					midnight: "meadhan oidhche",
					noon: "meadhan là",
					morning: "madainn",
					afternoon: "feasgar",
					evening: "feasgar",
					night: "oidhche"
				}
			},
			defaultWidth: "wide",
			formattingValues: {
				narrow: {
					am: "m",
					pm: "f",
					midnight: "m.o.",
					noon: "m.l.",
					morning: "sa mhadainn",
					afternoon: "feasgar",
					evening: "feasgar",
					night: "air an oidhche"
				},
				abbreviated: {
					am: "M.",
					pm: "F.",
					midnight: "meadhan oidhche",
					noon: "meadhan là",
					morning: "sa mhadainn",
					afternoon: "feasgar",
					evening: "feasgar",
					night: "air an oidhche"
				},
				wide: {
					am: "m.",
					pm: "f.",
					midnight: "meadhan oidhche",
					noon: "meadhan là",
					morning: "sa mhadainn",
					afternoon: "feasgar",
					evening: "feasgar",
					night: "air an oidhche"
				}
			},
			defaultFormattingWidth: "wide"
		})
	},
	match: {
		ordinalNumber: t({
			matchPattern: /^(\d+)(d|na|tr|mh)?/i,
			parsePattern: /\d+/i,
			valueCallback: (i) => parseInt(i, 10)
		}),
		era: n({
			matchPatterns: {
				narrow: /^(r|a)/i,
				abbreviated: /^(r\.?\s?c\.?|r\.?\s?a\.?\s?c\.?|a\.?\s?d\.?|a\.?\s?c\.?)/i,
				wide: /^(ro Chrìosta|ron aois choitchinn|anno domini|aois choitcheann)/i
			},
			defaultMatchWidth: "wide",
			parsePatterns: { any: [/^b/i, /^(a|c)/i] },
			defaultParseWidth: "any"
		}),
		quarter: n({
			matchPatterns: {
				narrow: /^[1234]/i,
				abbreviated: /^c[1234]/i,
				wide: /^[1234](cd|na|tr|mh)? cairteal/i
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
				narrow: /^[fgmcòilsd]/i,
				abbreviated: /^(faoi|gear|màrt|gibl|cèit|ògmh|iuch|lùn|sult|dàmh|samh|dùbh)/i,
				wide: /^(am faoilleach|an gearran|am màrt|an giblean|an cèitean|an t-Ògmhios|an t-Iuchar|an lùnastal|an t-Sultain|an dàmhair|an t-Samhain|an dùbhlachd)/i
			},
			defaultMatchWidth: "wide",
			parsePatterns: {
				narrow: [
					/^f/i,
					/^g/i,
					/^m/i,
					/^g/i,
					/^c/i,
					/^ò/i,
					/^i/i,
					/^l/i,
					/^s/i,
					/^d/i,
					/^s/i,
					/^d/i
				],
				any: [
					/^fa/i,
					/^ge/i,
					/^mà/i,
					/^gi/i,
					/^c/i,
					/^ò/i,
					/^i/i,
					/^l/i,
					/^su/i,
					/^d/i,
					/^sa/i,
					/^d/i
				]
			},
			defaultParseWidth: "any"
		}),
		day: n({
			matchPatterns: {
				narrow: /^[dlmcahs]/i,
				short: /^(dò|lu|mà|ci|ar|ha|sa)/i,
				abbreviated: /^(did|dil|dim|dic|dia|dih|dis)/i,
				wide: /^(didòmhnaich|diluain|dimàirt|diciadain|diardaoin|dihaoine|disathairne)/i
			},
			defaultMatchWidth: "wide",
			parsePatterns: {
				narrow: [
					/^d/i,
					/^l/i,
					/^m/i,
					/^c/i,
					/^a/i,
					/^h/i,
					/^s/i
				],
				any: [
					/^d/i,
					/^l/i,
					/^m/i,
					/^c/i,
					/^a/i,
					/^h/i,
					/^s/i
				]
			},
			defaultParseWidth: "any"
		}),
		dayPeriod: n({
			matchPatterns: {
				narrow: /^(a|p|mi|n|(san|aig) (madainn|feasgar|feasgar|oidhche))/i,
				any: /^([ap]\.?\s?m\.?|meadhan oidhche|meadhan là|(san|aig) (madainn|feasgar|feasgar|oidhche))/i
			},
			defaultMatchWidth: "any",
			parsePatterns: { any: {
				am: /^m/i,
				pm: /^f/i,
				midnight: /^meadhan oidhche/i,
				noon: /^meadhan là/i,
				morning: /sa mhadainn/i,
				afternoon: /feasgar/i,
				evening: /feasgar/i,
				night: /air an oidhche/i
			} },
			defaultParseWidth: "any"
		})
	},
	options: {
		weekStartsOn: 0,
		firstWeekContainsDate: 1
	}
};
export { c as gd };
