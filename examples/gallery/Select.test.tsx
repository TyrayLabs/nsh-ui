import { expect, open, test } from "nsh/test";
import { focused, gallery, tabTo } from "./testing";

test("点开后选一项，触发控件和值跟着变", async () => {
  const app = await gallery("select");
  await app.press("id:fruit");
  expect(app.accessibility("id:fruit")?.expanded).toBe(true);
  await app.press("role:option[香蕉]");
  await app.waitFor("text:选中了香蕉");
  await app.waitFor("role:option", { state: "gone" });
  expect(app.texts("id:fruit")).toEqual(["香蕉"]);
  expect(app.accessibility("id:fruit")?.expanded).toBe(false);
});

test("键盘：打开、跳过禁用项、选中、按 Esc 关闭", async () => {
  const app = await gallery("select");
  await tabTo(app, "id:fruit");
  await app.keyboard.press("down");
  await app.waitFor("role:option[苹果]");
  for (const _ of [1, 2, 3]) await app.keyboard.press("down");
  await app.keyboard.press("enter");
  await app.waitFor("text:选中了菠萝");
  await app.keyboard.press("space");
  await app.waitFor("role:option[苹果]");
  await app.keyboard.press("escape");
  await app.waitFor("role:option", { state: "gone" });
  await app.wait(300);
  expect(focused(app, "id:fruit")).toBe(true);
  expect(app.shows("text:选中了菠萝")).toBe(true);
});

test("不给 value 时自己保存，可以清除", async () => {
  const app = await gallery("select");
  expect(app.texts("id:clear")).toEqual(["香蕉"]);
  await app.press("label:清除");
  expect(app.texts("id:clear")).toEqual(["选择水果"]);
  expect(app.count("label:清除")).toBe(0);
});

test("搜索会筛选选项，没有结果时有提示，关闭后清空", async () => {
  const app = await gallery("select");
  await app.press("id:search");
  await app.type("id:search-field", "日本");
  expect(app.count("role:option")).toBe(1);
  await app.clear("id:search-field");
  await app.type("id:search-field", "火星");
  await app.waitFor("text:没有这个时区");
  await app.keyboard.press("escape");
  await app.wait(300);
  await app.press("id:search");
  expect(app.value("id:search-field")).toBe("");
  expect(app.count("role:option")).toBeGreaterThan(1);
});

test("高度、圆角和 shadcn 一致", async () => {
  const app = await gallery("select");
  expect(app.layout("id:size-default")?.height).toBe(32);
  expect(app.viewStyle("id:size-default")?.cornerRadii?.[0]).toBe(10);
  expect(app.layout("id:size-sm")?.height).toBe(28);
  expect(app.viewStyle("id:size-sm")?.cornerRadii?.[0]).toBe(8);
  await app.press("id:fruit");
  expect(app.layout("role:option[香蕉]")?.height).toBe(28);
});

test("读屏：名字、值、选中和禁用的选项", async () => {
  const app = await gallery("select");
  expect(app.accessibility("id:groups")?.role).toBe("combobox");
  expect(app.accessibility("id:groups")?.name).toBe("食材");
  await app.press("id:clear");
  expect(app.accessibility("role:option[香蕉]")?.selected).toBe(true);
  expect(app.accessibility("role:option[苹果]")?.selected).toBe(false);
  expect(app.enabled("role:option[葡萄（缺货）]")).toBe(false);
});

test("禁用后打不开，出错时用危险色边框", async () => {
  const app = await gallery("select");
  expect(app.enabled("id:disabled")).toBe(false);
  expect(app.viewStyle("id:disabled")?.opacity).toBe(0.5);
  const danger = app.spanStyle("text:请选择一种水果").color;
  expect(app.viewStyle("id:invalid")?.borderColors?.[0]).toBe(danger);
});

test("手机上是贴着底部的面板，每行至少 44 高", async () => {
  const app = await open("fixtures/Gallery.tsx", { width: 800, height: 844, platform: "ios", colorScheme: "light" });
  await app.press("id:page-select");
  await app.press("id:groups");
  await app.wait(500);
  const last = app.layout("role:option[菠菜]");
  expect(last?.height).toBe(44);
  expect(last ? last.y + last.height : 0).toBeGreaterThan(830);
});
