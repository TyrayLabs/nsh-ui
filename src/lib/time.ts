// 时间轴：甘特图和折线图共用。

const hour = 3600_000;
export const day = 24 * hour;
/** 刻度隔多久一格。 */
const steps = [hour / 12, hour / 4, hour, 3 * hour, 6 * hour, 12 * hour, day, 2 * day, 7 * day, 14 * day, 28 * day, 91 * day, 182 * day];

/** 日期、日期文字或毫秒数。 */
export type Moment = Date | number | string;

/** 换成毫秒。`"2026-01-05"` 按本地时间算，不然会差一天。 */
export const time = (value: unknown) =>
  value instanceof Date ? value.getTime() : typeof value === "number" ? value : new Date(/^\d{4}-\d{2}-\d{2}$/.test(String(value)) ? `${value}T00:00` : String(value)).getTime();

/** 从头到尾，最多 `most` 格左右，从第一天的零点（隔得短时从整点）数起。 */
export function timeTicks([low, high]: [number, number], most: number) {
  const step = steps.find((one) => (high - low) / one <= most) ?? 365 * day;
  const date = new Date(low);
  const first = step < hour ? Math.floor(low / step) * step : step < day ? date.setMinutes(0, 0, 0) : date.setHours(0, 0, 0, 0);
  return Array.from({ length: Math.ceil((high - first) / step) + 1 }, (_, i) => first + i * step);
}

/** 写成“3/12”；一格不到一天时写“9:30”，跨天时两样都写。 */
export function timeText(value: number, [low, high]: [number, number], step: number) {
  const date = new Date(value);
  const days = `${date.getMonth() + 1}/${date.getDate()}`;
  const clock = `${date.getHours()}:${String(date.getMinutes()).padStart(2, "0")}`;
  return step >= day ? days : high - low <= day ? clock : `${days} ${clock}`;
}
