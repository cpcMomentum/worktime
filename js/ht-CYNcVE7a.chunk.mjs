import { i, n, r, t } from "./buildMatchPatternFn-CUwTGu0D.chunk.mjs";
// node_modules/date-fns/locale/ht/_lib/formatDistance.js
var e = {
	lessThanXSeconds: {
		one: "mwens pase yon segond",
		other: "mwens pase {{count}} segond"
	},
	xSeconds: {
		one: "1 segond",
		other: "{{count}} segond"
	},
	halfAMinute: "30 segond",
	lessThanXMinutes: {
		one: "mwens pase yon minit",
		other: "mwens pase {{count}} minit"
	},
	xMinutes: {
		one: "1 minit",
		other: "{{count}} minit"
	},
	aboutXHours: {
		one: "anviwon inè",
		other: "anviwon {{count}} è"
	},
	xHours: {
		one: "1 lè",
		other: "{{count}} lè"
	},
	xDays: {
		one: "1 jou",
		other: "{{count}} jou"
	},
	aboutXWeeks: {
		one: "anviwon 1 semèn",
		other: "anviwon {{count}} semèn"
	},
	xWeeks: {
		one: "1 semèn",
		other: "{{count}} semèn"
	},
	aboutXMonths: {
		one: "anviwon 1 mwa",
		other: "anviwon {{count}} mwa"
	},
	xMonths: {
		one: "1 mwa",
		other: "{{count}} mwa"
	},
	aboutXYears: {
		one: "anviwon 1 an",
		other: "anviwon {{count}} an"
	},
	xYears: {
		one: "1 an",
		other: "{{count}} an"
	},
	overXYears: {
		one: "plis pase 1 an",
		other: "plis pase {{count}} an"
	},
	almostXYears: {
		one: "prèske 1 an",
		other: "prèske {{count}} an"
	}
}, a = (i, n, r) => {
	let t, a = e[i];
	return t = typeof a == "string" ? a : n === 1 ? a.one : a.other.replace("{{count}}", String(n)), r?.addSuffix ? r.comparison && r.comparison > 0 ? "nan " + t : "sa fè " + t : t;
}, o = {
	date: i({
		formats: {
			full: "EEEE d MMMM y",
			long: "d MMMM y",
			medium: "d MMM y",
			short: "dd/MM/y"
		},
		defaultWidth: "full"
	}),
	time: i({
		formats: {
			full: "HH:mm:ss zzzz",
			long: "HH:mm:ss z",
			medium: "HH:mm:ss",
			short: "HH:mm"
		},
		defaultWidth: "full"
	}),
	dateTime: i({
		formats: {
			full: "{{date}} 'nan lè' {{time}}",
			long: "{{date}} 'nan lè' {{time}}",
			medium: "{{date}}, {{time}}",
			short: "{{date}}, {{time}}"
		},
		defaultWidth: "full"
	})
}, 
// node_modules/date-fns/locale/ht/_lib/formatRelative.js
s = {
	lastWeek: "eeee 'pase nan lè' p",
	yesterday: "'yè nan lè' p",
	today: "'jodi a' p",
	tomorrow: "'demen nan lè' p'",
	nextWeek: "eeee 'pwochen nan lè' p",
	other: "P"
}, 
// node_modules/date-fns/locale/ht.js
c = {
	code: "ht",
	formatDistance: a,
	formatLong: o,
	formatRelative: (i, n, r, t) => s[i],
	localize: {
		ordinalNumber: (i, n) => {
			let r = Number(i);
			return r === 0 ? String(r) : r + (r === 1 ? "ye" : "yèm");
		},
		era: r({
			values: {
				narrow: ["av. J.-K", "ap. J.-K"],
				abbreviated: ["av. J.-K", "ap. J.-K"],
				wide: ["anvan Jezi Kris", "apre Jezi Kris"]
			},
			defaultWidth: "wide"
		}),
		quarter: r({
			values: {
				narrow: [
					"T1",
					"T2",
					"T3",
					"T4"
				],
				abbreviated: [
					"1ye trim.",
					"2yèm trim.",
					"3yèm trim.",
					"4yèm trim."
				],
				wide: [
					"1ye trimès",
					"2yèm trimès",
					"3yèm trimès",
					"4yèm trimès"
				]
			},
			defaultWidth: "wide",
			argumentCallback: (i) => i - 1
		}),
		month: r({
			values: {
				narrow: [
					"J",
					"F",
					"M",
					"A",
					"M",
					"J",
					"J",
					"O",
					"S",
					"O",
					"N",
					"D"
				],
				abbreviated: [
					"janv.",
					"fevr.",
					"mas",
					"avr.",
					"me",
					"jen",
					"jiyè",
					"out",
					"sept.",
					"okt.",
					"nov.",
					"des."
				],
				wide: [
					"janvye",
					"fevrye",
					"mas",
					"avril",
					"me",
					"jen",
					"jiyè",
					"out",
					"septanm",
					"oktòb",
					"novanm",
					"desanm"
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
					"M",
					"J",
					"V",
					"S"
				],
				short: [
					"di",
					"le",
					"ma",
					"mè",
					"je",
					"va",
					"sa"
				],
				abbreviated: [
					"dim.",
					"len.",
					"mad.",
					"mèk.",
					"jed.",
					"van.",
					"sam."
				],
				wide: [
					"dimanch",
					"lendi",
					"madi",
					"mèkredi",
					"jedi",
					"vandredi",
					"samdi"
				]
			},
			defaultWidth: "wide"
		}),
		dayPeriod: r({
			values: {
				narrow: {
					am: "AM",
					pm: "PM",
					midnight: "minwit",
					noon: "midi",
					morning: "mat.",
					afternoon: "ap.m.",
					evening: "swa",
					night: "mat."
				},
				abbreviated: {
					am: "AM",
					pm: "PM",
					midnight: "minwit",
					noon: "midi",
					morning: "maten",
					afternoon: "aprèmidi",
					evening: "swa",
					night: "maten"
				},
				wide: {
					am: "AM",
					pm: "PM",
					midnight: "minwit",
					noon: "midi",
					morning: "nan maten",
					afternoon: "nan aprèmidi",
					evening: "nan aswè",
					night: "nan maten"
				}
			},
			defaultWidth: "wide"
		})
	},
	match: {
		ordinalNumber: t({
			matchPattern: /^(\d+)(ye|yèm)?/i,
			parsePattern: /\d+/i,
			valueCallback: (i) => parseInt(i, 10)
		}),
		era: n({
			matchPatterns: {
				narrow: /^(av\.J\.K|ap\.J\.K|ap\.J\.-K)/i,
				abbreviated: /^(av\.J\.-K|av\.J-K|apr\.J\.-K|apr\.J-K|ap\.J-K)/i,
				wide: /^(avan Jezi Kris|apre Jezi Kris)/i
			},
			defaultMatchWidth: "wide",
			parsePatterns: { any: [/^av/i, /^ap/i] },
			defaultParseWidth: "any"
		}),
		quarter: n({
			matchPatterns: {
				narrow: /^[1234]/i,
				abbreviated: /^t[1234]/i,
				wide: /^[1234](ye|yèm)? trimès/i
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
				narrow: /^[jfmasond]/i,
				abbreviated: /^(janv|fevr|mas|avr|me|jen|jiyè|out|sept|okt|nov|des)\.?/i,
				wide: /^(janvye|fevrye|mas|avril|me|jen|jiyè|out|septanm|oktòb|novanm|desanm)/i
			},
			defaultMatchWidth: "wide",
			parsePatterns: {
				narrow: [
					/^j/i,
					/^f/i,
					/^m/i,
					/^a/i,
					/^m/i,
					/^j/i,
					/^j/i,
					/^o/i,
					/^s/i,
					/^o/i,
					/^n/i,
					/^d/i
				],
				any: [
					/^ja/i,
					/^f/i,
					/^ma/i,
					/^av/i,
					/^me/i,
					/^je/i,
					/^ji/i,
					/^ou/i,
					/^s/i,
					/^ok/i,
					/^n/i,
					/^d/i
				]
			},
			defaultParseWidth: "any"
		}),
		day: n({
			matchPatterns: {
				narrow: /^[lmjvsd]/i,
				short: /^(di|le|ma|me|je|va|sa)/i,
				abbreviated: /^(dim|len|mad|mèk|jed|van|sam)\.?/i,
				wide: /^(dimanch|lendi|madi|mèkredi|jedi|vandredi|samdi)/i
			},
			defaultMatchWidth: "wide",
			parsePatterns: {
				narrow: [
					/^d/i,
					/^l/i,
					/^m/i,
					/^m/i,
					/^j/i,
					/^v/i,
					/^s/i
				],
				any: [
					/^di/i,
					/^le/i,
					/^ma/i,
					/^mè/i,
					/^je/i,
					/^va/i,
					/^sa/i
				]
			},
			defaultParseWidth: "any"
		}),
		dayPeriod: n({
			matchPatterns: {
				narrow: /^(a|p|minwit|midi|mat\.?|ap\.?m\.?|swa)/i,
				any: /^([ap]\.?\s?m\.?|nan maten|nan aprèmidi|nan aswè)/i
			},
			defaultMatchWidth: "any",
			parsePatterns: { any: {
				am: /^a/i,
				pm: /^p/i,
				midnight: /^min/i,
				noon: /^mid/i,
				morning: /mat/i,
				afternoon: /ap/i,
				evening: /sw/i,
				night: /nwit/i
			} },
			defaultParseWidth: "any"
		})
	},
	options: {
		weekStartsOn: 1,
		firstWeekContainsDate: 4
	}
};
export { c as ht };
