import { expect, test } from "nsh/test";
import { gallery, tabTo } from "./testing";

test("链接可以用鼠标和键盘打开", async () => {
  const app = await gallery("breadcrumb");
  await app.press("id:home");
  await app.waitFor("text:跳转到“首页”。");
  await tabTo(app, "id:components");
  await app.keyboard.press("enter");
  await app.waitFor("text:跳转到“组件”。");
});

test("读屏听到导航、链接和当前页，跳过分隔", async () => {
  const app = await gallery("breadcrumb");
  expect(app.accessibility("id:basic")?.role).toBe("navigation");
  expect(app.accessibility("id:basic")?.name).toBe("面包屑");
  expect(app.accessibility("id:home")?.role).toBe("link");
  expect(app.accessibility("id:current")?.current).toBe("page");
  expect(app.accessibility("id:separator")).toBeNull();
});

test("上层是灰色，当前页和悬停的链接是正文色", async () => {
  const app = await gallery("breadcrumb");
  const color = (selector: string) => app.spanStyle(selector).color;
  const current = color("text:成员");
  expect(color("id:home >> text:首页")).not.toBe(current);
  await app.hover("id:home");
  await app.wait(300);
  expect(color("id:home >> text:首页")).toBe(current);
});

test("省略的几层可以从菜单里打开", async () => {
  const app = await gallery("breadcrumb");
  await app.press("id:more");
  await app.press("role:menuitem[账单]");
  await app.waitFor("text:跳转到“账单”。");
});
