import { expect, test } from "nsh/test";
import { focused, gallery, tabTo } from "./testing";

test("点标签换内容，只显示当前的一块", async () => {
  const app = await gallery("tabs");
  expect(app.count("id:content-overview")).toBe(1);
  await app.press("id:tab-analytics");
  await app.waitFor("id:content-analytics >> text:/增加了 8%/");
  expect(app.count("id:content-overview")).toBe(0);
  expect(app.accessibility("id:tab-analytics")?.selected).toBe(true);
  expect(app.accessibility("id:tab-overview")?.selected).toBe(false);
});

test("由应用控制时跟随应用的值", async () => {
  const app = await gallery("tabs");
  await app.press("id:line-reports");
  await app.waitFor("text:由应用控制，当前是“报告”。");
  expect(app.accessibility("id:line-reports")?.selected).toBe(true);
});

test("横向用左右键，竖向用上下键", async () => {
  const app = await gallery("tabs");
  await tabTo(app, "id:tab-overview");
  await app.keyboard.press("right");
  await app.wait(200);
  expect(focused(app, "id:tab-analytics")).toBe(true);
  expect(app.count("id:content-analytics")).toBe(1);
  await app.keyboard.press("down");
  expect(app.count("id:content-analytics")).toBe(1);
  await tabTo(app, "id:default-profile");
  await app.keyboard.press("down");
  await app.wait(200);
  expect(app.accessibility("id:default-password")?.selected).toBe(true);
});

test("读屏听到标签列表、标签和内容", async () => {
  const app = await gallery("tabs");
  expect(app.accessibility("id:list")?.role).toBe("tablist");
  expect(app.accessibility("id:list")?.name).toBe("项目");
  expect(app.accessibility("id:tab-overview")?.role).toBe("tab");
  expect(app.accessibility("id:content-overview")?.role).toBe("tabpanel");
});

test("高度、圆角和 shadcn 一致，禁用的标签按不了", async () => {
  const app = await gallery("tabs");
  expect(app.layout("id:list")?.height).toBe(32);
  expect(app.viewStyle("id:list")?.cornerRadii?.[0]).toBe(10);
  expect(app.viewStyle("id:tab-overview")?.cornerRadii?.[0]).toBe(8);
  expect(app.enabled("id:tab-disabled")).toBe(false);
  expect(app.viewStyle("id:tab-disabled")?.opacity).toBe(0.5);
});
