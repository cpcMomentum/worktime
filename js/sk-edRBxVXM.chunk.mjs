import { i as e, n as t, r, t as n } from "./buildMatchPatternFn-CUwTGu0D.chunk.mjs";
import { t as i } from "./isSameWeek-BkSvf-jy.chunk.mjs";
function a(e, t, r) {
	return (t === 1 && e.one ? e.one : t >= 2 && t <= 4 && e.twoFour ? e.twoFour : e.other)[r].replace("{{count}}", String(t));
}
function o(e) {
	let t = "";
	return e === "almost" && (t = "takmer"), e === "about" && (t = "približne"), t.length > 0 ? t + " " : "";
}
function s(e) {
	let t = "";
	return e === "lessThan" && (t = "menej než"), e === "over" && (t = "viac než"), t.length > 0 ? t + " " : "";
}
var c = {
	xSeconds: {
		one: {
			present: "sekunda",
			past: "sekundou",
			future: "sekundu"
		},
		twoFour: {
			present: "{{count}} sekundy",
			past: "{{count}} sekundami",
			future: "{{count}} sekundy"
		},
		other: {
			present: "{{count}} sekúnd",
			past: "{{count}} sekundami",
			future: "{{count}} sekúnd"
		}
	},
	halfAMinute: { other: {
		present: "pol minúty",
		past: "pol minútou",
		future: "pol minúty"
	} },
	xMinutes: {
		one: {
			present: "minúta",
			past: "minútou",
			future: "minútu"
		},
		twoFour: {
			present: "{{count}} minúty",
			past: "{{count}} minútami",
			future: "{{count}} minúty"
		},
		other: {
			present: "{{count}} minút",
			past: "{{count}} minútami",
			future: "{{count}} minút"
		}
	},
	xHours: {
		one: {
			present: "hodina",
			past: "hodinou",
			future: "hodinu"
		},
		twoFour: {
			present: "{{count}} hodiny",
			past: "{{count}} hodinami",
			future: "{{count}} hodiny"
		},
		other: {
			present: "{{count}} hodín",
			past: "{{count}} hodinami",
			future: "{{count}} hodín"
		}
	},
	xDays: {
		one: {
			present: "deň",
			past: "dňom",
			future: "deň"
		},
		twoFour: {
			present: "{{count}} dni",
			past: "{{count}} dňami",
			future: "{{count}} dni"
		},
		other: {
			present: "{{count}} dní",
			past: "{{count}} dňami",
			future: "{{count}} dní"
		}
	},
	xWeeks: {
		one: {
			present: "týždeň",
			past: "týždňom",
			future: "týždeň"
		},
		twoFour: {
			present: "{{count}} týždne",
			past: "{{count}} týždňami",
			future: "{{count}} týždne"
		},
		other: {
			present: "{{count}} týždňov",
			past: "{{count}} týždňami",
			future: "{{count}} týždňov"
		}
	},
	xMonths: {
		one: {
			present: "mesiac",
			past: "mesiacom",
			future: "mesiac"
		},
		twoFour: {
			present: "{{count}} mesiace",
			past: "{{count}} mesiacmi",
			future: "{{count}} mesiace"
		},
		other: {
			present: "{{count}} mesiacov",
			past: "{{count}} mesiacmi",
			future: "{{count}} mesiacov"
		}
	},
	xYears: {
		one: {
			present: "rok",
			past: "rokom",
			future: "rok"
		},
		twoFour: {
			present: "{{count}} roky",
			past: "{{count}} rokmi",
			future: "{{count}} roky"
		},
		other: {
			present: "{{count}} rokov",
			past: "{{count}} rokmi",
			future: "{{count}} rokov"
		}
	}
}, l = (e, t, r) => {
	var n;
	let i = function(e) {
		return [
			"lessThan",
			"about",
			"over",
			"almost"
		].filter(function(t) {
			return !!e.match(RegExp("^" + t));
		})[0];
	}(e) || "", l = c[(n = e.substring(i.length)).charAt(0).toLowerCase() + n.slice(1)];
	return r?.addSuffix ? r.comparison && r.comparison > 0 ? o(i) + "o " + s(i) + a(l, t, "future") : o(i) + "pred " + s(i) + a(l, t, "past") : o(i) + s(i) + a(l, t, "present");
}, u = {
	date: e({
		formats: {
			full: "EEEE d. MMMM y",
			long: "d. MMMM y",
			medium: "d. M. y",
			short: "d. M. y"
		},
		defaultWidth: "full"
	}),
	time: e({
		formats: {
			full: "H:mm:ss zzzz",
			long: "H:mm:ss z",
			medium: "H:mm:ss",
			short: "H:mm"
		},
		defaultWidth: "full"
	}),
	dateTime: e({
		formats: {
			full: "{{date}}, {{time}}",
			long: "{{date}}, {{time}}",
			medium: "{{date}}, {{time}}",
			short: "{{date}} {{time}}"
		},
		defaultWidth: "full"
	})
}, 
// node_modules/date-fns/locale/sk/_lib/formatRelative.js
d = [
	"nedeľu",
	"pondelok",
	"utorok",
	"stredu",
	"štvrtok",
	"piatok",
	"sobotu"
];
function f(e) {
	let t = d[e];
	return e === 4 ? "'vo' eeee 'o' p" : "'v " + t + " o' p";
}
var p = {
	lastWeek: (e, t, r) => {
		let n = e.getDay();
		return i(e, t, r) ? f(n) : function(e) {
			let t = d[e];
			switch (e) {
				case 0:
				case 3:
				case 6: return "'minulú " + t + " o' p";
				default: return "'minulý' eeee 'o' p";
			}
		}(n);
	},
	yesterday: "'včera o' p",
	today: "'dnes o' p",
	tomorrow: "'zajtra o' p",
	nextWeek: (e, t, r) => {
		let n = e.getDay();
		return i(e, t, r) ? f(n) : function(e) {
			let t = d[e];
			switch (e) {
				case 0:
				case 4:
				case 6: return "'budúcu " + t + " o' p";
				default: return "'budúci' eeee 'o' p";
			}
		}(n);
	},
	other: "P"
}, 
// node_modules/date-fns/locale/sk.js
m = {
	code: "sk",
	formatDistance: l,
	formatLong: u,
	formatRelative: (e, t, r, n) => {
		let i = p[e];
		return typeof i == "function" ? i(t, r, n) : i;
	},
	localize: {
		ordinalNumber: (e, t) => Number(e) + ".",
		era: r({
			values: {
				narrow: ["pred Kr.", "po Kr."],
				abbreviated: ["pred Kr.", "po Kr."],
				wide: ["pred Kristom", "po Kristovi"]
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
					"Q1",
					"Q2",
					"Q3",
					"Q4"
				],
				wide: [
					"1. štvrťrok",
					"2. štvrťrok",
					"3. štvrťrok",
					"4. štvrťrok"
				]
			},
			defaultWidth: "wide",
			argumentCallback: (e) => e - 1
		}),
		month: r({
			values: {
				narrow: [
					"j",
					"f",
					"m",
					"a",
					"m",
					"j",
					"j",
					"a",
					"s",
					"o",
					"n",
					"d"
				],
				abbreviated: [
					"jan",
					"feb",
					"mar",
					"apr",
					"máj",
					"jún",
					"júl",
					"aug",
					"sep",
					"okt",
					"nov",
					"dec"
				],
				wide: [
					"január",
					"február",
					"marec",
					"apríl",
					"máj",
					"jún",
					"júl",
					"august",
					"september",
					"október",
					"november",
					"december"
				]
			},
			defaultWidth: "wide",
			formattingValues: {
				narrow: [
					"j",
					"f",
					"m",
					"a",
					"m",
					"j",
					"j",
					"a",
					"s",
					"o",
					"n",
					"d"
				],
				abbreviated: [
					"jan",
					"feb",
					"mar",
					"apr",
					"máj",
					"jún",
					"júl",
					"aug",
					"sep",
					"okt",
					"nov",
					"dec"
				],
				wide: [
					"januára",
					"februára",
					"marca",
					"apríla",
					"mája",
					"júna",
					"júla",
					"augusta",
					"septembra",
					"októbra",
					"novembra",
					"decembra"
				]
			},
			defaultFormattingWidth: "wide"
		}),
		day: r({
			values: {
				narrow: [
					"n",
					"p",
					"u",
					"s",
					"š",
					"p",
					"s"
				],
				short: [
					"ne",
					"po",
					"ut",
					"st",
					"št",
					"pi",
					"so"
				],
				abbreviated: [
					"ne",
					"po",
					"ut",
					"st",
					"št",
					"pi",
					"so"
				],
				wide: [
					"nedeľa",
					"pondelok",
					"utorok",
					"streda",
					"štvrtok",
					"piatok",
					"sobota"
				]
			},
			defaultWidth: "wide"
		}),
		dayPeriod: r({
			values: {
				narrow: {
					am: "AM",
					pm: "PM",
					midnight: "poln.",
					noon: "pol.",
					morning: "ráno",
					afternoon: "pop.",
					evening: "več.",
					night: "noc"
				},
				abbreviated: {
					am: "AM",
					pm: "PM",
					midnight: "poln.",
					noon: "pol.",
					morning: "ráno",
					afternoon: "popol.",
					evening: "večer",
					night: "noc"
				},
				wide: {
					am: "AM",
					pm: "PM",
					midnight: "polnoc",
					noon: "poludnie",
					morning: "ráno",
					afternoon: "popoludnie",
					evening: "večer",
					night: "noc"
				}
			},
			defaultWidth: "wide",
			formattingValues: {
				narrow: {
					am: "AM",
					pm: "PM",
					midnight: "o poln.",
					noon: "nap.",
					morning: "ráno",
					afternoon: "pop.",
					evening: "več.",
					night: "v n."
				},
				abbreviated: {
					am: "AM",
					pm: "PM",
					midnight: "o poln.",
					noon: "napol.",
					morning: "ráno",
					afternoon: "popol.",
					evening: "večer",
					night: "v noci"
				},
				wide: {
					am: "AM",
					pm: "PM",
					midnight: "o polnoci",
					noon: "napoludnie",
					morning: "ráno",
					afternoon: "popoludní",
					evening: "večer",
					night: "v noci"
				}
			},
			defaultFormattingWidth: "wide"
		})
	},
	match: {
		ordinalNumber: n({
			matchPattern: /^(\d+)\.?/i,
			parsePattern: /\d+/i,
			valueCallback: (e) => parseInt(e, 10)
		}),
		era: t({
			matchPatterns: {
				narrow: /^(pred Kr\.|pred n\. l\.|po Kr\.|n\. l\.)/i,
				abbreviated: /^(pred Kr\.|pred n\. l\.|po Kr\.|n\. l\.)/i,
				wide: /^(pred Kristom|pred na[šs][íi]m letopo[čc]tom|po Kristovi|n[áa][šs]ho letopo[čc]tu)/i
			},
			defaultMatchWidth: "wide",
			parsePatterns: { any: [/^pr/i, /^(po|n)/i] },
			defaultParseWidth: "any"
		}),
		quarter: t({
			matchPatterns: {
				narrow: /^[1234]/i,
				abbreviated: /^q[1234]/i,
				wide: /^[1234]\. [šs]tvr[ťt]rok/i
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
		month: t({
			matchPatterns: {
				narrow: /^[jfmasond]/i,
				abbreviated: /^(jan|feb|mar|apr|m[áa]j|j[úu]n|j[úu]l|aug|sep|okt|nov|dec)/i,
				wide: /^(janu[áa]ra?|febru[áa]ra?|(marec|marca)|apr[íi]la?|m[áa]ja?|j[úu]na?|j[úu]la?|augusta?|(september|septembra)|(okt[óo]ber|okt[óo]bra)|(november|novembra)|(december|decembra))/i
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
					/^ap/i,
					/^m[áa]j/i,
					/^j[úu]n/i,
					/^j[úu]l/i,
					/^au/i,
					/^s/i,
					/^o/i,
					/^n/i,
					/^d/i
				]
			},
			defaultParseWidth: "any"
		}),
		day: t({
			matchPatterns: {
				narrow: /^[npusšp]/i,
				short: /^(ne|po|ut|st|št|pi|so)/i,
				abbreviated: /^(ne|po|ut|st|št|pi|so)/i,
				wide: /^(nede[ľl]a|pondelok|utorok|streda|[šs]tvrtok|piatok|sobota])/i
			},
			defaultMatchWidth: "wide",
			parsePatterns: {
				narrow: [
					/^n/i,
					/^p/i,
					/^u/i,
					/^s/i,
					/^š/i,
					/^p/i,
					/^s/i
				],
				any: [
					/^n/i,
					/^po/i,
					/^u/i,
					/^st/i,
					/^(št|stv)/i,
					/^pi/i,
					/^so/i
				]
			},
			defaultParseWidth: "any"
		}),
		dayPeriod: t({
			matchPatterns: {
				narrow: /^(am|pm|(o )?poln\.?|(nap\.?|pol\.?)|r[áa]no|pop\.?|ve[čc]\.?|(v n\.?|noc))/i,
				abbreviated: /^(am|pm|(o )?poln\.?|(napol\.?|pol\.?)|r[áa]no|pop\.?|ve[čc]er|(v )?noci?)/i,
				any: /^(am|pm|(o )?polnoci?|(na)?poludnie|r[áa]no|popoludn(ie|í|i)|ve[čc]er|(v )?noci?)/i
			},
			defaultMatchWidth: "any",
			parsePatterns: { any: {
				am: /^am/i,
				pm: /^pm/i,
				midnight: /poln/i,
				noon: /^(nap|(na)?pol(\.|u))/i,
				morning: /^r[áa]no/i,
				afternoon: /^pop/i,
				evening: /^ve[čc]/i,
				night: /^(noc|v n\.)/i
			} },
			defaultParseWidth: "any"
		})
	},
	options: {
		weekStartsOn: 1,
		firstWeekContainsDate: 4
	}
};
export { m as sk };
