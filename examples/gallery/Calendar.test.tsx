import { expect, open, test } from "nsh/test";

const calendar = async (locale = "zh-CN") => {
  const app = await open("fixtures/Gallery.tsx", { width: 1120, height: 900, platform: "windows", colorScheme: "light", locale });
  await app.press("id:page-calendar");
  return app;
};
const day = (id: string, date: string) => `id:${id} >> label:${date}`;

test("点一天就选中", async () => {
  const app = await calendar();
  await app.press(day("single", "2026-12-18"));
  await app.waitFor("text:/^选中 2026-12-18/");
  expect(app.accessibility(day("single", "2026-12-18"))?.selected).toBe(true);
  expect(app.accessibility(day("single", "2026-12-10"))?.selected).toBe(false);
});

test("键盘：方向键移动，回车选中", async () => {
  const app = await calendar();
  // PageDown 只在焦点到了日期上时才翻月。
  for (let stops = 0; !app.shows("id:single >> text:1月"); stops++) {
    if (stops > 60) throw new Error("Tab 到不了日期");
    await app.keyboard.press("tab");
    await app.keyboard.press("pagedown");
  }
  await app.keyboard.press("pageup");
  await app.keyboard.press("down");
  await app.keyboard.press("enter");
  await app.waitFor("text:/^选中 2026-12-17/");
});

test("翻页，以及点月份、年份切换", async () => {
  const app = await calendar();
  await app.press("id:single >> label:下一页");
  expect(app.shows("id:single >> text:2027年")).toBe(true);
  expect(app.shows("id:single >> text:1月")).toBe(true);
  await app.press("id:single >> text:1月");
  await app.press("id:single >> text:3月");
  expect(app.shows(day("single", "2027-03-15"))).toBe(true);
  await app.press("id:single >> text:2027年");
  await app.press("id:single >> text:2030");
  expect(app.shows(day("single", "2030-03-15"))).toBe(true);
});

test("范围：两次点击选一段，中间的日子也选中，两个月并排", async () => {
  const app = await calendar();
  expect(app.shows("id:range >> text:2026年12月")).toBe(true);
  expect(app.shows("id:range >> text:2027年1月")).toBe(true);
  await app.press(day("range", "2026-12-08"));
  await app.press(day("range", "2026-12-11"));
  await app.waitFor("text:选中 2026-12-08 到 2026-12-11");
  expect(app.accessibility(day("range", "2026-12-09"))?.selected).toBe(true);
  expect(app.accessibility(day("range", "2026-12-12"))?.selected).toBe(false);
});

test("禁用的日期不能选", async () => {
  const app = await calendar();
  expect(app.enabled(day("weekend", "2026-12-12"))).toBe(false);
  expect(app.enabled(day("weekend", "2026-12-11"))).toBe(true);
  expect(app.enabled(day("booked", "2026-12-16"))).toBe(false);
  expect(app.enabled(day("booked", "2026-12-18"))).toBe(true);
});

test("中文的年、月、星期，年份在月份前面，每周从星期一开始", async () => {
  const app = await calendar();
  const texts = app.texts();
  expect(texts.slice(texts.indexOf("一"), texts.indexOf("一") + 7).join("")).toBe("一二三四五六日");
  expect(app.shows("id:single >> label:星期一")).toBe(true);
  const year = app.layout("id:single >> text:2026年");
  const month = app.layout("id:single >> text:12月");
  expect(year!.x).toBeLessThan(month!.x);
  const first = (id: string) => app.layout(`id:${id} >> label:星期日`)!.x - app.layout(`id:${id} >> label:星期一`)!.x;
  expect(first("single")).toBeGreaterThan(0);
  expect(first("sunday")).toBeLessThan(0);
});

test("英文系统显示英文，月份在前", async () => {
  const app = await calendar("en-US");
  expect(app.shows("id:range >> text:December 2026")).toBe(true);
  expect(app.shows("id:single >> label:Monday")).toBe(true);
  expect(app.layout("id:single >> text:Dec")!.x).toBeLessThan(app.layout("id:single >> text:2026")!.x);
});

test("格子 28 见方，窄窗口只显示一个月", async () => {
  const app = await calendar();
  expect(app.layout(day("single", "2026-12-10"))?.width).toBe(28);
  expect(app.layout(day("single", "2026-12-10"))?.height).toBe(28);
  await app.setViewport(400, 900);
  expect(app.count("id:range >> text:2027年1月")).toBe(0);
});

test("`showOutsideDays={false}` 不显示前后月份的日期", async () => {
  const app = await calendar();
  // 2026 年 12 月从星期二开始，前面补 11 月 30 日。
  expect(app.shows("id:single >> label:/2026-11-30/")).toBe(true);
  expect(app.shows("id:inside >> label:/2026-11-30/")).toBe(false);
  expect(app.shows("id:inside >> label:/2026-12-01/")).toBe(true);
});
