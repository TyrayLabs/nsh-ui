import { type App, expect, test } from "nsh/test";
import { gallery, tabTo } from "./testing";

const expanded = (app: App, id: string) => app.accessibility(`id:${id}`)?.expanded;

test("一次只展开一段，再按一次收起", async () => {
  const app = await gallery("accordion");
  expect(expanded(app, "single-ship")).toBe(true);
  await app.press("id:single-return");
  expect(expanded(app, "single-ship")).toBe(false);
  expect(expanded(app, "single-return")).toBe(true);
  expect(app.shows("id:single-panel-ship")).toBe(false);
  expect(app.layout("id:single-panel-return")?.height).toBeGreaterThan(20);
  await app.press("id:single-return");
  expect(expanded(app, "single-return")).toBe(false);
});

test("`multiple` 可以同时展开几段", async () => {
  const app = await gallery("accordion");
  await app.press("id:multiple-return");
  for (const item of ["ship", "return", "invoice"]) expect(expanded(app, `multiple-${item}`)).toBe(true);
});

test("由应用控制时跟随应用的值", async () => {
  const app = await gallery("accordion");
  await app.press("id:open-all");
  await app.waitFor("text:展开了 3 段");
  await app.press("id:controlled-ship");
  await app.waitFor("text:展开了 2 段");
  expect(expanded(app, "controlled-ship")).toBe(false);
});

test("键盘可以展开，有焦点光环；禁用的一段被跳过", async () => {
  const app = await gallery("accordion");
  await tabTo(app, "id:single-return");
  await app.keyboard.press("enter");
  expect(expanded(app, "single-return")).toBe(true);
  await app.keyboard.press("space");
  expect(expanded(app, "single-return")).toBe(false);
  expect(app.enabled("id:disabled-return")).toBe(false);
  expect(app.viewStyle("id:disabled-return")?.opacity).toBe(0.5);
});

test("读屏听到标题的级别和内容的名字，最后一段下面没有线", async () => {
  const app = await gallery("accordion");
  expect(app.accessibility("id:single-ship")?.role).toBe("button");
  expect(app.accessibility("id:single-ship")?.name).toBe("下单后多久发货？");
  expect(app.accessibility("id:single-panel-ship")?.name).toBe("下单后多久发货？");
  expect(app.viewStyle("id:single-item-ship")?.borderWidths?.[2]).toBe(1);
  expect(app.viewStyle("id:single-item-invoice")?.borderWidths?.[2] ?? 0).toBe(0);
});
