import { expect, test } from "nsh/test";
import { focused, gallery, tabTo } from "./testing";

test("点开关、点标签、按空格都能切换", async () => {
  const app = await gallery("switch");
  await app.press("id:airplane");
  await app.waitFor("text:无线网络和蓝牙已关闭。");
  await app.press("id:airplane-label");
  await app.waitFor("text:网络正常。");
  await tabTo(app, "id:airplane");
  await app.keyboard.press("space");
  expect(app.accessibility("id:airplane")?.checked).toBe("true");
});

test("大小和 shadcn 一致", async () => {
  const app = await gallery("switch");
  expect(app.layout("id:size-default")?.width).toBe(32);
  expect(app.layout("id:size-default")?.height).toBe(18);
  expect(app.layout("id:size-sm")?.width).toBe(24);
  expect(app.layout("id:size-sm")?.height).toBe(14);
});

test("自己保存状态，读屏念名字和说明", async () => {
  const app = await gallery("switch");
  await app.press("id:focus");
  const focus = app.accessibility("id:focus");
  expect(focus?.role).toBe("switch");
  expect(focus?.checked).toBe("true");
  expect(focus?.name).toBe("跨设备共享专注状态");
  expect(focus?.description).toBe("在一台设备上打开专注，其他设备也会安静下来。");
});

test("禁用后变淡，不响应", async () => {
  const app = await gallery("switch");
  expect(app.enabled("id:disabled")).toBe(false);
  expect(app.viewStyle("id:disabled")?.opacity).toBe(0.5);
});

test("选项卡片整张能点，光环在卡片上", async () => {
  const app = await gallery("switch");
  await app.press("text:降低屏幕亮度，暂停后台同步。");
  expect(app.accessibility("id:card-switch")?.checked).toBe("false");
  await tabTo(app, "id:card");
  expect(focused(app, "id:card-switch")).toBe(false);
});
