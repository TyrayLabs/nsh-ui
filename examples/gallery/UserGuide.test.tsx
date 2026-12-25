import { expect, test } from "nsh/test";
import { gallery, tabTo } from "./testing";

test("一步一步往下走，能退回，最后完成", async () => {
  const app = await gallery("user-guide");
  await app.press("id:basic-start");
  await app.waitFor("text:打开提醒");
  await app.waitFor("text:1 / 3");
  expect(app.count("role:button[上一步]")).toBe(0);
  await app.press("role:button[下一步]");
  await app.waitFor("text:当前版本");
  await app.press("role:button[上一步]");
  await app.waitFor("text:打开提醒");
  await app.press("role:button[下一步]");
  await app.press("role:button[下一步]");
  await app.waitFor("text:别忘了保存");
  expect(app.count("role:button[跳过]")).toBe(0);
  await app.press("role:button[完成]");
  await app.waitFor("id:basic-card", { state: "gone" });
  await app.waitFor("text:看完了");
});

test("跳过和 Escape，再打开从头开始", async () => {
  const app = await gallery("user-guide");
  await app.press("id:basic-start");
  await app.press("role:button[下一步]");
  await app.press("role:button[跳过]");
  await app.waitFor("text:跳过了");
  await app.press("id:basic-start");
  await app.waitFor("text:1 / 3");
  await app.keyboard.press("escape");
  await app.waitFor("id:basic-card", { state: "gone" });
});

test("键盘：焦点进到卡片里，Tab 到按钮", async () => {
  const app = await gallery("user-guide");
  await tabTo(app, "id:basic-start");
  await app.keyboard.press("enter");
  await app.waitFor("id:basic-card");
  await app.wait(100);
  await app.keyboard.press("tab"); // 跳过
  await app.keyboard.press("tab"); // 下一步
  await app.keyboard.press("enter");
  await app.waitFor("text:当前版本");
});

test("卡片在控件下面", async () => {
  const app = await gallery("user-guide");
  await app.press("id:basic-start");
  await app.waitFor("id:basic-card");
  await app.wait(200);
  const target = app.layout("id:basic-toggle")!;
  const card = app.layout("id:basic-card")!;
  expect(card.y).toBeCloseTo(target.y + target.height + 12, 0);
  expect(card.width).toBe(288);
});

test("有遮罩时页面点不到，没有遮罩时可以", async () => {
  const app = await gallery("user-guide");
  await app.press("id:basic-start");
  await app.waitFor("id:basic-card");
  await app.press("id:basic-toggle >> role:switch").catch(() => {}); // 被遮住：有的平台会报错，有的只是没反应
  expect(app.accessibility("id:basic-toggle >> role:switch")?.checked).toBe("true");
  await app.keyboard.press("escape");
  await app.press("id:clear-start");
  await app.waitFor("id:clear-card");
  await app.press("id:clear-toggle >> role:switch");
  expect(app.shows("id:clear-card")).toBe(true);
  expect(app.accessibility("id:clear-toggle >> role:switch")?.checked).toBe("false");
});

test("没有目标的一步在窗口中间，图片在标题上面", async () => {
  const app = await gallery("user-guide");
  await app.press("id:cover-start");
  await app.waitFor("text:换上你的颜色");
  await app.wait(100);
  const card = app.layout("id:cover-card")!;
  expect(card.x + card.width / 2).toBeCloseTo(560, 0);
  expect(card.width).toBe(384);
});

test("按钮文字能改", async () => {
  const app = await gallery("user-guide");
  await app.press("id:wide-start");
  await app.press("role:button[继续]");
  await app.press("role:button[继续]");
  await app.press("role:button[知道了]");
  await app.waitFor("text:看完了");
});
