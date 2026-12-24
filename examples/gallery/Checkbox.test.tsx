import { expect, test } from "nsh/test";
import { focused, gallery, tabTo } from "./testing";

test("点击、空格都能切换，自己保存状态", async () => {
  const app = await gallery("checkbox");
  await app.press("id:remember");
  expect(app.accessibility("id:remember")?.checked).toBe("true");
  await tabTo(app, "id:remember");
  await app.keyboard.press("space");
  expect(app.accessibility("id:remember")?.checked).toBe("false");
  await app.press("id:remember-label");
  expect(app.accessibility("id:remember")?.checked).toBe("true");
});

test("全选、部分选和都不选", async () => {
  const app = await gallery("checkbox");
  const all = () => app.accessibility("id:all")?.checked;
  expect(all()).toBe("mixed");
  await app.press("id:all-label");
  expect(all()).toBe("true");
  expect(app.accessibility("id:folder-文档")?.checked).toBe("true");
  await app.press("id:folder-文档");
  expect(all()).toBe("mixed");
  await app.press("id:all");
  await app.press("id:all");
  expect(all()).toBe("false");
});

test("16 见方，圆角 4，选中时填充主色", async () => {
  const app = await gallery("checkbox");
  await app.wait(300);
  expect(app.layout("id:off")?.width).toBe(16);
  expect(app.layout("id:off")?.height).toBe(16);
  expect(app.viewStyle("id:off")?.cornerRadii?.[0]).toBe(4);
  expect(app.viewStyle("id:off")?.backgroundColor ?? null).toBeNull();
  expect(app.viewStyle("id:on")?.backgroundColor).toBe(app.viewStyle("id:mixed")?.backgroundColor);
});

test("禁用后点方框和标签都没有反应", async () => {
  const app = await gallery("checkbox");
  expect(app.accessibility("id:locked")?.disabled).toBe(true);
  await app.press("id:locked-label");
  expect(app.accessibility("id:locked")?.checked).toBe("false");
});

test("出错时边框用危险色，读屏接着念原因", async () => {
  const app = await gallery("checkbox");
  await app.wait(300);
  expect(app.viewStyle("id:terms")?.borderColors?.[0]).toBe(app.spanStyle("text:同意后才能继续注册。").color);
  expect(app.accessibility("id:terms")?.name).toBe("同意服务条款");
  expect(app.accessibility("id:terms")?.description).toBe("同意后才能继续注册。");
});

test("选项卡片整张能点", async () => {
  const app = await gallery("checkbox");
  await app.press("text:有新版本时在夜间安装，不打断工作。");
  expect(app.accessibility("id:card-box")?.checked).toBe("false");
  await tabTo(app, "id:card");
  expect(focused(app, "id:card-box")).toBe(false);
});
