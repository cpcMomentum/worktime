import { i, n, r, t } from "./buildMatchPatternFn-CUwTGu0D.chunk.mjs";
// node_modules/date-fns/locale/ca/_lib/formatDistance.js
var e = {
	lessThanXSeconds: {
		one: "menys d'un segon",
		eleven: "menys d'onze segons",
		other: "menys de {{count}} segons"
	},
	xSeconds: {
		one: "1 segon",
		other: "{{count}} segons"
	},
	halfAMinute: "mig minut",
	lessThanXMinutes: {
		one: "menys d'un minut",
		eleven: "menys d'onze minuts",
		other: "menys de {{count}} minuts"
	},
	xMinutes: {
		one: "1 minut",
		other: "{{count}} minuts"
	},
	aboutXHours: {
		one: "aproximadament una hora",
		other: "aproximadament {{count}} hores"
	},
	xHours: {
		one: "1 hora",
		other: "{{count}} hores"
	},
	xDays: {
		one: "1 dia",
		other: "{{count}} dies"
	},
	aboutXWeeks: {
		one: "aproximadament una setmana",
		other: "aproximadament {{count}} setmanes"
	},
	xWeeks: {
		one: "1 setmana",
		other: "{{count}} setmanes"
	},
	aboutXMonths: {
		one: "aproximadament un mes",
		other: "aproximadament {{count}} mesos"
	},
	xMonths: {
		one: "1 mes",
		other: "{{count}} mesos"
	},
	aboutXYears: {
		one: "aproximadament un any",
		other: "aproximadament {{count}} anys"
	},
	xYears: {
		one: "1 any",
		other: "{{count}} anys"
	},
	overXYears: {
		one: "més d'un any",
		eleven: "més d'onze anys",
		other: "més de {{count}} anys"
	},
	almostXYears: {
		one: "gairebé un any",
		other: "gairebé {{count}} anys"
	}
}, a = (i, n, r) => {
	let t, a = e[i];
	return t = typeof a == "string" ? a : n === 1 ? a.one : n === 11 && a.eleven ? a.eleven : a.other.replace("{{count}}", String(n)), r?.addSuffix ? r.comparison && r.comparison > 0 ? "en " + t : "fa " + t : t;
}, o = {
	date: i({
		formats: {
			full: "EEEE, d 'de' MMMM y",
			long: "d 'de' MMMM y",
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
			full: "{{date}} 'a les' {{time}}",
			long: "{{date}} 'a les' {{time}}",
			medium: "{{date}}, {{time}}",
			short: "{{date}}, {{time}}"
		},
		defaultWidth: "full"
	})
}, 
// node_modules/date-fns/locale/ca/_lib/formatRelative.js
s = {
	lastWeek: "'el' eeee 'passat a la' LT",
	yesterday: "'ahir a la' p",
	today: "'avui a la' p",
	tomorrow: "'demà a la' p",
	nextWeek: "eeee 'a la' p",
	other: "P"
}, c = {
	lastWeek: "'el' eeee 'passat a les' p",
	yesterday: "'ahir a les' p",
	today: "'avui a les' p",
	tomorrow: "'demà a les' p",
	nextWeek: "eeee 'a les' p",
	other: "P"
}, 
// node_modules/date-fns/locale/ca.js
l = {
	code: "ca",
	formatDistance: a,
	formatLong: o,
	formatRelative: (i, n, r, t) => n.getHours() === 1 ? s[i] : c[i],
	localize: {
		ordinalNumber: (i, n) => {
			let r = Number(i), t = r % 100;
			if (t > 20 || t < 10) switch (t % 10) {
				case 1: return r + "r";
				case 2: return r + "n";
				case 3: return r + "r";
				case 4: return r + "t";
			}
			return r + "è";
		},
		era: r({
			values: {
				narrow: ["aC", "dC"],
				abbreviated: ["a. de C.", "d. de C."],
				wide: ["abans de Crist", "després de Crist"]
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
					"T1",
					"T2",
					"T3",
					"T4"
				],
				wide: [
					"1r trimestre",
					"2n trimestre",
					"3r trimestre",
					"4t trimestre"
				]
			},
			defaultWidth: "wide",
			argumentCallback: (i) => i - 1
		}),
		month: r({
			values: {
				narrow: [
					"GN",
					"FB",
					"MÇ",
					"AB",
					"MG",
					"JN",
					"JL",
					"AG",
					"ST",
					"OC",
					"NV",
					"DS"
				],
				abbreviated: [
					"gen.",
					"febr.",
					"març",
					"abr.",
					"maig",
					"juny",
					"jul.",
					"ag.",
					"set.",
					"oct.",
					"nov.",
					"des."
				],
				wide: [
					"gener",
					"febrer",
					"març",
					"abril",
					"maig",
					"juny",
					"juliol",
					"agost",
					"setembre",
					"octubre",
					"novembre",
					"desembre"
				]
			},
			defaultWidth: "wide"
		}),
		day: r({
			values: {
				narrow: [
					"dg.",
					"dl.",
					"dt.",
					"dm.",
					"dj.",
					"dv.",
					"ds."
				],
				short: [
					"dg.",
					"dl.",
					"dt.",
					"dm.",
					"dj.",
					"dv.",
					"ds."
				],
				abbreviated: [
					"dg.",
					"dl.",
					"dt.",
					"dm.",
					"dj.",
					"dv.",
					"ds."
				],
				wide: [
					"diumenge",
					"dilluns",
					"dimarts",
					"dimecres",
					"dijous",
					"divendres",
					"dissabte"
				]
			},
			defaultWidth: "wide"
		}),
		dayPeriod: r({
			values: {
				narrow: {
					am: "am",
					pm: "pm",
					midnight: "mitjanit",
					noon: "migdia",
					morning: "matí",
					afternoon: "tarda",
					evening: "vespre",
					night: "nit"
				},
				abbreviated: {
					am: "a.m.",
					pm: "p.m.",
					midnight: "mitjanit",
					noon: "migdia",
					morning: "matí",
					afternoon: "tarda",
					evening: "vespre",
					night: "nit"
				},
				wide: {
					am: "ante meridiem",
					pm: "post meridiem",
					midnight: "mitjanit",
					noon: "migdia",
					morning: "matí",
					afternoon: "tarda",
					evening: "vespre",
					night: "nit"
				}
			},
			defaultWidth: "wide",
			formattingValues: {
				narrow: {
					am: "am",
					pm: "pm",
					midnight: "de la mitjanit",
					noon: "del migdia",
					morning: "del matí",
					afternoon: "de la tarda",
					evening: "del vespre",
					night: "de la nit"
				},
				abbreviated: {
					am: "AM",
					pm: "PM",
					midnight: "de la mitjanit",
					noon: "del migdia",
					morning: "del matí",
					afternoon: "de la tarda",
					evening: "del vespre",
					night: "de la nit"
				},
				wide: {
					am: "ante meridiem",
					pm: "post meridiem",
					midnight: "de la mitjanit",
					noon: "del migdia",
					morning: "del matí",
					afternoon: "de la tarda",
					evening: "del vespre",
					night: "de la nit"
				}
			},
			defaultFormattingWidth: "wide"
		})
	},
	match: {
		ordinalNumber: t({
			matchPattern: /^(\d+)(è|r|n|r|t)?/i,
			parsePattern: /\d+/i,
			valueCallback: (i) => parseInt(i, 10)
		}),
		era: n({
			matchPatterns: {
				narrow: /^(aC|dC)/i,
				abbreviated: /^(a. de C.|d. de C.)/i,
				wide: /^(abans de Crist|despr[eé]s de Crist)/i
			},
			defaultMatchWidth: "wide",
			parsePatterns: {
				narrow: [/^aC/i, /^dC/i],
				abbreviated: [/^(a. de C.)/i, /^(d. de C.)/i],
				wide: [/^(abans de Crist)/i, /^(despr[eé]s de Crist)/i]
			},
			defaultParseWidth: "wide"
		}),
		quarter: n({
			matchPatterns: {
				narrow: /^[1234]/i,
				abbreviated: /^T[1234]/i,
				wide: /^[1234](è|r|n|r|t)? trimestre/i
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
				narrow: /^(GN|FB|MÇ|AB|MG|JN|JL|AG|ST|OC|NV|DS)/i,
				abbreviated: /^(gen.|febr.|març|abr.|maig|juny|jul.|ag.|set.|oct.|nov.|des.)/i,
				wide: /^(gener|febrer|març|abril|maig|juny|juliol|agost|setembre|octubre|novembre|desembre)/i
			},
			defaultMatchWidth: "wide",
			parsePatterns: {
				narrow: [
					/^GN/i,
					/^FB/i,
					/^MÇ/i,
					/^AB/i,
					/^MG/i,
					/^JN/i,
					/^JL/i,
					/^AG/i,
					/^ST/i,
					/^OC/i,
					/^NV/i,
					/^DS/i
				],
				abbreviated: [
					/^gen./i,
					/^febr./i,
					/^març/i,
					/^abr./i,
					/^maig/i,
					/^juny/i,
					/^jul./i,
					/^ag./i,
					/^set./i,
					/^oct./i,
					/^nov./i,
					/^des./i
				],
				wide: [
					/^gener/i,
					/^febrer/i,
					/^març/i,
					/^abril/i,
					/^maig/i,
					/^juny/i,
					/^juliol/i,
					/^agost/i,
					/^setembre/i,
					/^octubre/i,
					/^novembre/i,
					/^desembre/i
				]
			},
			defaultParseWidth: "wide"
		}),
		day: n({
			matchPatterns: {
				narrow: /^(dg\.|dl\.|dt\.|dm\.|dj\.|dv\.|ds\.)/i,
				short: /^(dg\.|dl\.|dt\.|dm\.|dj\.|dv\.|ds\.)/i,
				abbreviated: /^(dg\.|dl\.|dt\.|dm\.|dj\.|dv\.|ds\.)/i,
				wide: /^(diumenge|dilluns|dimarts|dimecres|dijous|divendres|dissabte)/i
			},
			defaultMatchWidth: "wide",
			parsePatterns: {
				narrow: [
					/^dg./i,
					/^dl./i,
					/^dt./i,
					/^dm./i,
					/^dj./i,
					/^dv./i,
					/^ds./i
				],
				abbreviated: [
					/^dg./i,
					/^dl./i,
					/^dt./i,
					/^dm./i,
					/^dj./i,
					/^dv./i,
					/^ds./i
				],
				wide: [
					/^diumenge/i,
					/^dilluns/i,
					/^dimarts/i,
					/^dimecres/i,
					/^dijous/i,
					/^divendres/i,
					/^disssabte/i
				]
			},
			defaultParseWidth: "wide"
		}),
		dayPeriod: n({
			matchPatterns: {
				narrow: /^(a|p|mn|md|(del|de la) (matí|tarda|vespre|nit))/i,
				abbreviated: /^([ap]\.?\s?m\.?|mitjanit|migdia|(del|de la) (matí|tarda|vespre|nit))/i,
				wide: /^(ante meridiem|post meridiem|mitjanit|migdia|(del|de la) (matí|tarda|vespre|nit))/i
			},
			defaultMatchWidth: "wide",
			parsePatterns: { any: {
				am: /^a/i,
				pm: /^p/i,
				midnight: /^mitjanit/i,
				noon: /^migdia/i,
				morning: /matí/i,
				afternoon: /tarda/i,
				evening: /vespre/i,
				night: /nit/i
			} },
			defaultParseWidth: "any"
		})
	},
	options: {
		weekStartsOn: 1,
		firstWeekContainsDate: 4
	}
};
export { l as ca };
