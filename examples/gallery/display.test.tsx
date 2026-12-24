import { expect, test } from "nsh/test";
import { gallery, tabTo } from "./testing";

test("提示条：读屏当作提示，危险时文字变色", async () => {
  const app = await gallery("alert");
  expect(app.accessibility("id:alert-default")?.role).toBe("alert");
  expect(app.viewStyle("id:alert-default")?.cornerRadii?.[0]).toBe(10);
  expect(app.spanStyle("text:付款失败").color).not.toBe(app.spanStyle("text:付款成功").color);
});

test("徽章：高 20，能点击的支持鼠标和键盘", async () => {
  const app = await gallery("badge");
  expect(app.layout("id:badge-default")?.height).toBe(20);
  expect(app.accessibility("id:badge-default")?.role).not.toBe("button");
  await app.press("id:press-default");
  await app.waitFor("text:点了 1 次。");
  await tabTo(app, "id:press-outline");
  await app.keyboard.press("enter");
  await app.waitFor("text:点了 2 次。");
});

test("卡片：圆角 14，底部贴着下边缘", async () => {
  const app = await gallery("card");
  expect(app.viewStyle("id:card-default")?.cornerRadii?.[0]).toBe(14);
  const card = app.layout("id:card-default");
  const footer = app.layout("id:card-footer");
  if (!card || !footer) throw new Error("没有卡片");
  expect(footer.width).toBe(card.width);
  expect(footer.y + footer.height).toBeCloseTo(card.y + card.height, 1);
});

test("空状态：图标底是 32 的方块，内容居中", async () => {
  const app = await gallery("empty");
  expect(app.layout("id:empty-media")?.width).toBe(32);
  const box = app.layout("id:empty");
  const media = app.layout("id:empty-media");
  if (!box || !media) throw new Error("没有空状态");
  expect(media.x + media.width / 2).toBeCloseTo(box.x + box.width / 2, 0);
});

test("条目：整条能点击，也能用键盘", async () => {
  const app = await gallery("item");
  await tabTo(app, "id:item-press");
  await app.keyboard.press("enter");
  await app.waitFor("text:打开过：安全设置");
  expect(app.accessibility("id:item-default")?.role).not.toBe("button");
});

test("头像：三种大小，没有图片时显示首字，一组里能看到其余人数", async () => {
  const app = await gallery("avatar");
  expect(["sm", "default", "lg"].map((s) => app.layout(`id:avatar-${s}`)?.width)).toEqual([24, 32, 40]);
  expect(app.texts("id:initials")).toContain("AL");
  expect(app.texts("id:group-default").join("")).toContain("+5");
  expect(app.count("id:group-default >> role:image")).toBe(3);
});

test("进度条：读屏能读到数值", async () => {
  const app = await gallery("progress");
  expect(app.accessibility("id:progress")?.role).toBe("progressbar");
  expect(app.accessibility("id:progress")?.name).toBe("正在上传照片 40%");
  await app.press("id:more");
  expect(app.accessibility("id:progress")?.name).toBe("正在上传照片 60%");
});

test("骨架屏：加载后换成内容", async () => {
  const app = await gallery("skeleton");
  expect(app.shows("id:loading")).toBe(true);
  await app.press("id:toggle");
  await app.waitFor("text:产品设计师");
  expect(app.shows("id:loading")).toBe(false);
});

test("按键和分隔线的尺寸", async () => {
  const kbd = await gallery("kbd");
  expect(kbd.layout("id:kbd")?.height).toBe(20);
  const line = await gallery("separator");
  expect(line.layout("id:horizontal")?.height).toBe(1);
  expect(line.layout("id:vertical")?.width).toBe(1);
  expect(line.layout("id:vertical")?.height).toBe(20);
});

test("宽高比保持不变", async () => {
  const app = await gallery("aspect-ratio");
  const box = app.layout("id:ratio-16 : 9");
  if (!box) throw new Error("没有图片框");
  expect(box.width / box.height).toBeCloseTo(16 / 9, 1);
});

test("标题让读屏当作标题", async () => {
  const app = await gallery("typography");
  expect(app.accessibility("id:type-h2")?.role).toBe("header");
  expect(app.accessibility("id:type-h2")?.level).toBe(2);
  expect(app.accessibility("id:type-p")?.role).not.toBe("header");
});

test("排版方向会左右翻转", async () => {
  const app = await gallery("direction");
  const flipped = () => (app.layout("id:leading")?.x ?? 0) > (app.layout("id:trailing")?.x ?? 0);
  expect(flipped()).toBe(true);
  await app.press("id:flip");
  expect(flipped()).toBe(false);
});

test("加载图标：默认 16，读屏能念出在做什么", async () => {
  const app = await gallery("spinner");
  expect(app.layout("id:spinner")?.width).toBe(16);
  expect(app.layout("id:spinner-sm")?.width).toBe(12);
  expect(app.accessibility("id:spinner")?.name).toBe("加载中");
  expect(app.accessibility("id:spinner-label")?.name).toBe("正在同步");
});

test("徽章：和按钮排在一行时垂直居中，单独放时不拉宽", async () => {
  const app = await gallery("spinner");
  const button = app.layout("id:in-button");
  const badge = app.layout("id:in-badge");
  if (!button || !badge) throw new Error("没有徽章");
  expect(badge.y + badge.height / 2).toBeCloseTo(button.y + button.height / 2, 0);
  expect(badge.width).toBeLessThan(100);
});
