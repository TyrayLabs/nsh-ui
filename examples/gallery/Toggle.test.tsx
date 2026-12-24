import { expect, test } from "nsh/test";
import { focused, gallery, tabTo } from "./testing";

test("鼠标、回车和空格都能切换，组件自己保存状态", async () => {
  const app = await gallery("toggle");
  const pressed = () => app.accessibility("id:bookmark")?.pressed;
  expect(pressed()).toBe("false");
  await app.press("id:bookmark");
  expect(pressed()).toBe("true");
  await tabTo(app, "id:bookmark");
  await app.keyboard.press("enter");
  expect(pressed()).toBe("false");
  await app.keyboard.press("space");
  expect(pressed()).toBe("true");
});

test("按下后有底色，`defaultPressed` 一开始就按下", async () => {
  const app = await gallery("toggle");
  expect(app.accessibility("id:outline")?.pressed).toBe("true");
  const on = app.viewStyle("id:outline")?.backgroundColor;
  expect(app.viewStyle("id:bookmark")?.backgroundColor).not.toBe(on);
  await app.press("id:bookmark");
  await app.wait(300);
  expect(app.viewStyle("id:bookmark")?.backgroundColor).toBe(on);
});

test("由应用控制时跟随应用的值", async () => {
  const app = await gallery("toggle");
  expect(app.accessibility("id:wrap")?.pressed).toBe("true");
  await app.press("id:wrap");
  await app.waitFor("text:长行会一直向右延伸。");
  expect(app.accessibility("id:wrap")?.pressed).toBe("false");
});

test("禁用后不能按", async () => {
  const app = await gallery("toggle");
  expect(app.enabled("id:disabled")).toBe(false);
  expect(app.viewStyle("id:disabled")?.opacity).toBe(0.5);
});

test("高度、圆角和 shadcn 一致，键盘焦点有光环", async () => {
  const app = await gallery("toggle");
  for (const [size, height, radius] of [
    ["sm", 28, 8],
    ["default", 32, 10],
    ["lg", 36, 10],
  ] as const) {
    expect(app.layout(`id:size-${size}`)?.height).toBe(height);
    expect(app.viewStyle(`id:size-${size}`)?.cornerRadii?.[0]).toBe(radius);
  }
  await app.press("id:bookmark");
  expect(focused(app, "id:bookmark")).toBe(false);
  await tabTo(app, "id:bookmark");
  expect(app.accessibility("id:bookmark")?.name).toBe("收藏");
});
