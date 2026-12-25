import { type App, expect, open, test } from "nsh/test";
import { focused, gallery, tabTo } from "./testing";

test("桌面：打开系统菜单，选中的项打勾，选了值就变", async () => {
  const app = await gallery("native-select");
  await app.press("id:state");
  expect(app.menu()?.map((item) => item.label)).toEqual(["待办", "进行中", "已完成", "已取消"]);
  expect(app.accessibility("id:state")?.expanded).toBe(true);
  await app.chooseMenuItem("进行中");
  await app.waitFor("text:当前是进行中");
  expect(app.texts("id:state")).toEqual(["进行中"]);
  expect(app.accessibility("id:state")?.expanded).toBe(false);
  await app.press("id:state");
  expect(app.menu()?.filter((item) => item.checked).map((item) => item.label)).toEqual(["进行中"]);
  await app.closeMenu();
  expect(app.shows("text:当前是进行中")).toBe(true);
});

test("键盘能打开，禁用项不能选", async () => {
  const app = await gallery("native-select");
  await tabTo(app, "id:state");
  await app.keyboard.press("enter");
  expect(app.menu()?.at(-1)?.disabled).toBe(true);
  await app.closeMenu();
  await app.wait(200);
  expect(focused(app, "id:state")).toBe(true);
});

test("分组显示标题，标题不能选", async () => {
  const app = await gallery("native-select");
  await app.press("id:groups");
  const menu = app.menu() ?? [];
  expect(menu.filter((item) => item.disabled).map((item) => item.label)).toEqual(["研发", "销售"]);
  await app.chooseMenuItem("客户经理");
  await app.waitFor("id:groups >> text:客户经理");
});

/** 手机上的系统菜单由原生部件显示，测试里只能找到这个部件，读它的菜单、替用户选一项。 */
function nativeMenu(app: App, inside: string) {
  for (let view = 1; view < 1000; view++) {
    const selector = `${inside} >> view:${view}`;
    try {
      const native = app.nativeProps(selector);
      if (native) return { selector, props: native.props as { items: { items: { label: string; checked: boolean }[] }[] } };
    } catch {
      // 不是原生部件，看下一个。
    }
  }
  throw new Error(`${inside} 里没有系统菜单`);
}

test("手机：用系统菜单，选了值就变，选中的项打勾", async () => {
  for (const platform of ["ios", "android"] as const) {
    const app = await open("fixtures/Gallery.tsx", { width: 800, height: 844, platform, colorScheme: "light" });
    await app.press("id:page-native-select");
    await app.nativeEvent(nativeMenu(app, "id:state").selector, "select", "done");
    await app.waitFor("text:当前是已完成");
    expect(app.texts("id:state")).toEqual(["已完成"]);
    const options = nativeMenu(app, "id:state").props.items[0].items;
    expect(options.filter((item) => item.checked).map((item) => item.label)).toEqual(["已完成"]);
    expect(nativeMenu(app, "id:groups").props.items.length).toBe(2);
  }
});

test("网页没有系统菜单，用 Select 的列表", async () => {
  const app = await open("fixtures/Gallery.tsx", { width: 1120, height: 900, platform: "web", colorScheme: "light" });
  await app.press("id:page-native-select");
  await app.press("id:state");
  await app.press("role:option[待办]");
  await app.waitFor("text:当前是待办");
});

test("尺寸、禁用、出错和读屏", async () => {
  const app = await gallery("native-select");
  expect(app.layout("id:size-default")?.height).toBe(32);
  expect(app.layout("id:size-sm")?.height).toBe(28);
  expect(app.enabled("id:disabled")).toBe(false);
  expect(app.viewStyle("id:invalid")?.borderColors?.[0]).toBe(app.spanStyle("text:请选择状态").color);
  const node = app.accessibility("id:size-default");
  expect(node?.role).toBe("combobox");
  expect(node?.name).toBe("默认");
  expect(node?.value).toBe("待办");
});
