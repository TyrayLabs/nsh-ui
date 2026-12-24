// 日期的名字和写法，跟随系统语言。
// 中文直接写在这里：`Intl` 只有在应用的 nsh.json 写了 `locales` 时才有中文，否则会变成英文。
import { locale } from "nsh";

const chinese = () => locale().startsWith("zh");

function format(year: number, month: number, day: number, options: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat(locale(), { ...options, timeZone: "UTC" }).format(Date.UTC(year, month - 1, day));
}

/** 年写在月前面的语言。 */
export const yearFirst = () => /^(zh|ja|ko)/.test(locale());

/** 月份名：12月、Dec。 */
export const monthName = (month: number) => (chinese() ? `${month}月` : format(2026, month, 1, { month: "short" }));

/** 年份名：2026年、2026。 */
export const yearName = (year: number) => (chinese() ? `${year}年` : format(year, 1, 1, { year: "numeric" }));

/** 月历的标题：2026年12月、December 2026。 */
export const monthTitle = (year: number, month: number) =>
  chinese() ? `${year}年${month}月` : format(year, month, 1, { year: "numeric", month: "long" });

/** 星期名，0 是星期日。`narrow` 是表头用的一个字，`long` 给读屏软件念。 */
export const weekdayName = (day: number, width: "narrow" | "long") =>
  chinese() ? `${width === "long" ? "星期" : ""}${"日一二三四五六"[day]}` : format(2026, 2, day + 1, { weekday: width });

/** 完整日期：2026年12月24日、December 24, 2026。带时间的后面加上时和分（秒）。 */
export function dateText(iso: string) {
  const [date, time] = iso.split("T");
  const [year, month, day] = date.split("-").map(Number);
  const text = chinese() ? `${year}年${month}月${day}日` : format(year, month, day, { dateStyle: "long" });
  return time ? `${text} ${time}` : text;
}
