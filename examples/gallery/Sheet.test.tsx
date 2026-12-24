import { expect, test } from "nsh/test";
import { focused, gallery, tabTo } from "./testing";

test("四个方向都能打开，用关闭按钮和按钮关闭", async () => {
  const app = await gallery("sheet");
  for (const side of ["top", "right", "bottom", "left"]) {
    await app.press(`id:open-${side}`);
    await app.waitFor("role:dialog[编辑资料]");
    await app.wait(500);
    const title = app.layout("role:header[编辑资料]")!;
    if (side === "right") expect(title.x).toBeGreaterThan(1120 - 384);
    if (side === "left") expect(title.x).toBe(16);
    if (side === "top") expect(title.y).toBe(16);
    if (side === "bottom") expect(title.y).toBeGreaterThan(450);
    await app.press(side === "left" ? "id:save" : "label:关闭");
    await app.waitFor("role:dialog", { state: "gone" });
  }
});

test("键盘打开时焦点进入，Escape 关闭后回到触发按钮", async () => {
  const app = await gallery("sheet");
  await tabTo(app, "id:open-right");
  await app.keyboard.press("space");
  await app.waitFor("role:dialog");
  await app.wait(500);
  expect(focused(app, "label:姓名")).toBe(true);
  await app.keyboard.press("escape");
  await app.waitFor("role:dialog", { state: "gone" });
  await app.wait(300);
  expect(focused(app, "id:open-right")).toBe(true);
});

test("内容过长时，标题和底部按钮一直可见", async () => {
  const app = await gallery("sheet");
  await app.press("id:open-long");
  await app.waitFor("role:dialog[更新记录]");
  await app.wait(500);
  const close = app.layout("text:关闭")!;
  expect(close.y + close.height).toBeLessThan(900);
});
