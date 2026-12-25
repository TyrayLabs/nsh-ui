import { expect, open, test } from "nsh/test";
import { focused, gallery, tabTo } from "./testing";

test("选择一项后执行并关闭", async () => {
  const app = await gallery("dropdown-menu");
  await app.press("id:open-account");
  await app.waitFor("role:menu");
  expect(app.accessibility("id:open-account")?.expanded).toBe(true);
  await app.press("id:item-profile");
  await app.waitFor("text:选了：个人资料");
  await app.waitFor("role:menu", { state: "gone" });
});

test("键盘：打开、移动、进出子菜单、关闭后焦点回到按钮", async () => {
  const app = await gallery("dropdown-menu");
  await tabTo(app, "id:open-account");
  await app.keyboard.press("enter");
  await app.waitFor("role:menu");
  for (let i = 0; i < 4; i++) await app.keyboard.press("down");
  await app.keyboard.press("right");
  await app.waitFor("id:item-mail");
  expect(app.accessibility("id:sub")?.expanded).toBe(true);
  await app.keyboard.press("left");
  await app.waitFor("id:item-mail", { state: "gone" });
  await app.keyboard.press("right");
  await app.waitFor("id:item-mail");
  await app.keyboard.press("enter");
  await app.waitFor("text:选了：邮件");
  await app.wait(300);
  expect(focused(app, "id:open-account")).toBe(true);
});

test("每行高 28，禁用的行不能选", async () => {
  const app = await gallery("dropdown-menu");
  await app.press("id:open-account");
  await app.waitFor("role:menu");
  await app.wait(200);
  expect(app.layout("id:item-profile")?.height).toBe(28);
  expect(app.viewStyle("id:item-profile")?.cornerRadii?.[0]).toBe(8);
  expect(app.enabled("id:item-api")).toBe(false);
});

test("勾选和单选跟随应用的值，按下后菜单不关闭", async () => {
  const app = await gallery("dropdown-menu");
  await app.press("id:open-checks");
  await app.waitFor("id:item-status");
  expect(app.accessibility("id:item-status")?.role).toBe("menuitemcheckbox");
  expect(app.accessibility("id:item-status")?.checked).toBe("true");
  await app.press("id:item-status");
  expect(app.accessibility("id:item-status")?.checked).toBe("false");
  await app.press("id:item-activity");
  expect(app.accessibility("id:item-activity")?.checked).toBe("true");
  await app.keyboard.press("escape");
  await app.waitFor("id:item-status", { state: "gone" });

  await app.press("id:open-radio");
  await app.waitFor("id:item-top");
  expect(app.accessibility("id:item-bottom")?.checked).toBe("true");
  await app.press("id:item-top");
  expect(app.accessibility("id:item-top")?.role).toBe("menuitemradio");
  expect(app.accessibility("id:item-top")?.checked).toBe("true");
  expect(app.accessibility("id:item-bottom")?.checked).toBe("false");
});

test("危险操作用危险色", async () => {
  const app = await gallery("dropdown-menu");
  await app.press("id:open-icons");
  await app.waitFor("id:item-delete");
  expect(app.spanStyle("id:item-delete >> text:删除").color).not.toBe(app.spanStyle("role:menu >> text:编辑").color);
});

test("底部面板里，子菜单原地换页并能返回", async () => {
  const app = await gallery("dropdown-menu");
  await app.press("id:open-sheet");
  await app.waitFor("text:复制链接");
  await app.wait(500);
  await app.press("id:sheet-sub");
  await app.waitFor("text:工作");
  expect(app.shows("text:复制链接")).toBe(false);
  await app.press("text:返回");
  await app.waitFor("text:复制链接");
});

test("手机上是底部面板，每行至少高 44", async () => {
  const app = await open("fixtures/Gallery.tsx", { width: 390, height: 844, platform: "ios", safeArea: { bottom: 34 } });
  await app.press("id:menu");
  await app.press("id:page-dropdown-menu");
  await app.press("id:open-account");
  await app.waitFor("id:item-profile");
  await app.wait(600);
  expect(app.layout("id:item-profile")?.height).toBe(44);
  expect(app.layout("id:item-profile")?.width).toBe(390 - 16);
  const last = app.layout("role:menuitem[退出登录]")!;
  expect(last.y + last.height).toBe(844 - 34 - 8);
});
