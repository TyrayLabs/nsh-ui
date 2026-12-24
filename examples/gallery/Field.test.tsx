import { expect, test } from "nsh/test";
import { focused, gallery, tabTo } from "./testing";

test("标签、说明联系到控件", async () => {
  const app = await gallery("field");
  const detail = app.accessibility("id:detail");
  expect(detail?.name).toBe("详细地址");
  expect(detail?.description).toBe("写到门牌号，方便快递员找到。");
  await app.press("id:detail-label");
  await app.wait(300);
  expect(focused(app, "id:detail")).toBe(true);
  await app.press("id:sync-label");
  expect(app.accessibility("id:sync")?.checked).toBe("false");
});

test("一组字段用标题命名，里面的控件仍然能单独读到", async () => {
  const app = await gallery("field");
  const address = app.accessibility("id:address");
  expect(address?.role).toBe("group");
  expect(address?.name).toBe("收货地址");
  expect(address?.children.map((child) => child.name)).toContain("收货人");
});

test("出错时控件变样，读屏改念错误；改好后恢复", async () => {
  const app = await gallery("field");
  await app.wait(300);
  const normal = app.viewStyle("id:username")?.borderColors?.[0];
  expect(app.accessibility("id:username")?.description).toBe("别人会用它找到你。");
  await app.press("id:check");
  await app.wait(300);
  expect(app.viewStyle("id:username")?.borderColors?.[0]).not.toBe(normal);
  expect(app.spanStyle("id:username-label >> text:用户名").color).toBe(
    app.spanStyle("id:username-error >> text:用户名至少 4 个字符").color,
  );
  expect(app.accessibility("id:username-error")?.role).toBe("alert");
  expect(app.accessibility("id:username")?.description).toContain("用户名至少包含一个数字");
  await app.type("id:username", "2025");
  await app.press("id:check");
  await app.waitFor("id:username-error", { state: "gone" });
  await app.wait(300);
  expect(app.viewStyle("id:username")?.borderColors?.[0]).toBe(normal);
  expect(app.accessibility("id:username")?.description).toBe("别人会用它找到你。");
});

test("禁用 Field，控件和标签一起禁用", async () => {
  const app = await gallery("field");
  expect(app.enabled("id:disabled")).toBe(false);
  expect(app.viewStyle("id:disabled-label")?.opacity).toBe(0.5);
});

test("responsive 按宽度切换横竖", async () => {
  const app = await gallery("field");
  const wide = app.layout("id:responsive");
  expect(app.layout("id:responsive-input")?.y).toBe(wide?.y);
  await app.setViewport(720, 900);
  await app.wait(100);
  const narrow = app.layout("id:responsive");
  expect(app.layout("id:responsive-input")?.x).toBe(narrow?.x);
  expect(app.layout("id:responsive-input")?.width).toBe(narrow?.width);
});

test("选项卡片整张能点，键盘焦点的光环在卡片上", async () => {
  const app = await gallery("field");
  expect(app.accessibility("id:yearly")?.name).toBe("按年付费");
  await app.press("text:每年 268 元，平均每月 22 元。");
  expect(app.accessibility("id:yearly")?.checked).toBe("true");
  expect(app.accessibility("id:monthly")?.checked).toBe("false");
  await tabTo(app, "id:card-yearly");
  expect(focused(app, "id:yearly")).toBe(false);
  await app.keyboard.press("up");
  await app.wait(300);
  expect(app.accessibility("id:monthly")?.checked).toBe("true");
  expect(focused(app, "id:card-monthly")).toBe(true);
});
