import { expect, test } from "nsh/test";
import { gallery } from "./testing";

test("只收数字，填满后检查", async () => {
  const app = await gallery("input-otp");
  await app.type("id:code", "1a2b3c456");
  expect(app.value("id:code")).toBe("123456");
  await app.waitFor("text:验证码不对，请重新输入。");
  await app.keyboard.press("backspace");
  await app.waitFor("text:验证码不对，请重新输入。", { state: "gone" });
  expect(app.value("id:code")).toBe("12345");
});

test("由应用清空，也能粘贴带横线的验证码", async () => {
  const app = await gallery("input-otp");
  await app.type("id:code", "12");
  await app.press("id:clear");
  expect(app.value("id:code")).toBe("");
  await app.paste("id:code >> label:验证码", { text: "202-500" });
  expect(app.value("id:code")).toBe("202500");
  expect(app.count("text:验证码不对，请重新输入。")).toBe(0);
});

test("字母转成大写，点标签得到焦点", async () => {
  const app = await gallery("input-otp");
  await app.type("id:letters", "a1");
  expect(app.value("id:letters")).toBe("NSH26A1");
  await app.press("id:code-label");
  await app.keyboard.press("backspace");
  expect(app.value("id:letters")).toBe("NSH26A1");
});

test("每格 32，组间 16", async () => {
  const app = await gallery("input-otp");
  expect(app.layout("id:four")?.width).toBe(4 * 32);
  expect(app.layout("id:four")?.height).toBe(32);
  expect(app.layout("id:letters")?.width).toBe(9 * 32 + 2 * 16);
});

test("读屏读到一个有名字的输入框，禁用时不能输入", async () => {
  const app = await gallery("input-otp");
  expect(app.accessibility("id:code")?.children.map((child) => child.name)).toEqual(["验证码"]);
  expect(app.accessibility("id:code")?.children[0].description).toBe("已发送到 138****0000，10 分钟内有效。");
  expect(app.accessibility("id:disabled")?.children[0].disabled).toBe(true);
});
