import { expect, open, test } from "nsh/test";
import { gallery, tabTo } from "./testing";

test("点页码、上一页和下一页", async () => {
  const app = await gallery("pagination");
  await app.press("id:many >> text:8");
  await app.waitFor("text:由应用控制，当前是第 8 页。");
  expect(app.accessibility("id:many >> role:button[8]")?.current).toBe("page");
  expect(app.accessibility("id:many >> role:button[7]")?.current ?? null).toBeNull();
  await app.press("id:many >> role:button[下一页]");
  await app.waitFor("text:由应用控制，当前是第 9 页。");
  await app.press("id:many >> role:button[上一页]");
  await app.waitFor("text:由应用控制，当前是第 8 页。");
});

test("到头时按钮禁用，没有 `page` 时自己保存", async () => {
  const app = await gallery("pagination");
  expect(app.enabled("id:compact >> role:button[上一页]")).toBe(false);
  expect(app.enabled("id:basic >> role:button[下一页]")).toBe(true);
  await app.press("id:basic >> role:button[下一页]");
  expect(app.enabled("id:basic >> role:button[下一页]")).toBe(false);
  expect(app.enabled("id:pagination-disabled >> role:button[下一页]")).toBe(false);
});

test("键盘可以翻页", async () => {
  const app = await gallery("pagination");
  await tabTo(app, "id:basic >> role:button[上一页]");
  await app.keyboard.press("enter");
  expect(app.enabled("id:basic >> role:button[上一页]")).toBe(false);
});

test("读屏听到导航和它的名字", async () => {
  const app = await gallery("pagination");
  expect(app.accessibility("id:basic")?.role).toBe("navigation");
  expect(app.accessibility("id:basic")?.name).toBe("搜索结果");
});

test("页码 32 见方；窗口窄时上一页只剩箭头，读屏仍有名字", async () => {
  const wide = await gallery("pagination");
  expect(wide.layout("id:basic >> role:button[2]")?.width).toBe(32);
  expect(wide.layout("id:basic >> role:button[2]")?.height).toBe(32);
  expect(wide.layout("id:basic >> role:button[上一页]")?.width).toBeGreaterThan(60);
  const narrow = await open("fixtures/Gallery.tsx", { width: 600, height: 900, platform: "windows" });
  await narrow.press("id:menu");
  await narrow.press("id:page-pagination");
  expect(narrow.layout("id:basic >> role:button[上一页]")?.width).toBe(32);
});
