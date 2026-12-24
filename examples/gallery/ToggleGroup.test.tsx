import { type App, expect, test } from "nsh/test";
import { focused, gallery, tabTo } from "./testing";

const pressed = (app: App, id: string) => app.accessibility(`id:${id}`)?.pressed === "true";

test("单选时只能按下一项，再按一次取消", async () => {
  const app = await gallery("toggle-group");
  expect(pressed(app, "align-start")).toBe(true);
  await app.press("id:align-end");
  expect(pressed(app, "align-start")).toBe(false);
  expect(pressed(app, "align-end")).toBe(true);
  await app.press("id:align-end");
  expect(pressed(app, "align-end")).toBe(false);
});

test("多选时互不影响", async () => {
  const app = await gallery("toggle-group");
  await app.press("id:mark-italic");
  expect(pressed(app, "mark-bold")).toBe(true);
  expect(pressed(app, "mark-italic")).toBe(true);
  await app.press("id:mark-bold");
  expect(pressed(app, "mark-bold")).toBe(false);
  expect(pressed(app, "mark-italic")).toBe(true);
});

test("由应用控制时，应用可以不让取消", async () => {
  const app = await gallery("toggle-group");
  await app.press("id:range-month");
  await app.waitFor("text:显示这个月的数据。");
  await app.press("id:range-month");
  expect(pressed(app, "range-month")).toBe(true);
});

test("方向键在各项之间移动，不改变按下的项", async () => {
  const app = await gallery("toggle-group");
  await tabTo(app, "id:align-start");
  await app.keyboard.press("right");
  await app.wait(200);
  expect(focused(app, "id:align-center")).toBe(true);
  expect(pressed(app, "align-start")).toBe(true);
  await app.keyboard.press("space");
  expect(pressed(app, "align-center")).toBe(true);
  await tabTo(app, "id:column-bold");
  await app.keyboard.press("down");
  await app.wait(200);
  expect(focused(app, "id:column-italic")).toBe(true);
});

test("间距默认 8，为 0 时拼成一整条", async () => {
  const app = await gallery("toggle-group");
  const gap = (a: string, b: string) => {
    const left = app.layout(`id:${a}`);
    return (app.layout(`id:${b}`)?.x ?? 0) - (left?.x ?? 0) - (left?.width ?? 0);
  };
  expect(gap("align-start", "align-center")).toBe(8);
  expect(gap("range-day", "range-week")).toBe(0);
  expect(app.viewStyle("id:range-day")?.cornerRadii).toEqual([10, 0, 0, 10]);
  expect(app.viewStyle("id:range-week")?.cornerRadii).toBeUndefined();
  expect(app.viewStyle("id:range-week")?.borderWidths).toEqual([1, 1, 1, 0]);
});

test("整组禁用", async () => {
  const app = await gallery("toggle-group");
  expect(app.enabled("id:disabled-bold")).toBe(false);
  expect(app.enabled("id:disabled-italic")).toBe(false);
  expect(app.accessibility("id:align")?.role).toBe("toolbar");
});
