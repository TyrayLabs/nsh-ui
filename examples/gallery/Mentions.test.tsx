import { expect, test } from "nsh/test";
import { gallery, reveal } from "./testing";

test("打 @ 出现列表，筛选后回车选中，写进文字", async () => {
  const app = await gallery("mentions");
  await app.type("id:basic", "请 @");
  await app.waitFor("role:option[林晓]");
  await app.type("id:basic", "chen");
  await app.waitFor("role:option[林晓]", { state: "gone" });
  await app.keyboard.press("enter");
  await app.waitFor("role:option", { state: "gone" });
  expect(app.value("id:basic")).toBe("请 @陈默 ");
  await app.waitFor("text:刚提到：陈默");
  await app.type("id:basic", "看一下");
  expect(app.value("id:basic")).toBe("请 @陈默 看一下");
});

test("上下键移动，跳过禁用的，Tab 也能选", async () => {
  const app = await gallery("mentions");
  await app.type("id:basic", "@");
  await app.waitFor("role:option[林晓]");
  await app.keyboard.press("up"); // 苏禾禁用，跳到许言
  expect(app.accessibility("role:option[许言]")?.selected).toBe(true);
  await app.keyboard.press("down");
  await app.keyboard.press("down");
  await app.keyboard.press("tab");
  expect(app.value("id:basic")).toBe("@陈默 ");
});

test("鼠标点选", async () => {
  const app = await gallery("mentions");
  await app.type("id:basic", "@");
  await app.waitFor("role:option[周宁]");
  await app.press("role:option[周宁]");
  expect(app.value("id:basic")).toBe("@周宁 ");
});

test("Escape 关闭后继续写不再打开，新的 @ 会打开", async () => {
  const app = await gallery("mentions");
  await app.type("id:basic", "@");
  await app.waitFor("role:option[林晓]");
  await app.keyboard.press("escape");
  await app.waitFor("role:option", { state: "gone" });
  await app.type("id:basic", "林");
  expect(app.count("role:option")).toBe(0);
  await app.type("id:basic", " @");
  await app.waitFor("role:option[林晓]");
});

test("邮箱地址里的 @ 不触发，没有匹配时说明", async () => {
  const app = await gallery("mentions");
  await app.type("id:basic", "lin@");
  await app.wait(100);
  expect(app.count("role:option")).toBe(0);
  await app.type("id:basic", " @不存在");
  await app.waitFor("text:没有找到");
});

test("不同的符号出现不同的列表", async () => {
  const app = await gallery("mentions");
  await reveal(app, "id:two");
  await app.type("id:two", "#");
  await app.waitFor("role:option[性能优化]");
  await app.keyboard.press("enter");
  await app.type("id:two", "@");
  await app.waitFor("role:option[林晓]");
  await app.keyboard.press("enter");
  expect(app.value("id:two")).toBe("#性能优化 @林晓 ");
});

test("从服务器查：先显示正在查找，再显示结果", async () => {
  const app = await gallery("mentions");
  await reveal(app, "id:remote");
  await app.type("id:remote", "/前端");
  await app.waitFor("text:正在查找");
  await app.waitFor("role:option[前端一号]");
  await app.keyboard.press("enter");
  expect(app.value("id:remote")).toBe("/前端一号 ");
});

test("列表在光标下面，靠近正在写的字", async () => {
  const app = await gallery("mentions");
  await app.type("id:basic", "@");
  await app.waitFor("role:option[林晓]");
  await app.wait(200);
  const box = app.layout("id:basic")!;
  const list = app.layout("role:listbox")!;
  expect(list.x).toBeGreaterThan(box.x);
  expect(list.x).toBeLessThan(box.x + 60);
  expect(list.y).toBeGreaterThan(box.y + 20);
  expect(list.y).toBeLessThan(box.y + 60);
});

test("禁用和只读，跟随 Field", async () => {
  const app = await gallery("mentions");
  expect(app.enabled("id:disabled")).toBe(false);
  expect(app.accessibility("id:in-field")?.name).toBe("通知内容");
  expect(app.accessibility("id:in-field")?.description).toBe("请写点内容。");
});

test("接着再提到一个人", async () => {
  const app = await gallery("mentions");
  await app.type("id:basic", "@");
  await app.waitFor("role:option[林晓]");
  await app.keyboard.press("enter");
  await app.type("id:basic", "和 @");
  await app.waitFor("role:option[陈默]");
  await app.press("role:option[陈默]");
  expect(app.value("id:basic")).toBe("@林晓 和 @陈默 ");
});
