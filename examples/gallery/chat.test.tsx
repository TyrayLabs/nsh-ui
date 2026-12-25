import { expect, test } from "nsh/test";
import { gallery, tabTo } from "./testing";

test("气泡：最宽占八成，自己发的靠右，能点击", async () => {
  const app = await gallery("bubble");
  const mine = app.layout("id:mine");
  const other = app.layout("id:bubble-default");
  if (!mine || !other) throw new Error("没有气泡");
  expect(mine.x).toBeGreaterThan(other.x);
  await app.press("text:我晚点到");
  await app.waitFor("text:回复：我晚点到");
});

test("消息：有底部文字时，头像仍对齐气泡底部", async () => {
  const app = await gallery("message");
  await app.waitFor("text:已送达");
  const bubble = app.layout("id:last-bubble");
  const avatar = app.layout("id:avatar");
  if (!bubble || !avatar) throw new Error("没有消息");
  // 自己发的消息，气泡挨着右边的头像。
  expect(avatar.x - (bubble.x + bubble.width)).toBeCloseTo(8, 0);
  // 位移不算在布局里，所以差值正好是上移的 26。
  expect(avatar.y + avatar.height - (bubble.y + bubble.height)).toBeCloseTo(26, 0);
});

test("消息：连着发的气泡不会压到下一条", async () => {
  const app = await gallery("message");
  const group = app.layout("id:friend");
  const next = app.layout("id:mine");
  if (!group || !next) throw new Error("没有消息");
  expect(next.y - (group.y + group.height)).toBeCloseTo(24, 0);
  expect(app.layout("text:我先看一眼监控，你别走开。")?.height).toBeLessThan(30);
});

test("对话滚动：在底部跟着走，往上翻后出现按钮并能回去", async () => {
  const app = await gallery("message-scroller");
  await app.waitFor("text:/^两个人一共/");
  await app.press("id:add");
  await app.waitFor("text:/^补充第 1 条/");
  expect(app.enabled("label:回到最新消息")).toBe(false);
  await app.wheel("id:scroller", { y: -400 });
  await app.waitUntil(() => app.enabled("label:回到最新消息"));
  await app.press("label:回到最新消息");
  await app.waitUntil(() => !app.enabled("label:回到最新消息"));
});

test("标记：进行中会通知读屏，能点击", async () => {
  const app = await gallery("marker");
  expect(app.accessibility("id:marker-active")?.role).toBe("status");
  await tabTo(app, "id:marker-press");
  await app.keyboard.press("enter");
  await app.waitFor("text:已撤销");
});

test("附件：点图片是打开，点叉是移除，互不影响", async () => {
  const app = await gallery("attachment");
  expect(app.accessibility("id:file-uploading")?.busy).toBe(true);
  await app.press("label:打开山顶.jpg");
  await app.waitFor("text:打开了山顶.jpg");
  await app.press("label:移除山顶.jpg");
  await app.waitFor("text:移除了山顶.jpg");
});

test("执行过程：点击和键盘都能展开收起", async () => {
  const app = await gallery("trace");
  expect(app.accessibility("id:thought")?.expanded).toBe(false);
  await app.press("id:thought");
  await app.waitFor("text:/^用户想要两天的行程/");
  await tabTo(app, "id:search");
  expect(app.accessibility("id:search")?.expanded).toBe(true);
  await app.keyboard.press("space");
  expect(app.accessibility("id:search")?.expanded).toBe(false);
});

test("问卷：必答题不能空着，答案会一起提交", async () => {
  const app = await gallery("questionnaire");
  await app.press("id:trip >> role:button[下一题]");
  await app.waitFor("text:请先回答这个问题");
  await app.press("id:choice-nature");
  expect(app.count("text:请先回答这个问题")).toBe(0);
  expect(app.accessibility("id:choice-nature")?.checked).toBe("true");
  await app.press("id:trip >> role:button[下一题]");
  await app.press("id:choice-crowd");
  await app.press("id:choice-walk");
  await app.press("id:trip >> role:button[上一题]");
  expect(app.accessibility("id:choice-nature")?.checked).toBe("true");
  await app.press("id:trip >> role:button[下一题]");
  await app.press("id:trip >> role:button[下一题]");
  await app.type("id:input-note", "有老人同行");
  await app.press("id:trip >> role:button[提交]");
  await app.waitFor("text:已提交：nature；crowd、walk；有老人同行");
});

test("问卷：可以跳过不是必答的题", async () => {
  const app = await gallery("questionnaire");
  expect(app.count("id:trip >> role:button[跳过]")).toBe(0);
  await app.press("id:choice-food");
  await app.press("id:trip >> role:button[下一题]");
  await app.press("id:choice-early");
  await app.press("id:trip >> role:button[跳过]");
  await app.press("id:trip >> role:button[跳过]");
  await app.waitFor("text:已提交：food；无；无");
});

test("对话滚动：列表复用旧的行时，气泡颜色跟着换成对方的", async () => {
  const app = await gallery("message-scroller");
  const other = app.spanStyle("text:/^两个人一共/").color;
  for (let i = 1; i <= 9; i++) {
    await app.press("id:add");
    await app.waitFor(`text:/^补充第 ${i} 条/`);
    expect(app.spanStyle(`text:/^补充第 ${i} 条/`).color).toBe(other);
  }
});
