import { expect, test } from "nsh/test";
import { focused, gallery } from "./testing";

test("附加内容按 align 摆放，和写的顺序无关", async () => {
  const app = await gallery("input-group");
  const icon = app.layout("id:search-icon");
  const input = app.layout("id:search-input");
  const count = app.layout("id:search >> text:12 个结果");
  expect(app.layout("id:search")?.height).toBe(32);
  expect((icon?.x ?? 0) < (input?.x ?? 0)).toBe(true);
  expect((count?.x ?? 0) >= (input?.x ?? 0) + (input?.width ?? 0)).toBe(true);
  expect((app.layout("text:转账金额")?.y ?? 0) < (app.layout("id:amount-input")?.y ?? 0)).toBe(true);
  expect((app.layout("text:0/140")?.y ?? 0) > (app.layout("id:comment-input")?.y ?? 0)).toBe(true);
});

test("点图标，输入框得到焦点，光环在外框上", async () => {
  const app = await gallery("input-group");
  await app.press("id:search-icon");
  await app.wait(300);
  expect(focused(app, "id:search")).toBe(true);
  expect(focused(app, "id:search-input")).toBe(false);
  await app.press("id:site-label");
  await app.wait(300);
  expect(focused(app, "id:search")).toBe(false);
  expect(focused(app, "id:site")).toBe(true);
  expect(app.accessibility("id:site-input")?.name).toBe("网站地址");
});

test("按钮能用，不会把焦点交给输入框", async () => {
  const app = await gallery("input-group");
  expect(app.layout("id:reveal")?.height).toBe(24);
  await app.press("id:reveal");
  await app.wait(300);
  expect(app.accessibility("id:reveal")?.name).toBe("隐藏密码");
  expect(focused(app, "id:password")).toBe(false);
});

test("附加内容可以出现和消失", async () => {
  const app = await gallery("input-group");
  expect(app.count("id:clear")).toBe(0);
  await app.type("id:keyword-input", "春天");
  await app.press("id:clear");
  expect(app.value("id:keyword-input")).toBe("");
  expect(app.count("id:clear")).toBe(0);
});

test("禁用和出错显示在外框上", async () => {
  const app = await gallery("input-group");
  await app.wait(300);
  expect(app.enabled("id:disabled-input")).toBe(false);
  expect(app.viewStyle("id:disabled")?.opacity).toBe(0.5);
  expect(app.viewStyle("id:disabled-input")?.effectiveOpacity).toBe(0.5);
  expect(app.viewStyle("id:invalid")?.borderColors?.[0]).toBe(
    app.spanStyle("text:邮箱缺少 @ 后面的部分。").color,
  );
  expect(app.accessibility("id:invalid-input")?.description).toBe("邮箱缺少 @ 后面的部分。");
});

test("多行时跟着内容长高", async () => {
  const app = await gallery("input-group");
  const before = app.layout("id:comment")?.height ?? 0;
  await app.type("id:comment-input", "一\n二\n三\n四\n五");
  expect(app.layout("id:comment")?.height ?? 0).toBeGreaterThan(before);
  await app.waitFor("text:9/140");
});
