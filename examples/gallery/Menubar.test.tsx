import { expect, test } from "nsh/test";
import { gallery, tabTo } from "./testing";

test("打开后，指针移到旁边的标题就切换", async () => {
  const app = await gallery("menubar");
  await app.press("id:menu-file");
  await app.waitFor("id:item-new");
  await app.hover("id:menu-edit");
  await app.waitFor("id:item-undo");
  await app.waitFor("id:item-new", { state: "gone" });
  await app.press("id:item-undo");
  await app.waitFor("text:选了：撤销");
});

test("左右方向键在标题间移动，回车打开", async () => {
  const app = await gallery("menubar");
  await tabTo(app, "id:menu-file");
  await app.keyboard.press("right");
  await app.keyboard.press("enter");
  await app.waitFor("id:item-undo");
});

test("整条高 32，读屏名字是菜单栏，禁用的菜单打不开", async () => {
  const app = await gallery("menubar");
  expect(app.layout("id:bar")?.height).toBe(32);
  expect(app.accessibility("id:bar")?.name).toBe("菜单栏");
  expect(app.enabled("id:menu-help")).toBe(false);
});
