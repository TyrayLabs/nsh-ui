import { expect, test } from "nsh/test";
import { focused, gallery, tabTo } from "./testing";

test("打字筛选，回车选中", async () => {
  const app = await gallery("combobox");
  await app.type("id:basic-input", "kit");
  expect(app.count("role:option")).toBe(1);
  await app.keyboard.press("enter");
  await app.waitFor("text:值是 svelte");
  expect(app.value("id:basic-input")).toBe("SvelteKit");
  await app.waitFor("role:option", { state: "gone" });
});

test("关键词也能匹配，没有结果时有提示", async () => {
  const app = await gallery("combobox");
  await app.type("id:groups-input", "shen");
  expect(app.count("role:option")).toBe(1);
  expect(app.shows("role:option[深圳]")).toBe(true);
  await app.clear("id:groups-input");
  await app.type("id:groups-input", "火星");
  await app.waitFor("text:没有这个城市");
});

test("多选：加上、去掉，小标签可以移除，列表不关", async () => {
  const app = await gallery("combobox");
  await app.press("id:multiple-input");
  await app.press("role:option[上海]");
  expect(app.shows("id:multiple >> label:移除上海")).toBe(true);
  expect(app.accessibility("role:option[上海]")?.selected).toBe(true);
  await app.press("role:option[北京]");
  expect(app.count("id:multiple >> label:移除北京")).toBe(0);
  expect(app.count("role:option")).toBeGreaterThan(1);
  await app.keyboard.press("escape");
  await app.wait(300);
  await app.press("label:移除杭州");
  expect(app.count("label:移除杭州")).toBe(0);
  expect(app.count("role:option")).toBe(0);
});

test("可清除：清除后显示提示文字", async () => {
  const app = await gallery("combobox");
  expect(app.shows("id:clear >> text:Astro")).toBe(true);
  await app.press("label:清除");
  expect(app.shows("id:clear >> text:选择框架")).toBe(true);
});

test("焦点光环画在外框上，高度和 shadcn 一致", async () => {
  const app = await gallery("combobox");
  expect(app.layout("id:basic")?.height).toBe(32);
  expect(app.layout("id:multiple")?.height).toBe(32);
  expect(app.viewStyle("id:basic")?.cornerRadii?.[0]).toBe(10);
  expect(focused(app, "id:basic")).toBe(false);
  await tabTo(app, "id:basic");
});

test("禁用和出错", async () => {
  const app = await gallery("combobox");
  expect(app.viewStyle("id:disabled")?.opacity).toBe(0.5);
  expect(app.enabled("id:disabled >> role:combobox")).toBe(false);
  expect(app.enabled("label:移除Next.js")).toBe(false);
  expect(app.viewStyle("id:invalid")?.borderColors?.[0]).toBe(app.spanStyle("text:请选择一个框架").color);
});

test("读屏名字和值", async () => {
  const app = await gallery("combobox");
  const node = app.accessibility("id:multiple >> role:combobox");
  expect(node?.name).toBe("城市");
  expect(node?.value).toContain("北京");
});
