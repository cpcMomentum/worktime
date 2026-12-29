import { n, r, t } from "./match-B7D_Y48O.chunk.mjs";
import { i } from "./buildMatchPatternFn-CUwTGu0D.chunk.mjs";
// node_modules/date-fns/locale/en-CA/_lib/formatDistance.js
var e = {
	lessThanXSeconds: {
		one: "less than a second",
		other: "less than {{count}} seconds"
	},
	xSeconds: {
		one: "a second",
		other: "{{count}} seconds"
	},
	halfAMinute: "half a minute",
	lessThanXMinutes: {
		one: "less than a minute",
		other: "less than {{count}} minutes"
	},
	xMinutes: {
		one: "a minute",
		other: "{{count}} minutes"
	},
	aboutXHours: {
		one: "about an hour",
		other: "about {{count}} hours"
	},
	xHours: {
		one: "an hour",
		other: "{{count}} hours"
	},
	xDays: {
		one: "a day",
		other: "{{count}} days"
	},
	aboutXWeeks: {
		one: "about a week",
		other: "about {{count}} weeks"
	},
	xWeeks: {
		one: "a week",
		other: "{{count}} weeks"
	},
	aboutXMonths: {
		one: "about a month",
		other: "about {{count}} months"
	},
	xMonths: {
		one: "a month",
		other: "{{count}} months"
	},
	aboutXYears: {
		one: "about a year",
		other: "about {{count}} years"
	},
	xYears: {
		one: "a year",
		other: "{{count}} years"
	},
	overXYears: {
		one: "over a year",
		other: "over {{count}} years"
	},
	almostXYears: {
		one: "almost a year",
		other: "almost {{count}} years"
	}
}, 
// node_modules/date-fns/locale/en-CA.js
a = {
	code: "en-CA",
	formatDistance: (n, r, t) => {
		let i, a = e[n];
		return i = typeof a == "string" ? a : r === 1 ? a.one : a.other.replace("{{count}}", r.toString()), t?.addSuffix ? t.comparison && t.comparison > 0 ? "in " + i : i + " ago" : i;
	},
	formatLong: {
		date: i({
			formats: {
				full: "EEEE, MMMM do, yyyy",
				long: "MMMM do, yyyy",
				medium: "MMM d, yyyy",
				short: "yyyy-MM-dd"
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
				full: "{{date}} 'at' {{time}}",
				long: "{{date}} 'at' {{time}}",
				medium: "{{date}}, {{time}}",
				short: "{{date}}, {{time}}"
			},
			defaultWidth: "full"
		})
	},
	formatRelative: r,
	localize: n,
	match: t,
	options: {
		weekStartsOn: 0,
		firstWeekContainsDate: 1
	}
};
export { a as enCA };
