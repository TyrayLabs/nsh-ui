import { expect, test } from "nsh/test";
import { focused, gallery, tabTo } from "./testing";

test("键盘打开时焦点进入，关闭后回到触发按钮", async () => {
  const app = await gallery("dialog");
  await tabTo(app, "id:open-form");
  await app.keyboard.press("enter");
  await app.waitFor("role:dialog");
  await app.wait(300);
  expect(focused(app, "id:name")).toBe(true);
  await app.keyboard.press("escape");
  await app.waitFor("role:dialog", { state: "gone" });
  await app.wait(300);
  expect(focused(app, "id:open-form")).toBe(true);
});

test("右上角、底部按钮和点外面都能关闭", async () => {
  const app = await gallery("dialog");
  for (const button of ["label:关闭", "id:cancel", "id:save"]) {
    await app.press("id:open-form");
    await app.waitFor("role:dialog");
    await app.press(button);
    await app.waitFor("role:dialog", { state: "gone" });
  }
  await app.press("id:open-form");
  await app.waitFor("role:dialog");
  await app.press("id:backdrop", { position: { x: 20, y: 20 } });
  await app.waitFor("role:dialog", { state: "gone" });
});

test("读屏名字和说明取自标题和说明", async () => {
  const app = await gallery("dialog");
  await app.press("id:open-form");
  await app.waitFor("role:dialog[编辑资料]");
  expect(app.accessibility("role:dialog")?.description).toBe("修改你的个人资料，完成后点保存。");
});

test("由应用控制时，报告关闭的原因", async () => {
  const app = await gallery("dialog");
  await app.press("id:open-controlled");
  await app.waitFor("role:dialog[导出完成]");
  await app.press("text:好");
  await app.waitFor("text:上次关闭的原因：closePress");
  await app.press("id:open-controlled");
  await app.waitFor("role:dialog");
  await app.keyboard.press("escape");
  await app.waitFor("text:上次关闭的原因：cancel");
});

test("内容过长时只有中间滚动，对话框不超出窗口", async () => {
  const app = await gallery("dialog");
  await app.setViewport(1120, 420);
  await app.press("id:open-long");
  await app.waitFor("role:dialog[服务条款]");
  const button = app.layout("text:同意");
  expect(button!.y + button!.height).toBeLessThan(420);
  const title = app.layout("role:header[服务条款]")?.y;
  await app.scroll("id:body", 100);
  expect(app.layout("role:header[服务条款]")?.y).toBe(title);
});

test("可以不显示右上角按钮", async () => {
  const app = await gallery("dialog");
  await app.press("id:open-plain");
  await app.waitFor("role:dialog[已复制链接]");
  expect(app.count("label:关闭")).toBe(0);
});
