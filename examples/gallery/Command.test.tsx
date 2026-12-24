import { expect, test } from "nsh/test";
import { gallery } from "./testing";

test("输入筛选，回车执行第一条", async () => {
  const app = await gallery("command");
  await app.type("id:inline", "rili");
  expect(app.count("id:inline >> role:option")).toBe(1);
  await app.keyboard.press("enter");
  await app.waitFor("text:执行了：日历");
});

test("上下键跳过禁用的命令", async () => {
  const app = await gallery("command");
  await app.type("id:inline", "计");
  await app.clear("id:inline");
  await app.keyboard.press("down");
  await app.keyboard.press("down");
  await app.keyboard.press("enter");
  await app.waitFor("text:执行了：个人资料");
  expect(app.enabled("id:inline >> role:option[计算器]")).toBe(false);
});

test("Ctrl+K 打开对话框，选中后关闭并执行", async () => {
  const app = await gallery("command");
  await app.keyboard.press("mod+k");
  await app.waitFor("id:dialog");
  await app.type("id:dialog", "账单");
  await app.keyboard.press("enter");
  await app.waitFor("id:dialog", { state: "gone" });
  await app.waitFor("text:执行了：账单");
});

test("对话框里按 Esc 先清空输入，再关闭", async () => {
  const app = await gallery("command");
  await app.press("id:open");
  await app.waitFor("id:dialog");
  await app.type("id:dialog", "账单");
  expect(app.count("id:dialog >> role:option")).toBe(1);
  await app.keyboard.press("escape");
  expect(app.count("id:dialog >> role:option")).toBe(6);
  await app.keyboard.press("escape");
  await app.waitFor("id:dialog", { state: "gone" });
  expect(app.shows("text:还没有执行命令")).toBe(true);
});

test("选中的项打勾，跟着变", async () => {
  const app = await gallery("command");
  expect(app.accessibility("id:themes >> role:option[跟随系统]")?.checked).toBe("true");
  await app.press("id:themes >> role:option[深色]");
  expect(app.accessibility("id:themes >> role:option[深色]")?.checked).toBe("true");
  expect(app.accessibility("id:themes >> role:option[跟随系统]")?.checked).not.toBe("true");
});

test("显示快捷键和没有结果的提示", async () => {
  const app = await gallery("command");
  expect(app.shows("id:inline >> text:Ctrl+P")).toBe(true);
  expect(app.shows("id:empty >> text:没有找到这个命令")).toBe(true);
  expect(app.viewStyle("id:inline")?.cornerRadii?.[0]).toBe(14);
});
