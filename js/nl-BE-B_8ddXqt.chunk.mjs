import { i, n, r, t } from "./buildMatchPatternFn-CUwTGu0D.chunk.mjs";
// node_modules/date-fns/locale/nl-BE/_lib/formatDistance.js
var e = {
	lessThanXSeconds: {
		one: "minder dan een seconde",
		other: "minder dan {{count}} seconden"
	},
	xSeconds: {
		one: "1 seconde",
		other: "{{count}} seconden"
	},
	halfAMinute: "een halve minuut",
	lessThanXMinutes: {
		one: "minder dan een minuut",
		other: "minder dan {{count}} minuten"
	},
	xMinutes: {
		one: "een minuut",
		other: "{{count}} minuten"
	},
	aboutXHours: {
		one: "ongeveer 1 uur",
		other: "ongeveer {{count}} uur"
	},
	xHours: {
		one: "1 uur",
		other: "{{count}} uur"
	},
	xDays: {
		one: "1 dag",
		other: "{{count}} dagen"
	},
	aboutXWeeks: {
		one: "ongeveer 1 week",
		other: "ongeveer {{count}} weken"
	},
	xWeeks: {
		one: "1 week",
		other: "{{count}} weken"
	},
	aboutXMonths: {
		one: "ongeveer 1 maand",
		other: "ongeveer {{count}} maanden"
	},
	xMonths: {
		one: "1 maand",
		other: "{{count}} maanden"
	},
	aboutXYears: {
		one: "ongeveer 1 jaar",
		other: "ongeveer {{count}} jaar"
	},
	xYears: {
		one: "1 jaar",
		other: "{{count}} jaar"
	},
	overXYears: {
		one: "meer dan 1 jaar",
		other: "meer dan {{count}} jaar"
	},
	almostXYears: {
		one: "bijna 1 jaar",
		other: "bijna {{count}} jaar"
	}
}, a = (i, n, r) => {
	let t, a = e[i];
	return t = typeof a == "string" ? a : n === 1 ? a.one : a.other.replace("{{count}}", String(n)), r?.addSuffix ? r.comparison && r.comparison > 0 ? "over " + t : t + " geleden" : t;
}, o = {
	date: i({
		formats: {
			full: "EEEE d MMMM y",
			long: "d MMMM y",
			medium: "d MMM y",
			short: "dd.MM.y"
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
			full: "{{date}} 'om' {{time}}",
			long: "{{date}} 'om' {{time}}",
			medium: "{{date}}, {{time}}",
			short: "{{date}}, {{time}}"
		},
		defaultWidth: "full"
	})
}, 
// node_modules/date-fns/locale/nl-BE/_lib/formatRelative.js
s = {
	lastWeek: "'vorige' eeee 'om' p",
	yesterday: "'gisteren om' p",
	today: "'vandaag om' p",
	tomorrow: "'morgen om' p",
	nextWeek: "eeee 'om' p",
	other: "P"
}, 
// node_modules/date-fns/locale/nl-BE.js
c = {
	code: "nl-BE",
	formatDistance: a,
	formatLong: o,
	formatRelative: (i, n, r, t) => s[i],
	localize: {
		ordinalNumber: (i, n) => Number(i) + "e",
		era: r({
			values: {
				narrow: ["v.C.", "n.C."],
				abbreviated: ["v.Chr.", "n.Chr."],
				wide: ["voor Christus", "na Christus"]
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
					"K1",
					"K2",
					"K3",
					"K4"
				],
				wide: [
					"1e kwartaal",
					"2e kwartaal",
					"3e kwartaal",
					"4e kwartaal"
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
					"A",
					"S",
					"O",
					"N",
					"D"
				],
				abbreviated: [
					"jan.",
					"feb.",
					"mrt.",
					"apr.",
					"mei",
					"jun.",
					"jul.",
					"aug.",
					"sep.",
					"okt.",
					"nov.",
					"dec."
				],
				wide: [
					"januari",
					"februari",
					"maart",
					"april",
					"mei",
					"juni",
					"juli",
					"augustus",
					"september",
					"oktober",
					"november",
					"december"
				]
			},
			defaultWidth: "wide"
		}),
		day: r({
			values: {
				narrow: [
					"Z",
					"M",
					"D",
					"W",
					"D",
					"V",
					"Z"
				],
				short: [
					"zo",
					"ma",
					"di",
					"wo",
					"do",
					"vr",
					"za"
				],
				abbreviated: [
					"zon",
					"maa",
					"din",
					"woe",
					"don",
					"vri",
					"zat"
				],
				wide: [
					"zondag",
					"maandag",
					"dinsdag",
					"woensdag",
					"donderdag",
					"vrijdag",
					"zaterdag"
				]
			},
			defaultWidth: "wide"
		}),
		dayPeriod: r({
			values: {
				narrow: {
					am: "AM",
					pm: "PM",
					midnight: "middernacht",
					noon: "het middag",
					morning: "'s ochtends",
					afternoon: "'s namiddags",
					evening: "'s avonds",
					night: "'s nachts"
				},
				abbreviated: {
					am: "AM",
					pm: "PM",
					midnight: "middernacht",
					noon: "het middag",
					morning: "'s ochtends",
					afternoon: "'s namiddags",
					evening: "'s avonds",
					night: "'s nachts"
				},
				wide: {
					am: "AM",
					pm: "PM",
					midnight: "middernacht",
					noon: "het middag",
					morning: "'s ochtends",
					afternoon: "'s namiddags",
					evening: "'s avonds",
					night: "'s nachts"
				}
			},
			defaultWidth: "wide"
		})
	},
	match: {
		ordinalNumber: t({
			matchPattern: /^(\d+)e?/i,
			parsePattern: /\d+/i,
			valueCallback: (i) => parseInt(i, 10)
		}),
		era: n({
			matchPatterns: {
				narrow: /^([vn]\.? ?C\.?)/,
				abbreviated: /^([vn]\. ?Chr\.?)/,
				wide: /^((voor|na) Christus)/
			},
			defaultMatchWidth: "wide",
			parsePatterns: { any: [/^v/, /^n/] },
			defaultParseWidth: "any"
		}),
		quarter: n({
			matchPatterns: {
				narrow: /^[1234]/i,
				abbreviated: /^K[1234]/i,
				wide: /^[1234]e kwartaal/i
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
				abbreviated: /^(jan.|feb.|mrt.|apr.|mei|jun.|jul.|aug.|sep.|okt.|nov.|dec.)/i,
				wide: /^(januari|februari|maart|april|mei|juni|juli|augustus|september|oktober|november|december)/i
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
					/^jan/i,
					/^feb/i,
					/^m(r|a)/i,
					/^apr/i,
					/^mei/i,
					/^jun/i,
					/^jul/i,
					/^aug/i,
					/^sep/i,
					/^okt/i,
					/^nov/i,
					/^dec/i
				]
			},
			defaultParseWidth: "any"
		}),
		day: n({
			matchPatterns: {
				narrow: /^[zmdwv]/i,
				short: /^(zo|ma|di|wo|do|vr|za)/i,
				abbreviated: /^(zon|maa|din|woe|don|vri|zat)/i,
				wide: /^(zondag|maandag|dinsdag|woensdag|donderdag|vrijdag|zaterdag)/i
			},
			defaultMatchWidth: "wide",
			parsePatterns: {
				narrow: [
					/^z/i,
					/^m/i,
					/^d/i,
					/^w/i,
					/^d/i,
					/^v/i,
					/^z/i
				],
				any: [
					/^zo/i,
					/^ma/i,
					/^di/i,
					/^wo/i,
					/^do/i,
					/^vr/i,
					/^za/i
				]
			},
			defaultParseWidth: "any"
		}),
		dayPeriod: n({
			matchPatterns: { any: /^(am|pm|middernacht|het middaguur|'s (ochtends|middags|avonds|nachts))/i },
			defaultMatchWidth: "any",
			parsePatterns: { any: {
				am: /^am/i,
				pm: /^pm/i,
				midnight: /^middernacht/i,
				noon: /^het middaguur/i,
				morning: /ochtend/i,
				afternoon: /middag/i,
				evening: /avond/i,
				night: /nacht/i
			} },
			defaultParseWidth: "any"
		})
	},
	options: {
		weekStartsOn: 1,
		firstWeekContainsDate: 4
	}
};
export { c as nlBE };
