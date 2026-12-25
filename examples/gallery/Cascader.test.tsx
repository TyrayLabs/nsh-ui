import { expect, test } from "nsh/test";
import { focused, gallery, reveal, tabTo } from "./testing";

test("一级一级点下去，选到最后一级才算选中", async () => {
  const app = await gallery("cascader");
  await app.press("id:basic");
  await app.waitFor("role:option[浙江]");
  expect(app.count("role:listbox")).toBe(1);
  await app.press("role:option[浙江]");
  await app.press("role:option[宁波]");
  expect(app.count("role:listbox")).toBe(3);
  await app.waitFor("text:还没有选");
  await app.press("role:option[鄞州区]");
  await app.waitFor("text:选了：浙江、宁波、鄞州区");
  await app.waitFor("role:listbox", { state: "gone" });
  expect(app.texts("id:basic").join("")).toContain("浙江 / 宁波 / 鄞州区");
});

test("键盘：上下移动，左右换级，回车选中，焦点留在控件上", async () => {
  const app = await gallery("cascader");
  await tabTo(app, "id:basic");
  await app.keyboard.press("enter");
  await app.waitFor("role:option[浙江]");
  await app.keyboard.press("down");
  await app.keyboard.press("down"); // 江苏
  await app.keyboard.press("right"); // 南京
  await app.keyboard.press("down"); // 苏州
  await app.keyboard.press("right"); // 姑苏区
  await app.keyboard.press("left"); // 回到苏州
  await app.keyboard.press("enter"); // 再进去
  await app.keyboard.press("down"); // 吴中区
  await app.keyboard.press("enter");
  await app.waitFor("text:选了：江苏、苏州、吴中区");
  await app.waitFor("role:listbox", { state: "gone" });
  expect(focused(app, "id:basic")).toBe(true);
});

test("Escape 和点外面都能关闭，不改变选择", async () => {
  const app = await gallery("cascader");
  await app.press("id:basic");
  await app.waitFor("role:listbox");
  await app.keyboard.press("escape");
  await app.waitFor("role:listbox", { state: "gone" });
  await app.press("id:basic");
  await app.waitFor("role:listbox");
  await app.press("id:page-cascader");
  await app.waitFor("role:listbox", { state: "gone" });
  await app.waitFor("text:还没有选");
});

test("再打开时停在上次选的地方，禁用的选不了", async () => {
  const app = await gallery("cascader");
  await reveal(app, "id:clean");
  expect(app.texts("id:clean")).toContain("姑苏区");
  await app.press("id:clean");
  await app.waitFor("role:option[姑苏区]");
  expect(app.accessibility("role:option[姑苏区]")?.selected).toBe(true);
  expect(app.accessibility("role:option[苏州]")?.expanded).toBe(true);
  expect(app.enabled("role:option[海外（暂不配送）]")).toBe(false);
});

test("清除后变空", async () => {
  const app = await gallery("cascader");
  await reveal(app, "id:clean");
  await app.press("role:button[清除]");
  expect(app.texts("id:clean").join("")).not.toContain("姑苏区");
  expect(app.count("role:button[清除]")).toBe(0);
  expect(app.count("role:listbox")).toBe(0);
});

test("搜索：中文和拼音，上下键加回车", async () => {
  const app = await gallery("cascader");
  await app.press("id:search");
  await app.waitFor("label:搜索");
  await app.type("label:搜索", "没有的地方");
  await app.waitFor("text:没有找到");
  await app.clear("label:搜索");
  await app.type("label:搜索", "hangzhou");
  await app.waitFor("role:option[浙江 / 杭州 / 西湖区]");
  expect(app.count("role:option")).toBe(4);
  await app.keyboard.press("down");
  await app.keyboard.press("enter");
  await app.waitFor("role:listbox", { state: "gone" });
  expect(app.texts("id:search").join("")).toContain("浙江 / 杭州 / 上城区");
});

test("任意一级都能选，列表不关闭", async () => {
  const app = await gallery("cascader");
  await reveal(app, "id:any");
  await app.press("id:any");
  await app.press("role:option[数码]");
  expect(app.texts("id:any").join("")).toContain("数码");
  expect(app.count("role:listbox")).toBe(2);
  await app.press("role:option[音频]");
  expect(app.texts("id:any").join("")).toContain("数码 / 音频");
});

test("指针移上去就展开", async () => {
  const app = await gallery("cascader");
  await reveal(app, "id:hover");
  await app.press("id:hover");
  await app.hover("role:option[家居]");
  await app.waitFor("role:option[灯具]");
});

test("大小、禁用，和跟随 Field", async () => {
  const app = await gallery("cascader");
  expect(app.layout("id:sm")?.height).toBe(28);
  expect(app.layout("id:md")?.height).toBe(32);
  expect(app.enabled("id:disabled")).toBe(false);
  expect(app.accessibility("id:in-field")?.name).toContain("发货地");
  expect(app.accessibility("id:in-field")?.description).toBe("请选择发货地。");
});
