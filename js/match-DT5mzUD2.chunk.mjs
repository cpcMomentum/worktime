import { n as e, r, t } from "./buildMatchPatternFn-CUwTGu0D.chunk.mjs";
// node_modules/date-fns/locale/fr/_lib/formatDistance.js
var n = {
	lessThanXSeconds: {
		one: "moins d’une seconde",
		other: "moins de {{count}} secondes"
	},
	xSeconds: {
		one: "1 seconde",
		other: "{{count}} secondes"
	},
	halfAMinute: "30 secondes",
	lessThanXMinutes: {
		one: "moins d’une minute",
		other: "moins de {{count}} minutes"
	},
	xMinutes: {
		one: "1 minute",
		other: "{{count}} minutes"
	},
	aboutXHours: {
		one: "environ 1 heure",
		other: "environ {{count}} heures"
	},
	xHours: {
		one: "1 heure",
		other: "{{count}} heures"
	},
	xDays: {
		one: "1 jour",
		other: "{{count}} jours"
	},
	aboutXWeeks: {
		one: "environ 1 semaine",
		other: "environ {{count}} semaines"
	},
	xWeeks: {
		one: "1 semaine",
		other: "{{count}} semaines"
	},
	aboutXMonths: {
		one: "environ 1 mois",
		other: "environ {{count}} mois"
	},
	xMonths: {
		one: "1 mois",
		other: "{{count}} mois"
	},
	aboutXYears: {
		one: "environ 1 an",
		other: "environ {{count}} ans"
	},
	xYears: {
		one: "1 an",
		other: "{{count}} ans"
	},
	overXYears: {
		one: "plus d’un an",
		other: "plus de {{count}} ans"
	},
	almostXYears: {
		one: "presqu’un an",
		other: "presque {{count}} ans"
	}
}, i = (e, r, t) => {
	let i, a = n[e];
	return i = typeof a == "string" ? a : r === 1 ? a.one : a.other.replace("{{count}}", String(r)), t?.addSuffix ? t.comparison && t.comparison > 0 ? "dans " + i : "il y a " + i : i;
}, 
// node_modules/date-fns/locale/fr/_lib/localize.js
a = {
	narrow: ["av. J.-C", "ap. J.-C"],
	abbreviated: ["av. J.-C", "ap. J.-C"],
	wide: ["avant Jésus-Christ", "après Jésus-Christ"]
}, o = {
	narrow: [
		"T1",
		"T2",
		"T3",
		"T4"
	],
	abbreviated: [
		"1er trim.",
		"2ème trim.",
		"3ème trim.",
		"4ème trim."
	],
	wide: [
		"1er trimestre",
		"2ème trimestre",
		"3ème trimestre",
		"4ème trimestre"
	]
}, s = {
	narrow: [
		"J",
		"F",
		"M",
		"A",
		"M",
		"J",
		"J",
		"A",
		"S",
		"O",
		"N",
		"D"
	],
	abbreviated: [
		"janv.",
		"févr.",
		"mars",
		"avr.",
		"mai",
		"juin",
		"juil.",
		"août",
		"sept.",
		"oct.",
		"nov.",
		"déc."
	],
	wide: [
		"janvier",
		"février",
		"mars",
		"avril",
		"mai",
		"juin",
		"juillet",
		"août",
		"septembre",
		"octobre",
		"novembre",
		"décembre"
	]
}, c = {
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
		"lu",
		"ma",
		"me",
		"je",
		"ve",
		"sa"
	],
	abbreviated: [
		"dim.",
		"lun.",
		"mar.",
		"mer.",
		"jeu.",
		"ven.",
		"sam."
	],
	wide: [
		"dimanche",
		"lundi",
		"mardi",
		"mercredi",
		"jeudi",
		"vendredi",
		"samedi"
	]
}, l = {
	narrow: {
		am: "AM",
		pm: "PM",
		midnight: "minuit",
		noon: "midi",
		morning: "mat.",
		afternoon: "ap.m.",
		evening: "soir",
		night: "mat."
	},
	abbreviated: {
		am: "AM",
		pm: "PM",
		midnight: "minuit",
		noon: "midi",
		morning: "matin",
		afternoon: "après-midi",
		evening: "soir",
		night: "matin"
	},
	wide: {
		am: "AM",
		pm: "PM",
		midnight: "minuit",
		noon: "midi",
		morning: "du matin",
		afternoon: "de l’après-midi",
		evening: "du soir",
		night: "du matin"
	}
}, u = (e, r) => {
	let t = Number(e), n = r?.unit;
	if (t === 0) return "0";
	let i = [
		"year",
		"week",
		"hour",
		"minute",
		"second"
	], a;
	return a = t === 1 ? n && i.includes(n) ? "ère" : "er" : "ème", t + a;
}, d = ["MMM", "MMMM"], f = {
	preprocessor: (e, r) => e.getDate() === 1 || !r.some((e) => e.isToken && d.includes(e.value)) ? r : r.map((e) => e.isToken && e.value === "do" ? {
		isToken: !0,
		value: "d"
	} : e),
	ordinalNumber: u,
	era: r({
		values: a,
		defaultWidth: "wide"
	}),
	quarter: r({
		values: o,
		defaultWidth: "wide",
		argumentCallback: (e) => e - 1
	}),
	month: r({
		values: s,
		defaultWidth: "wide"
	}),
	day: r({
		values: c,
		defaultWidth: "wide"
	}),
	dayPeriod: r({
		values: l,
		defaultWidth: "wide"
	})
}, p = {
	ordinalNumber: t({
		matchPattern: /^(\d+)(ième|ère|ème|er|e)?/i,
		parsePattern: /\d+/i,
		valueCallback: (e) => parseInt(e)
	}),
	era: e({
		matchPatterns: {
			narrow: /^(av\.J\.C|ap\.J\.C|ap\.J\.-C)/i,
			abbreviated: /^(av\.J\.-C|av\.J-C|apr\.J\.-C|apr\.J-C|ap\.J-C)/i,
			wide: /^(avant Jésus-Christ|après Jésus-Christ)/i
		},
		defaultMatchWidth: "wide",
		parsePatterns: { any: [/^av/i, /^ap/i] },
		defaultParseWidth: "any"
	}),
	quarter: e({
		matchPatterns: {
			narrow: /^T?[1234]/i,
			abbreviated: /^[1234](er|ème|e)? trim\.?/i,
			wide: /^[1234](er|ème|e)? trimestre/i
		},
		defaultMatchWidth: "wide",
		parsePatterns: { any: [
			/1/i,
			/2/i,
			/3/i,
			/4/i
		] },
		defaultParseWidth: "any",
		valueCallback: (e) => e + 1
	}),
	month: e({
		matchPatterns: {
			narrow: /^[jfmasond]/i,
			abbreviated: /^(janv|févr|mars|avr|mai|juin|juill|juil|août|sept|oct|nov|déc)\.?/i,
			wide: /^(janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre)/i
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
				/^a/i,
				/^s/i,
				/^o/i,
				/^n/i,
				/^d/i
			],
			any: [
				/^ja/i,
				/^f/i,
				/^mar/i,
				/^av/i,
				/^ma/i,
				/^juin/i,
				/^juil/i,
				/^ao/i,
				/^s/i,
				/^o/i,
				/^n/i,
				/^d/i
			]
		},
		defaultParseWidth: "any"
	}),
	day: e({
		matchPatterns: {
			narrow: /^[lmjvsd]/i,
			short: /^(di|lu|ma|me|je|ve|sa)/i,
			abbreviated: /^(dim|lun|mar|mer|jeu|ven|sam)\.?/i,
			wide: /^(dimanche|lundi|mardi|mercredi|jeudi|vendredi|samedi)/i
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
				/^lu/i,
				/^ma/i,
				/^me/i,
				/^je/i,
				/^ve/i,
				/^sa/i
			]
		},
		defaultParseWidth: "any"
	}),
	dayPeriod: e({
		matchPatterns: {
			narrow: /^(a|p|minuit|midi|mat\.?|ap\.?m\.?|soir|nuit)/i,
			any: /^([ap]\.?\s?m\.?|du matin|de l'après[-\s]midi|du soir|de la nuit)/i
		},
		defaultMatchWidth: "any",
		parsePatterns: { any: {
			am: /^a/i,
			pm: /^p/i,
			midnight: /^min/i,
			noon: /^mid/i,
			morning: /mat/i,
			afternoon: /ap/i,
			evening: /soir/i,
			night: /nuit/i
		} },
		defaultParseWidth: "any"
	})
};
export { f as n, i as r, p as t };
