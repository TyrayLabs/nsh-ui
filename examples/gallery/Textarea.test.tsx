import { expect, test } from "nsh/test";
import { focused, gallery, tabTo } from "./testing";

test("至少 64 高，内容多了长高，到上限停下", async () => {
  const app = await gallery("textarea");
  expect(app.layout("id:basic")?.height).toBe(64);
  expect(app.viewStyle("id:basic")?.cornerRadii?.[0]).toBe(10);
  await app.type("id:basic", "一\n二\n三\n四\n五");
  // 5 行，每行 20，加上下内边距和边框。
  expect(app.layout("id:basic")?.height).toBe(118);
  expect(app.layout("id:limited")?.height).toBe(96);
});

test("回车换行，发送后清空", async () => {
  const app = await gallery("textarea");
  expect(app.enabled("id:send")).toBe(false);
  await app.type("id:message", "你好");
  await app.submit("id:message");
  await app.type("id:message", "在吗");
  expect(app.value("id:message")).toBe("你好\n在吗");
  await app.press("id:send");
  expect(app.value("id:message")).toBe("");
});

test("焦点、禁用和出错", async () => {
  const app = await gallery("textarea");
  await tabTo(app, "id:basic");
  expect(focused(app, "id:basic")).toBe(true);
  expect(app.enabled("id:disabled")).toBe(false);
  expect(focused(app, "id:invalid")).toBe(true); // 出错的光环也是 3 宽
  expect(app.accessibility("id:invalid")?.name).toBe("出错");
  expect(app.accessibility("id:invalid")?.description).toBe("请至少写 10 个字，方便我们定位问题。");
});
