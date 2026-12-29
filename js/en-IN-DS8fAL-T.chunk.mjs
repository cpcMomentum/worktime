import { t } from "./formatDistance-DJicDYcW.chunk.mjs";
import { n, r, t as e } from "./match-B7D_Y48O.chunk.mjs";
import { i } from "./buildMatchPatternFn-CUwTGu0D.chunk.mjs";
var a = {
	date: i({
		formats: {
			full: "EEEE, d MMMM yyyy",
			long: "d MMMM, yyyy",
			medium: "d MMM, yyyy",
			short: "dd/MM/yyyy"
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
// node_modules/date-fns/locale/en-IN.js
o = {
	code: "en-IN",
	formatDistance: t,
	formatLong: a,
	formatRelative: r,
	localize: n,
	match: e,
	options: {
		weekStartsOn: 1,
		firstWeekContainsDate: 4
	}
};
export { o as enIN };
