import { i as e, n, r, t } from "./buildMatchPatternFn-CUwTGu0D.chunk.mjs";
import { t as i } from "./isSameWeek-BkSvf-jy.chunk.mjs";
// node_modules/date-fns/locale/pl/_lib/formatDistance.js
var a = {
	lessThanXSeconds: {
		one: {
			regular: "mniej niż sekunda",
			past: "mniej niż sekundę",
			future: "mniej niż sekundę"
		},
		twoFour: "mniej niż {{count}} sekundy",
		other: "mniej niż {{count}} sekund"
	},
	xSeconds: {
		one: {
			regular: "sekunda",
			past: "sekundę",
			future: "sekundę"
		},
		twoFour: "{{count}} sekundy",
		other: "{{count}} sekund"
	},
	halfAMinute: {
		one: "pół minuty",
		twoFour: "pół minuty",
		other: "pół minuty"
	},
	lessThanXMinutes: {
		one: {
			regular: "mniej niż minuta",
			past: "mniej niż minutę",
			future: "mniej niż minutę"
		},
		twoFour: "mniej niż {{count}} minuty",
		other: "mniej niż {{count}} minut"
	},
	xMinutes: {
		one: {
			regular: "minuta",
			past: "minutę",
			future: "minutę"
		},
		twoFour: "{{count}} minuty",
		other: "{{count}} minut"
	},
	aboutXHours: {
		one: {
			regular: "około godziny",
			past: "około godziny",
			future: "około godzinę"
		},
		twoFour: "około {{count}} godziny",
		other: "około {{count}} godzin"
	},
	xHours: {
		one: {
			regular: "godzina",
			past: "godzinę",
			future: "godzinę"
		},
		twoFour: "{{count}} godziny",
		other: "{{count}} godzin"
	},
	xDays: {
		one: {
			regular: "dzień",
			past: "dzień",
			future: "1 dzień"
		},
		twoFour: "{{count}} dni",
		other: "{{count}} dni"
	},
	aboutXWeeks: {
		one: "około tygodnia",
		twoFour: "około {{count}} tygodni",
		other: "około {{count}} tygodni"
	},
	xWeeks: {
		one: "tydzień",
		twoFour: "{{count}} tygodnie",
		other: "{{count}} tygodni"
	},
	aboutXMonths: {
		one: "około miesiąc",
		twoFour: "około {{count}} miesiące",
		other: "około {{count}} miesięcy"
	},
	xMonths: {
		one: "miesiąc",
		twoFour: "{{count}} miesiące",
		other: "{{count}} miesięcy"
	},
	aboutXYears: {
		one: "około rok",
		twoFour: "około {{count}} lata",
		other: "około {{count}} lat"
	},
	xYears: {
		one: "rok",
		twoFour: "{{count}} lata",
		other: "{{count}} lat"
	},
	overXYears: {
		one: "ponad rok",
		twoFour: "ponad {{count}} lata",
		other: "ponad {{count}} lat"
	},
	almostXYears: {
		one: "prawie rok",
		twoFour: "prawie {{count}} lata",
		other: "prawie {{count}} lat"
	}
};
function o(e, n, r) {
	let t = function(e, n) {
		if (n === 1) return e.one;
		let r = n % 100;
		if (r <= 20 && r > 10) return e.other;
		let t = r % 10;
		return t >= 2 && t <= 4 ? e.twoFour : e.other;
	}(e, n);
	return (typeof t == "string" ? t : t[r]).replace("{{count}}", String(n));
}
var s = (e, n, r) => {
	let t = a[e];
	return r?.addSuffix ? r.comparison && r.comparison > 0 ? "za " + o(t, n, "future") : o(t, n, "past") + " temu" : o(t, n, "regular");
}, c = {
	date: e({
		formats: {
			full: "EEEE, do MMMM y",
			long: "do MMMM y",
			medium: "do MMM y",
			short: "dd.MM.y"
		},
		defaultWidth: "full"
	}),
	time: e({
		formats: {
			full: "HH:mm:ss zzzz",
			long: "HH:mm:ss z",
			medium: "HH:mm:ss",
			short: "HH:mm"
		},
		defaultWidth: "full"
	}),
	dateTime: e({
		formats: {
			full: "{{date}} {{time}}",
			long: "{{date}} {{time}}",
			medium: "{{date}}, {{time}}",
			short: "{{date}}, {{time}}"
		},
		defaultWidth: "full"
	})
}, 
// node_modules/date-fns/locale/pl/_lib/formatRelative.js
l = {
	masculine: "ostatni",
	feminine: "ostatnia"
}, u = {
	masculine: "ten",
	feminine: "ta"
}, d = {
	masculine: "następny",
	feminine: "następna"
}, f = {
	0: "feminine",
	1: "masculine",
	2: "masculine",
	3: "feminine",
	4: "masculine",
	5: "masculine",
	6: "feminine"
};
function p(e, n, r, t) {
	let a;
	if (i(n, r, t)) a = u;
	else if (e === "lastWeek") a = l;
	else if (e === "nextWeek") a = d;
	else throw Error(`Cannot determine adjectives for token ${e}`);
	let o = f[n.getDay()];
	return `'${a[o]}' eeee 'o' p`;
}
var m = {
	lastWeek: p,
	yesterday: "'wczoraj o' p",
	today: "'dzisiaj o' p",
	tomorrow: "'jutro o' p",
	nextWeek: p,
	other: "P"
}, 
// node_modules/date-fns/locale/pl.js
h = {
	code: "pl",
	formatDistance: s,
	formatLong: c,
	formatRelative: (e, n, r, t) => {
		let i = m[e];
		return typeof i == "function" ? i(e, n, r, t) : i;
	},
	localize: {
		ordinalNumber: (e, n) => String(e),
		era: r({
			values: {
				narrow: ["p.n.e.", "n.e."],
				abbreviated: ["p.n.e.", "n.e."],
				wide: ["przed naszą erą", "naszej ery"]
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
					"I kw.",
					"II kw.",
					"III kw.",
					"IV kw."
				],
				wide: [
					"I kwartał",
					"II kwartał",
					"III kwartał",
					"IV kwartał"
				]
			},
			defaultWidth: "wide",
			argumentCallback: (e) => e - 1
		}),
		month: r({
			values: {
				narrow: [
					"S",
					"L",
					"M",
					"K",
					"M",
					"C",
					"L",
					"S",
					"W",
					"P",
					"L",
					"G"
				],
				abbreviated: [
					"sty",
					"lut",
					"mar",
					"kwi",
					"maj",
					"cze",
					"lip",
					"sie",
					"wrz",
					"paź",
					"lis",
					"gru"
				],
				wide: [
					"styczeń",
					"luty",
					"marzec",
					"kwiecień",
					"maj",
					"czerwiec",
					"lipiec",
					"sierpień",
					"wrzesień",
					"październik",
					"listopad",
					"grudzień"
				]
			},
			defaultWidth: "wide",
			formattingValues: {
				narrow: [
					"s",
					"l",
					"m",
					"k",
					"m",
					"c",
					"l",
					"s",
					"w",
					"p",
					"l",
					"g"
				],
				abbreviated: [
					"sty",
					"lut",
					"mar",
					"kwi",
					"maj",
					"cze",
					"lip",
					"sie",
					"wrz",
					"paź",
					"lis",
					"gru"
				],
				wide: [
					"stycznia",
					"lutego",
					"marca",
					"kwietnia",
					"maja",
					"czerwca",
					"lipca",
					"sierpnia",
					"września",
					"października",
					"listopada",
					"grudnia"
				]
			},
			defaultFormattingWidth: "wide"
		}),
		day: r({
			values: {
				narrow: [
					"N",
					"P",
					"W",
					"Ś",
					"C",
					"P",
					"S"
				],
				short: [
					"nie",
					"pon",
					"wto",
					"śro",
					"czw",
					"pią",
					"sob"
				],
				abbreviated: [
					"niedz.",
					"pon.",
					"wt.",
					"śr.",
					"czw.",
					"pt.",
					"sob."
				],
				wide: [
					"niedziela",
					"poniedziałek",
					"wtorek",
					"środa",
					"czwartek",
					"piątek",
					"sobota"
				]
			},
			defaultWidth: "wide",
			formattingValues: {
				narrow: [
					"n",
					"p",
					"w",
					"ś",
					"c",
					"p",
					"s"
				],
				short: [
					"nie",
					"pon",
					"wto",
					"śro",
					"czw",
					"pią",
					"sob"
				],
				abbreviated: [
					"niedz.",
					"pon.",
					"wt.",
					"śr.",
					"czw.",
					"pt.",
					"sob."
				],
				wide: [
					"niedziela",
					"poniedziałek",
					"wtorek",
					"środa",
					"czwartek",
					"piątek",
					"sobota"
				]
			},
			defaultFormattingWidth: "wide"
		}),
		dayPeriod: r({
			values: {
				narrow: {
					am: "a",
					pm: "p",
					midnight: "półn.",
					noon: "poł",
					morning: "rano",
					afternoon: "popoł.",
					evening: "wiecz.",
					night: "noc"
				},
				abbreviated: {
					am: "AM",
					pm: "PM",
					midnight: "północ",
					noon: "południe",
					morning: "rano",
					afternoon: "popołudnie",
					evening: "wieczór",
					night: "noc"
				},
				wide: {
					am: "AM",
					pm: "PM",
					midnight: "północ",
					noon: "południe",
					morning: "rano",
					afternoon: "popołudnie",
					evening: "wieczór",
					night: "noc"
				}
			},
			defaultWidth: "wide",
			formattingValues: {
				narrow: {
					am: "a",
					pm: "p",
					midnight: "o półn.",
					noon: "w poł.",
					morning: "rano",
					afternoon: "po poł.",
					evening: "wiecz.",
					night: "w nocy"
				},
				abbreviated: {
					am: "AM",
					pm: "PM",
					midnight: "o północy",
					noon: "w południe",
					morning: "rano",
					afternoon: "po południu",
					evening: "wieczorem",
					night: "w nocy"
				},
				wide: {
					am: "AM",
					pm: "PM",
					midnight: "o północy",
					noon: "w południe",
					morning: "rano",
					afternoon: "po południu",
					evening: "wieczorem",
					night: "w nocy"
				}
			},
			defaultFormattingWidth: "wide"
		})
	},
	match: {
		ordinalNumber: t({
			matchPattern: /^(\d+)?/i,
			parsePattern: /\d+/i,
			valueCallback: (e) => parseInt(e, 10)
		}),
		era: n({
			matchPatterns: {
				narrow: /^(p\.?\s*n\.?\s*e\.?\s*|n\.?\s*e\.?\s*)/i,
				abbreviated: /^(p\.?\s*n\.?\s*e\.?\s*|n\.?\s*e\.?\s*)/i,
				wide: /^(przed\s*nasz(ą|a)\s*er(ą|a)|naszej\s*ery)/i
			},
			defaultMatchWidth: "wide",
			parsePatterns: { any: [/^p/i, /^n/i] },
			defaultParseWidth: "any"
		}),
		quarter: n({
			matchPatterns: {
				narrow: /^[1234]/i,
				abbreviated: /^(I|II|III|IV)\s*kw\.?/i,
				wide: /^(I|II|III|IV)\s*kwarta(ł|l)/i
			},
			defaultMatchWidth: "wide",
			parsePatterns: {
				narrow: [
					/1/i,
					/2/i,
					/3/i,
					/4/i
				],
				any: [
					/^I kw/i,
					/^II kw/i,
					/^III kw/i,
					/^IV kw/i
				]
			},
			defaultParseWidth: "any",
			valueCallback: (e) => e + 1
		}),
		month: n({
			matchPatterns: {
				narrow: /^[slmkcwpg]/i,
				abbreviated: /^(sty|lut|mar|kwi|maj|cze|lip|sie|wrz|pa(ź|z)|lis|gru)/i,
				wide: /^(stycznia|stycze(ń|n)|lutego|luty|marca|marzec|kwietnia|kwiecie(ń|n)|maja|maj|czerwca|czerwiec|lipca|lipiec|sierpnia|sierpie(ń|n)|wrze(ś|s)nia|wrzesie(ń|n)|pa(ź|z)dziernika|pa(ź|z)dziernik|listopada|listopad|grudnia|grudzie(ń|n))/i
			},
			defaultMatchWidth: "wide",
			parsePatterns: {
				narrow: [
					/^s/i,
					/^l/i,
					/^m/i,
					/^k/i,
					/^m/i,
					/^c/i,
					/^l/i,
					/^s/i,
					/^w/i,
					/^p/i,
					/^l/i,
					/^g/i
				],
				any: [
					/^st/i,
					/^lu/i,
					/^mar/i,
					/^k/i,
					/^maj/i,
					/^c/i,
					/^lip/i,
					/^si/i,
					/^w/i,
					/^p/i,
					/^lis/i,
					/^g/i
				]
			},
			defaultParseWidth: "any"
		}),
		day: n({
			matchPatterns: {
				narrow: /^[npwścs]/i,
				short: /^(nie|pon|wto|(ś|s)ro|czw|pi(ą|a)|sob)/i,
				abbreviated: /^(niedz|pon|wt|(ś|s)r|czw|pt|sob)\.?/i,
				wide: /^(niedziela|poniedzia(ł|l)ek|wtorek|(ś|s)roda|czwartek|pi(ą|a)tek|sobota)/i
			},
			defaultMatchWidth: "wide",
			parsePatterns: {
				narrow: [
					/^n/i,
					/^p/i,
					/^w/i,
					/^ś/i,
					/^c/i,
					/^p/i,
					/^s/i
				],
				abbreviated: [
					/^n/i,
					/^po/i,
					/^w/i,
					/^(ś|s)r/i,
					/^c/i,
					/^pt/i,
					/^so/i
				],
				any: [
					/^n/i,
					/^po/i,
					/^w/i,
					/^(ś|s)r/i,
					/^c/i,
					/^pi/i,
					/^so/i
				]
			},
			defaultParseWidth: "any"
		}),
		dayPeriod: n({
			matchPatterns: {
				narrow: /^(^a$|^p$|pó(ł|l)n\.?|o\s*pó(ł|l)n\.?|po(ł|l)\.?|w\s*po(ł|l)\.?|po\s*po(ł|l)\.?|rano|wiecz\.?|noc|w\s*nocy)/i,
				any: /^(am|pm|pó(ł|l)noc|o\s*pó(ł|l)nocy|po(ł|l)udnie|w\s*po(ł|l)udnie|popo(ł|l)udnie|po\s*po(ł|l)udniu|rano|wieczór|wieczorem|noc|w\s*nocy)/i
			},
			defaultMatchWidth: "any",
			parsePatterns: {
				narrow: {
					am: /^a$/i,
					pm: /^p$/i,
					midnight: /pó(ł|l)n/i,
					noon: /po(ł|l)/i,
					morning: /rano/i,
					afternoon: /po\s*po(ł|l)/i,
					evening: /wiecz/i,
					night: /noc/i
				},
				any: {
					am: /^am/i,
					pm: /^pm/i,
					midnight: /pó(ł|l)n/i,
					noon: /po(ł|l)/i,
					morning: /rano/i,
					afternoon: /po\s*po(ł|l)/i,
					evening: /wiecz/i,
					night: /noc/i
				}
			},
			defaultParseWidth: "any"
		})
	},
	options: {
		weekStartsOn: 1,
		firstWeekContainsDate: 4
	}
};
export { h as pl };
