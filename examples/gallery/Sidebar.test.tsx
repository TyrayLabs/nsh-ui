import { expect, open, test } from "nsh/test";
import { gallery, tabTo } from "./testing";

test("收起后只剩图标，再按一次展开", async () => {
  const app = await gallery("sidebar");
  expect(app.layout("id:sidebar")?.width).toBe(257);
  expect(app.accessibility("id:toggle-sidebar")?.name).toBe("收起侧边栏");
  await app.press("id:toggle-sidebar");
  expect(app.layout("id:sidebar")?.width).toBe(49);
  expect(app.layout("id:page-of-inbox")?.width).toBe(32);
  expect(app.count("id:group-label")).toBe(0);
  expect(app.count("id:page-of-inbox >> text:收件箱")).toBe(0);
  expect(app.accessibility("id:page-of-inbox")?.name).toBe("收件箱");
  expect(app.accessibility("id:toggle-sidebar")?.name).toBe("展开侧边栏");
  await app.press("id:toggle-sidebar");
  expect(app.layout("id:sidebar")?.width).toBe(257);
});

test("只剩图标时悬停显示名字，展开时不显示", async () => {
  const app = await gallery("sidebar");
  await app.hover("id:page-of-send");
  await app.wait(800);
  expect(app.count("text:已发送")).toBe(1);
  await app.press("id:toggle-sidebar");
  expect(app.count("text:已发送")).toBe(0);
  await app.hover("id:toggle-sidebar");
  await app.hover("id:page-of-send");
  await app.waitFor("text:已发送");
});

test("选中一页：底色、读屏状态和右侧数字", async () => {
  const app = await gallery("sidebar");
  expect(app.accessibility("id:page-of-inbox")?.current).toBe("page");
  expect(app.accessibility("id:page-of-inbox")?.name).toBe("收件箱 12");
  await app.press("id:page-of-send");
  expect(app.accessibility("id:page-of-send")?.selected).toBe(true);
  expect(app.accessibility("id:page-of-inbox")?.selected).toBe(false);
  await app.wait(300);
  await app.hover("id:toggle-sidebar");
  await app.wait(300);
  expect(app.viewStyle("id:page-of-send")?.backgroundColor).not.toBe(
    app.viewStyle("id:page-of-inbox")?.backgroundColor,
  );
  expect(app.layout("id:page-of-send")?.height).toBe(32);
});

test("子菜单可以用鼠标和键盘展开；只剩图标时按它会先展开侧边栏", async () => {
  const app = await gallery("sidebar");
  const expanded = () => app.accessibility("id:projects-trigger")?.expanded;
  expect(expanded()).toBe(true);
  await app.press("id:projects-trigger");
  expect(expanded()).toBe(false);
  await app.wait(500);
  expect(app.count("text:官网改版")).toBe(0);
  await tabTo(app, "id:projects-trigger");
  await app.keyboard.press("enter");
  expect(expanded()).toBe(true);
  await app.press("id:toggle-sidebar");
  await app.press("id:projects-trigger");
  expect(app.layout("id:sidebar")?.width).toBe(257);
  expect(expanded()).toBe(true);
});

test("`offcanvas` 整个收走，里面的按钮不再占用键盘焦点", async () => {
  const app = await gallery("sidebar");
  await app.press("id:toggle-outline");
  await app.wait(400);
  expect(app.shows("text:快速上手")).toBe(false);
  await tabTo(app, "id:toggle-outline");
  await app.keyboard.press("tab");
  await app.keyboard.press("enter");
  expect(app.count("text:产品手册：概述")).toBe(1);
  expect(app.shows("text:快速上手")).toBe(false);
});

test("窗口窄时是抽屉，选了一页或按 Esc 后关上", async () => {
  const app = await open("App.tsx", { width: 720, height: 900, platform: "windows" });
  await app.press("id:page-sidebar");
  expect(app.count("id:page-of-send")).toBe(0);
  await app.press("id:toggle-sidebar");
  expect(app.layout("id:sidebar")?.width).toBe(288);
  await app.press("id:page-of-send");
  await app.wait(500);
  expect(app.count("id:page-of-send")).toBe(0);
  expect(app.count("text:已发送")).toBe(1);
  await app.press("id:toggle-sidebar");
  await app.keyboard.press("escape");
  await app.wait(500);
  expect(app.count("id:page-of-send")).toBe(0);
});

test("Ctrl+B 展开和收起，点边缘也可以", async () => {
  const app = await gallery("sidebar");
  const width = () => app.layout("id:workspace")?.width;
  expect(width()).toBe(257);
  await app.keyboard.press("ctrl+b");
  expect(width()).toBe(49);
  // 其他几个示例关掉了快捷键，不受影响。
  expect(app.layout("id:sidebar")?.width).toBe(257);
  await app.wait(300);
  await app.press("id:workspace-rail");
  expect(width()).toBe(257);
});

test("顶部切换团队，底部打开用户菜单", async () => {
  const app = await gallery("sidebar");
  await app.press("id:team");
  await app.press("role:menuitem[/北坡工作室/]");
  await app.waitFor("id:team >> text:北坡工作室");
  await app.press("id:account");
  await app.waitFor("text:退出登录");
});

test("分组按钮新建项目，菜单项的操作平时隐藏、悬停时出现", async () => {
  const app = await gallery("sidebar");
  await app.press("id:add-project");
  await app.waitFor("id:project-新项目 4");
  const more = "label:春季活动的更多操作";
  expect(app.viewStyle(more)?.opacity).toBe(0);
  await app.hover("id:project-春季活动");
  await app.wait(300);
  expect(app.viewStyle(more)?.opacity).toBe(1);
  await app.press(more);
  await app.press("role:menuitem[删除]");
  await app.waitFor("id:project-春季活动", { state: "gone" });
});

test("键盘能到达平时隐藏的操作，到达后会显示", async () => {
  const app = await gallery("sidebar");
  await tabTo(app, "label:品牌手册的更多操作");
  await app.wait(200);
  expect(app.viewStyle("label:品牌手册的更多操作")?.opacity).toBe(1);
  await app.keyboard.press("enter");
  await app.waitFor("role:menuitem[打开]");
});

test("悬浮和内嵌：面板四周留空 8，搜索框能筛选菜单", async () => {
  const app = await gallery("sidebar");
  expect(app.layout("id:look-floating")?.width).toBe(256);
  await app.type("id:search-floating", "书签");
  await app.waitUntil(() => app.count("id:look-floating >> role:button[今天]") === 0);
  expect(app.count("id:look-floating >> role:button[书签]")).toBe(1);
  await app.press("id:toggle-inset");
  await app.wait(400);
  expect(app.shows("id:look-inset")).toBe(false);
});

test("加载时显示占位行", async () => {
  const app = await gallery("sidebar");
  expect(app.layout("id:skeletons")?.height).toBe(4 * 32);
});
