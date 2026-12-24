import { expect, test } from "nsh/test";
import { gallery, tabTo } from "./testing";

test("点外面不关闭，Escape 和取消按钮可以关闭", async () => {
  const app = await gallery("alert-dialog");
  await app.press("id:open-basic");
  await app.waitFor("role:alertdialog[放弃未保存的修改？]");
  await app.press("id:backdrop", { position: { x: 20, y: 20 } });
  await app.wait(400);
  expect(app.shows("role:alertdialog")).toBe(true);
  await app.keyboard.press("escape");
  await app.waitFor("role:alertdialog", { state: "gone" });
  await app.press("id:open-basic");
  await app.waitFor("role:alertdialog");
  await app.press("id:cancel");
  await app.waitFor("role:alertdialog", { state: "gone" });
});

test("确认后执行操作并关闭", async () => {
  const app = await gallery("alert-dialog");
  await app.press("id:open-delete");
  await app.waitFor("role:alertdialog");
  await app.press("id:confirm-delete");
  await app.waitFor("role:alertdialog", { state: "gone" });
  expect(app.shows("text:已删除 1 个对话")).toBe(true);
});

test("键盘打开后，回车按的是取消，不会误删", async () => {
  const app = await gallery("alert-dialog");
  await tabTo(app, "id:open-delete");
  await app.keyboard.press("enter");
  await app.waitFor("role:alertdialog");
  await app.wait(300);
  await app.keyboard.press("enter");
  await app.waitFor("role:alertdialog", { state: "gone" });
  expect(app.shows("text:已删除 0 个对话")).toBe(true);
});

test("closeOnPress 为 false 时，等操作完成才关闭", async () => {
  const app = await gallery("alert-dialog");
  await app.press("id:open-publish");
  await app.waitFor("role:alertdialog");
  await app.press("id:publish");
  await app.waitFor("text:正在发布");
  expect(app.shows("role:alertdialog")).toBe(true);
  expect(app.enabled("id:publish")).toBe(false);
  await app.waitFor("role:alertdialog", { state: "gone" });
});
