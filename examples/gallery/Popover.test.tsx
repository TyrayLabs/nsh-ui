import { expect, test } from "nsh/test";
import { focused, gallery, tabTo } from "./testing";

test("按下打开，再按、Escape 都能关闭", async () => {
  const app = await gallery("popover");
  expect(app.accessibility("id:open-basic")?.expanded).toBe(false);
  await app.press("id:open-basic");
  await app.waitFor("text:存储空间");
  expect(app.accessibility("id:open-basic")?.expanded).toBe(true);
  await app.press("id:open-basic");
  await app.waitFor("text:存储空间", { state: "gone" });
  await tabTo(app, "id:open-basic");
  await app.keyboard.press("enter");
  await app.waitFor("text:存储空间");
  await app.keyboard.press("escape");
  await app.waitFor("text:存储空间", { state: "gone" });
  expect(focused(app, "id:open-basic")).toBe(true);
});

test("在触发按钮下方 4，左边对齐，默认宽 288", async () => {
  const app = await gallery("popover");
  await app.press("id:open-basic");
  await app.waitFor("text:存储空间");
  await app.wait(300);
  const button = app.layout("id:open-basic")!;
  const title = app.layout("text:存储空间")!;
  expect(title.x).toBe(button.x + 10);
  expect(title.y).toBe(button.y + button.height + 4 + 10);
  expect(title.width).toBe(288 - 20);
});

test("点里面不关闭，点外面关闭", async () => {
  const app = await gallery("popover");
  await app.press("id:open-form");
  await app.waitFor("id:width");
  await app.type("id:width", "0");
  expect(app.shows("id:width")).toBe(true);
  await app.press("id:page-popover");
  await app.waitFor("id:width", { state: "gone" });
});
