import { expect, test } from "nsh/test";
import { gallery, tabTo } from "./testing";

test("复制整段代码，图标变成对勾，过一会儿变回来", async () => {
  const app = await gallery("code-block");
  expect(app.accessibility("id:copy")?.name).toBe("复制");
  await app.press("id:copy");
  await app.waitFor("id:full >> label:已复制");
  expect(app.clipboard()).toMatch(/^import \{ readFile \}[\s\S]*\}\n$/);
  await app.waitFor("id:full >> label:已复制", { state: "gone" });
  expect(app.accessibility("id:copy")?.name).toBe("复制");
});

test("键盘也能复制，浮在右上角的按钮得到焦点时出现", async () => {
  const app = await gallery("code-block");
  await tabTo(app, "id:copy-floating");
  await app.wait(300);
  expect(app.viewStyle("id:copy-floating")?.effectiveOpacity).toBe(1);
  await app.keyboard.press("enter");
  await app.waitFor("id:plain >> label:已复制");
  expect(app.clipboard()).toBe("nsh add tyray-nsh-ui");
});

test("浮在右上角的按钮平时隐藏，指针移入时出现", async () => {
  const app = await gallery("code-block");
  expect(app.viewStyle("id:copy-floating")?.effectiveOpacity).toBe(0);
  await app.hover("id:plain >> text:/^\\$ nsh add/");
  await app.wait(300);
  expect(app.viewStyle("id:copy-floating")?.effectiveOpacity).toBe(1);
});

test("行号从 startLine 开始，和代码逐行对齐", async () => {
  const app = await gallery("code-block");
  const code = "id:full >> text:/^import/";
  const numbers = "id:full >> text:/^1\\n2/";
  expect(app.texts(numbers)[0].split("\n")).toHaveLength(9);
  expect(app.layout(numbers)?.y).toBe(app.layout(code)?.y);
  expect(app.layout(numbers)?.height).toBe(app.layout(code)?.height);
  expect(app.shows("id:diff >> text:/^12\\n13/")).toBe(true);
});

test("增删的行有底色，也有加减号，不只靠颜色", async () => {
  const app = await gallery("code-block");
  expect(app.count("id:diff >> text:+")).toBe(1);
  expect(app.count("id:diff >> text:−")).toBe(1);
});

test("字号：默认 14，小号 12；max-h 限制高度后在里面滚动", async () => {
  const app = await gallery("code-block");
  expect(app.spanStyle("id:full >> text:/^import/").fontSize).toBe(14);
  expect(app.spanStyle("id:small >> text:/^import/").fontSize).toBe(12);
  expect(app.layout("id:limited")?.height).toBe(128);
  expect(app.viewStyle("id:full")?.cornerRadii?.[0]).toBe(10);
});

test("`wrap` 时长的行会换行，占好几行高", async () => {
  const app = await gallery("code-block");
  expect(app.layout("id:wrapped")?.height ?? 0).toBeGreaterThan(24 + 22);
});
