import { expect, open, test } from "nsh/test";
import { focused, gallery, tabTo } from "./testing";

const zh = async () => {
  const app = await open("fixtures/Gallery.tsx", { width: 1120, height: 900, platform: "windows", colorScheme: "light", locale: "zh-CN" });
  await app.press("id:page-date-picker");
  return app;
};

test("选一天：按钮显示中文日期，日历关闭", async () => {
  const app = await zh();
  expect(app.texts("id:single")).toEqual(["选择日期"]);
  await app.press("id:single");
  await app.press("label:2026-12-18");
  await app.waitFor("text:值是 2026-12-18");
  expect(app.texts("id:single")).toEqual(["2026年12月18日"]);
  await app.waitFor("label:2026-12-18", { state: "gone" });
});

test("键盘：回车打开，方向键移动，回车选中，焦点回到按钮", async () => {
  const app = await zh();
  await tabTo(app, "id:single");
  await app.keyboard.press("enter");
  await app.waitFor("label:2026-12-18");
  await app.keyboard.press("right");
  await app.keyboard.press("enter");
  await app.waitFor("text:/^值是 2026-12-/");
  await app.wait(300);
  expect(focused(app, "id:single")).toBe(true);
});

test("选一段日期：第二次点击后才关闭", async () => {
  const app = await zh();
  expect(app.texts("id:range")).toEqual(["2026年12月24日 – 2027年1月6日"]);
  await app.press("id:range");
  await app.press("label:2026-12-08");
  expect(app.shows("label:2026-12-11")).toBe(true);
  await app.press("label:2026-12-11");
  await app.waitFor("label:2026-12-11", { state: "gone" });
  expect(app.texts("id:range")).toEqual(["2026年12月8日 – 2026年12月11日"]);
});

test("常用日期一点就选中，也能清除", async () => {
  const app = await zh();
  await app.press("id:presets");
  await app.press("role:button[元旦]");
  await app.waitFor("id:presets >> text:2027年1月1日");
  await app.wait(300);
  await app.press("label:清除");
  expect(app.texts("id:presets")).toEqual(["选择日期"]);
});

test("带时间：选了日期保留时间，弹层不关", async () => {
  const app = await zh();
  await app.press("id:time");
  expect(app.shows("label:时间")).toBe(true);
  await app.press("label:2026-12-18");
  expect(app.texts("id:time")).toEqual(["2026年12月18日 09:30"]);
  expect(app.shows("label:2026-12-18")).toBe(true);
});

test("尺寸、禁用、出错和读屏", async () => {
  const app = await gallery("date-picker");
  expect(app.layout("id:single")?.height).toBe(32);
  expect(app.enabled("id:disabled")).toBe(false);
  await app.wait(300);
  expect(app.viewStyle("id:invalid")?.borderColors?.[0]).toBe(app.spanStyle("text:请选择出生日期").color);
  const node = app.accessibility("id:time");
  expect(node?.role).toBe("combobox");
  expect(node?.name).toBe("会议时间");
});

test("手机上从底部弹出，选了就关", async () => {
  const app = await open("fixtures/Gallery.tsx", { width: 800, height: 844, platform: "ios", locale: "zh-CN" });
  await app.press("id:page-date-picker");
  await app.press("id:presets");
  await app.wait(500);
  expect(app.layout("label:2026-12-30")?.y).toBeGreaterThan(500);
  expect(app.layout("label:2026-12-30")?.height).toBe(40);
  await app.press("label:2026-12-30");
  await app.waitFor("id:presets >> text:2026年12月30日");
});
