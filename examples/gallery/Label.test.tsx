import { expect, test } from "nsh/test";
import { focused, gallery } from "./testing";

test("点包着勾选框的标签，切换一次", async () => {
  const app = await gallery("label");
  expect(app.accessibility("id:terms-box")?.name).toBe("我已阅读并同意服务条款");
  await app.press("text:我已阅读并同意服务条款");
  expect(app.accessibility("id:terms-box")?.checked).toBe("true");
  await app.waitFor("text:已同意。");
  await app.press("id:terms-box");
  expect(app.accessibility("id:terms-box")?.checked).toBe("false");
});

test("点标签，同一个 Field 里的输入框得到焦点", async () => {
  const app = await gallery("label");
  expect(app.accessibility("id:email-input")?.name).toBe("邮箱");
  await app.press("id:email");
  await app.wait(300);
  expect(focused(app, "id:email-input")).toBe(true);
});

test("带图标的标签也能切换开关", async () => {
  const app = await gallery("label");
  expect(app.accessibility("id:wifi-switch")?.name).toBe("自动连接无线网络");
  await app.press("id:wifi");
  expect(app.accessibility("id:wifi-switch")?.checked).toBe("false");
});

test("控件禁用时，标签变淡，点了没有反应", async () => {
  const app = await gallery("label");
  expect(app.viewStyle("id:disabled")?.opacity).toBe(0.5);
  expect(app.viewStyle("id:disabled-box")?.effectiveOpacity).toBe(0.5);
  await app.press("id:disabled");
  expect(app.accessibility("id:disabled-box")?.checked).toBe("true");
});

test("标签不是 Tab 的停靠点", async () => {
  const app = await gallery("label");
  await app.press("id:terms");
  await app.press("id:email");
  await app.keyboard.press("tab");
  await app.wait(300);
  expect(focused(app, "id:wifi-switch")).toBe(true);
});
