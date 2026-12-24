import { expect, test } from "nsh/test";
import { gallery, tabTo } from "./testing";

test("指针停留后出现，移开后消失", async () => {
  const app = await gallery("tooltip");
  expect(app.shows("text:加入收藏")).toBe(false);
  await app.hover("id:trigger");
  await app.waitFor("text:加入收藏");
  await app.hover("id:page-button");
  await app.waitFor("text:加入收藏", { state: "gone" });
});

test("键盘焦点到达时出现，两种写法都可以", async () => {
  const app = await gallery("tooltip");
  await tabTo(app, "id:trigger");
  await app.waitFor("text:加入收藏");
  await tabTo(app, "id:save");
  await app.waitFor("text:保存");
  expect(app.shows("text:S")).toBe(true);
});

test("禁用的按钮也能显示提示", async () => {
  const app = await gallery("tooltip");
  await app.hover("id:disabled");
  await app.waitFor("text:/^免费版/");
});
