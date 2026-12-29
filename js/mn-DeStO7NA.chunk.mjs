import { i, n, r, t } from "./buildMatchPatternFn-CUwTGu0D.chunk.mjs";
// node_modules/date-fns/locale/mn/_lib/formatDistance.js
var e = {
	lessThanXSeconds: {
		one: "секунд хүрэхгүй",
		other: "{{count}} секунд хүрэхгүй"
	},
	xSeconds: {
		one: "1 секунд",
		other: "{{count}} секунд"
	},
	halfAMinute: "хагас минут",
	lessThanXMinutes: {
		one: "минут хүрэхгүй",
		other: "{{count}} минут хүрэхгүй"
	},
	xMinutes: {
		one: "1 минут",
		other: "{{count}} минут"
	},
	aboutXHours: {
		one: "ойролцоогоор 1 цаг",
		other: "ойролцоогоор {{count}} цаг"
	},
	xHours: {
		one: "1 цаг",
		other: "{{count}} цаг"
	},
	xDays: {
		one: "1 өдөр",
		other: "{{count}} өдөр"
	},
	aboutXWeeks: {
		one: "ойролцоогоор 1 долоо хоног",
		other: "ойролцоогоор {{count}} долоо хоног"
	},
	xWeeks: {
		one: "1 долоо хоног",
		other: "{{count}} долоо хоног"
	},
	aboutXMonths: {
		one: "ойролцоогоор 1 сар",
		other: "ойролцоогоор {{count}} сар"
	},
	xMonths: {
		one: "1 сар",
		other: "{{count}} сар"
	},
	aboutXYears: {
		one: "ойролцоогоор 1 жил",
		other: "ойролцоогоор {{count}} жил"
	},
	xYears: {
		one: "1 жил",
		other: "{{count}} жил"
	},
	overXYears: {
		one: "1 жил гаран",
		other: "{{count}} жил гаран"
	},
	almostXYears: {
		one: "бараг 1 жил",
		other: "бараг {{count}} жил"
	}
}, a = (i, n, r) => {
	let t, a = e[i];
	if (t = typeof a == "string" ? a : n === 1 ? a.one : a.other.replace("{{count}}", String(n)), r?.addSuffix) {
		let i = t.split(" "), n = i.pop();
		switch (t = i.join(" "), n) {
			case "секунд":
				t += " секундийн";
				break;
			case "минут":
				t += " минутын";
				break;
			case "цаг":
				t += " цагийн";
				break;
			case "өдөр":
				t += " өдрийн";
				break;
			case "сар":
				t += " сарын";
				break;
			case "жил":
				t += " жилийн";
				break;
			case "хоног":
				t += " хоногийн";
				break;
			case "гаран":
				t += " гараны";
				break;
			case "хүрэхгүй":
				t += " хүрэхгүй хугацааны";
				break;
			default: t += n + "-н";
		}
		return r.comparison && r.comparison > 0 ? t + " дараа" : t + " өмнө";
	}
	return t;
}, o = {
	date: i({
		formats: {
			full: "y 'оны' MMMM'ын' d, EEEE 'гараг'",
			long: "y 'оны' MMMM'ын' d",
			medium: "y 'оны' MMM'ын' d",
			short: "y.MM.dd"
		},
		defaultWidth: "full"
	}),
	time: i({
		formats: {
			full: "H:mm:ss zzzz",
			long: "H:mm:ss z",
			medium: "H:mm:ss",
			short: "H:mm"
		},
		defaultWidth: "full"
	}),
	dateTime: i({
		formats: {
			full: "{{date}} {{time}}",
			long: "{{date}} {{time}}",
			medium: "{{date}} {{time}}",
			short: "{{date}} {{time}}"
		},
		defaultWidth: "full"
	})
}, 
// node_modules/date-fns/locale/mn/_lib/formatRelative.js
s = {
	lastWeek: "'өнгөрсөн' eeee 'гарагийн' p 'цагт'",
	yesterday: "'өчигдөр' p 'цагт'",
	today: "'өнөөдөр' p 'цагт'",
	tomorrow: "'маргааш' p 'цагт'",
	nextWeek: "'ирэх' eeee 'гарагийн' p 'цагт'",
	other: "P"
}, 
// node_modules/date-fns/locale/mn.js
c = {
	code: "mn",
	formatDistance: a,
	formatLong: o,
	formatRelative: (i, n, r, t) => s[i],
	localize: {
		ordinalNumber: (i, n) => String(i),
		era: r({
			values: {
				narrow: ["НТӨ", "НТ"],
				abbreviated: ["НТӨ", "НТ"],
				wide: ["нийтийн тооллын өмнөх", "нийтийн тооллын"]
			},
			defaultWidth: "wide"
		}),
		quarter: r({
			values: {
				narrow: [
					"I",
					"II",
					"III",
					"IV"
				],
				abbreviated: [
					"I улирал",
					"II улирал",
					"III улирал",
					"IV улирал"
				],
				wide: [
					"1-р улирал",
					"2-р улирал",
					"3-р улирал",
					"4-р улирал"
				]
			},
			defaultWidth: "wide",
			argumentCallback: (i) => i - 1
		}),
		month: r({
			values: {
				narrow: [
					"I",
					"II",
					"III",
					"IV",
					"V",
					"VI",
					"VII",
					"VIII",
					"IX",
					"X",
					"XI",
					"XII"
				],
				abbreviated: [
					"1-р сар",
					"2-р сар",
					"3-р сар",
					"4-р сар",
					"5-р сар",
					"6-р сар",
					"7-р сар",
					"8-р сар",
					"9-р сар",
					"10-р сар",
					"11-р сар",
					"12-р сар"
				],
				wide: [
					"Нэгдүгээр сар",
					"Хоёрдугаар сар",
					"Гуравдугаар сар",
					"Дөрөвдүгээр сар",
					"Тавдугаар сар",
					"Зургаадугаар сар",
					"Долоодугаар сар",
					"Наймдугаар сар",
					"Есдүгээр сар",
					"Аравдугаар сар",
					"Арваннэгдүгээр сар",
					"Арван хоёрдугаар сар"
				]
			},
			defaultWidth: "wide",
			formattingValues: {
				narrow: [
					"I",
					"II",
					"III",
					"IV",
					"V",
					"VI",
					"VII",
					"VIII",
					"IX",
					"X",
					"XI",
					"XII"
				],
				abbreviated: [
					"1-р сар",
					"2-р сар",
					"3-р сар",
					"4-р сар",
					"5-р сар",
					"6-р сар",
					"7-р сар",
					"8-р сар",
					"9-р сар",
					"10-р сар",
					"11-р сар",
					"12-р сар"
				],
				wide: [
					"нэгдүгээр сар",
					"хоёрдугаар сар",
					"гуравдугаар сар",
					"дөрөвдүгээр сар",
					"тавдугаар сар",
					"зургаадугаар сар",
					"долоодугаар сар",
					"наймдугаар сар",
					"есдүгээр сар",
					"аравдугаар сар",
					"арваннэгдүгээр сар",
					"арван хоёрдугаар сар"
				]
			},
			defaultFormattingWidth: "wide"
		}),
		day: r({
			values: {
				narrow: [
					"Н",
					"Д",
					"М",
					"Л",
					"П",
					"Б",
					"Б"
				],
				short: [
					"Ня",
					"Да",
					"Мя",
					"Лх",
					"Пү",
					"Ба",
					"Бя"
				],
				abbreviated: [
					"Ням",
					"Дав",
					"Мяг",
					"Лха",
					"Пүр",
					"Баа",
					"Бям"
				],
				wide: [
					"Ням",
					"Даваа",
					"Мягмар",
					"Лхагва",
					"Пүрэв",
					"Баасан",
					"Бямба"
				]
			},
			defaultWidth: "wide",
			formattingValues: {
				narrow: [
					"Н",
					"Д",
					"М",
					"Л",
					"П",
					"Б",
					"Б"
				],
				short: [
					"Ня",
					"Да",
					"Мя",
					"Лх",
					"Пү",
					"Ба",
					"Бя"
				],
				abbreviated: [
					"Ням",
					"Дав",
					"Мяг",
					"Лха",
					"Пүр",
					"Баа",
					"Бям"
				],
				wide: [
					"ням",
					"даваа",
					"мягмар",
					"лхагва",
					"пүрэв",
					"баасан",
					"бямба"
				]
			},
			defaultFormattingWidth: "wide"
		}),
		dayPeriod: r({
			values: {
				narrow: {
					am: "ү.ө.",
					pm: "ү.х.",
					midnight: "шөнө дунд",
					noon: "үд дунд",
					morning: "өглөө",
					afternoon: "өдөр",
					evening: "орой",
					night: "шөнө"
				},
				abbreviated: {
					am: "ү.ө.",
					pm: "ү.х.",
					midnight: "шөнө дунд",
					noon: "үд дунд",
					morning: "өглөө",
					afternoon: "өдөр",
					evening: "орой",
					night: "шөнө"
				},
				wide: {
					am: "ү.ө.",
					pm: "ү.х.",
					midnight: "шөнө дунд",
					noon: "үд дунд",
					morning: "өглөө",
					afternoon: "өдөр",
					evening: "орой",
					night: "шөнө"
				}
			},
			defaultWidth: "wide"
		})
	},
	match: {
		ordinalNumber: t({
			matchPattern: /\d+/i,
			parsePattern: /\d+/i,
			valueCallback: (i) => parseInt(i, 10)
		}),
		era: n({
			matchPatterns: {
				narrow: /^(нтө|нт)/i,
				abbreviated: /^(нтө|нт)/i,
				wide: /^(нийтийн тооллын өмнө|нийтийн тооллын)/i
			},
			defaultMatchWidth: "wide",
			parsePatterns: { any: [/^(нтө|нийтийн тооллын өмнө)/i, /^(нт|нийтийн тооллын)/i] },
			defaultParseWidth: "any"
		}),
		quarter: n({
			matchPatterns: {
				narrow: /^(iv|iii|ii|i)/i,
				abbreviated: /^(iv|iii|ii|i) улирал/i,
				wide: /^[1-4]-р улирал/i
			},
			defaultMatchWidth: "wide",
			parsePatterns: { any: [
				/^(i(\s|$)|1)/i,
				/^(ii(\s|$)|2)/i,
				/^(iii(\s|$)|3)/i,
				/^(iv(\s|$)|4)/i
			] },
			defaultParseWidth: "any",
			valueCallback: (i) => i + 1
		}),
		month: n({
			matchPatterns: {
				narrow: /^(xii|xi|x|ix|viii|vii|vi|v|iv|iii|ii|i)/i,
				abbreviated: /^(1-р сар|2-р сар|3-р сар|4-р сар|5-р сар|6-р сар|7-р сар|8-р сар|9-р сар|10-р сар|11-р сар|12-р сар)/i,
				wide: /^(нэгдүгээр сар|хоёрдугаар сар|гуравдугаар сар|дөрөвдүгээр сар|тавдугаар сар|зургаадугаар сар|долоодугаар сар|наймдугаар сар|есдүгээр сар|аравдугаар сар|арван нэгдүгээр сар|арван хоёрдугаар сар)/i
			},
			defaultMatchWidth: "wide",
			parsePatterns: {
				narrow: [
					/^i$/i,
					/^ii$/i,
					/^iii$/i,
					/^iv$/i,
					/^v$/i,
					/^vi$/i,
					/^vii$/i,
					/^viii$/i,
					/^ix$/i,
					/^x$/i,
					/^xi$/i,
					/^xii$/i
				],
				any: [
					/^(1|нэгдүгээр)/i,
					/^(2|хоёрдугаар)/i,
					/^(3|гуравдугаар)/i,
					/^(4|дөрөвдүгээр)/i,
					/^(5|тавдугаар)/i,
					/^(6|зургаадугаар)/i,
					/^(7|долоодугаар)/i,
					/^(8|наймдугаар)/i,
					/^(9|есдүгээр)/i,
					/^(10|аравдугаар)/i,
					/^(11|арван нэгдүгээр)/i,
					/^(12|арван хоёрдугаар)/i
				]
			},
			defaultParseWidth: "any"
		}),
		day: n({
			matchPatterns: {
				narrow: /^[ндмлпбб]/i,
				short: /^(ня|да|мя|лх|пү|ба|бя)/i,
				abbreviated: /^(ням|дав|мяг|лха|пүр|баа|бям)/i,
				wide: /^(ням|даваа|мягмар|лхагва|пүрэв|баасан|бямба)/i
			},
			defaultMatchWidth: "wide",
			parsePatterns: {
				narrow: [
					/^н/i,
					/^д/i,
					/^м/i,
					/^л/i,
					/^п/i,
					/^б/i,
					/^б/i
				],
				any: [
					/^ня/i,
					/^да/i,
					/^мя/i,
					/^лх/i,
					/^пү/i,
					/^ба/i,
					/^бя/i
				]
			},
			defaultParseWidth: "any"
		}),
		dayPeriod: n({
			matchPatterns: {
				narrow: /^(ү\.ө\.|ү\.х\.|шөнө дунд|үд дунд|өглөө|өдөр|орой|шөнө)/i,
				any: /^(ү\.ө\.|ү\.х\.|шөнө дунд|үд дунд|өглөө|өдөр|орой|шөнө)/i
			},
			defaultMatchWidth: "any",
			parsePatterns: { any: {
				am: /^ү\.ө\./i,
				pm: /^ү\.х\./i,
				midnight: /^шөнө дунд/i,
				noon: /^үд дунд/i,
				morning: /өглөө/i,
				afternoon: /өдөр/i,
				evening: /орой/i,
				night: /шөнө/i
			} },
			defaultParseWidth: "any"
		})
	},
	options: {
		weekStartsOn: 1,
		firstWeekContainsDate: 1
	}
};
export { c as mn };
