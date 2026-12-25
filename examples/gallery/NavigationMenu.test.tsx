import { type App, expect, test } from "nsh/test";
import { gallery, tabTo } from "./testing";

const expanded = (app: App, id: string) => app.accessibility(`id:${id}`)?.expanded;

test("按下打开面板，按链接后关闭", async () => {
  const app = await gallery("navigation-menu");
  expect(expanded(app, "start")).toBe(false);
  await app.press("id:start");
  expect(expanded(app, "start")).toBe(true);
  await app.press("text:安装");
  await app.waitFor("text:打开了“安装”。");
  expect(expanded(app, "start")).toBe(false);
  await app.wait(300);
  expect(app.count("text:标题、段落和列表的样式。")).toBe(0);
});

test("展开一项后，鼠标移到另一项会换过去；没有展开时不会", async () => {
  const app = await gallery("navigation-menu");
  await app.hover("id:components");
  expect(expanded(app, "components")).toBe(false);
  await app.press("id:start");
  await app.hover("id:start");
  await app.hover("id:components");
  expect(expanded(app, "start")).toBe(false);
  expect(expanded(app, "components")).toBe(true);
  await app.waitFor("text:鼠标停在链接上时，先看一眼内容。");
});

test("键盘可以打开，Tab 进入面板，Esc 关闭并回到按钮", async () => {
  const app = await gallery("navigation-menu");
  await tabTo(app, "id:start");
  await app.keyboard.press("enter");
  expect(expanded(app, "start")).toBe(true);
  await app.keyboard.press("tab");
  await app.keyboard.press("enter");
  await app.waitFor("text:打开了“介绍”。");
  await tabTo(app, "id:start");
  await app.keyboard.press("space");
  await app.keyboard.press("escape");
  expect(expanded(app, "start")).toBe(false);
});

test("导航条上的链接、当前页和禁用", async () => {
  const app = await gallery("navigation-menu");
  await app.press("id:docs");
  await app.waitFor("text:打开了“文档”。");
  expect(app.layout("id:docs")?.height).toBe(36);
  expect(app.accessibility("id:docs")?.role).toBe("link");
  expect(app.accessibility("id:current")?.current).toBe("page");
  expect(app.enabled("id:disabled")).toBe(false);
  expect(app.accessibility("id:menu")?.name).toBe("主导航");
});
