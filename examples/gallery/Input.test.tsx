import { expect, test } from "nsh/test";
import { focused, gallery, tabTo } from "./testing";

test("输入的文字交给应用", async () => {
  const app = await gallery("input");
  await app.type("id:basic", "小满");
  await app.waitFor("text:你好，小满");
  expect(app.value("id:basic")).toBe("小满");
});

test("高度、圆角和 shadcn 一致，获得焦点有光环", async () => {
  const app = await gallery("input");
  expect(app.layout("id:basic")?.height).toBe(32);
  expect(app.viewStyle("id:basic")?.cornerRadii?.[0]).toBe(10);
  expect(focused(app, "id:basic")).toBe(false);
  await tabTo(app, "id:basic");
  expect(focused(app, "id:basic")).toBe(true);
});

test("和按钮排成一行时让出位置，并排时一样宽", async () => {
  const app = await gallery("input");
  const field = app.layout("id:search");
  const button = app.layout("role:button[搜索]");
  expect(button?.x).toBe((field?.x ?? 0) + (field?.width ?? 0) + 8);
  expect(app.layout("id:last-name")?.width).toBe(app.layout("id:first-name")?.width);
});

test("禁用和只读都不能修改", async () => {
  const app = await gallery("input");
  expect(app.enabled("id:disabled")).toBe(false);
  expect(app.viewStyle("id:disabled")?.opacity).toBe(0.5);
  await app.type("id:readonly", "改").catch(() => {});
  expect(app.value("id:readonly")).toBe("NS-2025-0817");
});

test("改对以后，出错的样子和文字一起消失", async () => {
  const app = await gallery("input");
  await app.wait(300);
  const danger = app.viewStyle("id:invalid")?.borderColors?.[0];
  expect(danger).not.toBe(app.viewStyle("id:filled")?.borderColors?.[0]);
  expect(app.accessibility("id:invalid")?.description).toBe("邮箱格式不对，例如 name@example.com");
  await app.type("id:invalid", ".com");
  await app.waitFor("text:/^邮箱格式不对/", { state: "gone" });
  await app.keyboard.press("tab");
  await app.wait(300);
  expect(app.viewStyle("id:invalid")?.borderColors?.[0]).toBe(app.viewStyle("id:filled")?.borderColors?.[0]);
});

test("标签文字是读屏名字，星号不算", async () => {
  const app = await gallery("input");
  expect(app.accessibility("id:password")?.name).toBe("密码");
  expect(app.accessibility("id:required")?.name).toBe("公司名称");
});
