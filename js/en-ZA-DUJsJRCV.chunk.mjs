import { t } from "./formatDistance-DJicDYcW.chunk.mjs";
import { n, r, t as e } from "./match-B7D_Y48O.chunk.mjs";
import { i } from "./buildMatchPatternFn-CUwTGu0D.chunk.mjs";
var a = {
	date: i({
		formats: {
			full: "EEEE, dd MMMM yyyy",
			long: "dd MMMM yyyy",
			medium: "dd MMM yyyy",
			short: "yyyy/MM/dd"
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
			full: "{{date}} 'at' {{time}}",
			long: "{{date}} 'at' {{time}}",
			medium: "{{date}}, {{time}}",
			short: "{{date}}, {{time}}"
		},
		defaultWidth: "full"
	})
}, 
// node_modules/date-fns/locale/en-ZA.js
o = {
	code: "en-ZA",
	formatDistance: t,
	formatLong: a,
	formatRelative: r,
	localize: n,
	match: e,
	options: {
		weekStartsOn: 0,
		firstWeekContainsDate: 1
	}
};
export { o as enZA };
