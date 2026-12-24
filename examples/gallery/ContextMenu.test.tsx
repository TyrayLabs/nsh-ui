import { expect, test } from "nsh/test";
import { gallery } from "./testing";

test("右键打开，选择后执行", async () => {
  const app = await gallery("context-menu");
  await app.rightClick("id:area");
  await app.waitFor("role:menu");
  expect(app.enabled("id:item-forward")).toBe(false);
  await app.press("id:item-back");
  await app.waitFor("text:选了：后退");
  await app.waitFor("role:menu", { state: "gone" });
});

test("指针移到子菜单上就展开", async () => {
  const app = await gallery("context-menu");
  await app.rightClick("id:area");
  await app.waitFor("role:menu");
  await app.hover("id:sub");
  await app.waitFor("text:开发者工具");
});

test("勾选跟随应用的值", async () => {
  const app = await gallery("context-menu");
  await app.rightClick("id:area");
  await app.waitFor("id:item-bookmarks");
  expect(app.accessibility("id:item-bookmarks")?.checked).toBe("true");
  await app.press("id:item-bookmarks");
  expect(app.accessibility("id:item-bookmarks")?.checked).toBe("false");
});

test("禁用后右键不打开", async () => {
  const app = await gallery("context-menu");
  await app.rightClick("id:area-disabled");
  await app.wait(300);
  expect(app.shows("role:menu")).toBe(false);
});
