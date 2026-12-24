import { expect, test } from "nsh/test";
import { focused, gallery, tabTo } from "./testing";

test("点圆点或标签都能选，只有一个选中", async () => {
  const app = await gallery("radio-group");
  await app.press("id:compact");
  await app.waitFor("text:当前行距：紧凑");
  await app.press("id:label-comfortable");
  await app.waitFor("text:当前行距：宽松");
  expect(app.accessibility("id:compact")?.checked).toBe("false");
  expect(app.accessibility("id:comfortable")?.checked).toBe("true");
});

test("整组是一个 Tab 停靠点，方向键移动并选中", async () => {
  const app = await gallery("radio-group");
  await tabTo(app, "id:default");
  await app.keyboard.press("down");
  await app.waitFor("text:当前行距：宽松");
  await app.keyboard.press("tab");
  await app.wait(300);
  expect(focused(app, "id:left")).toBe(true);
  await app.keyboard.press("right");
  expect(app.accessibility("id:center")?.checked).toBe("true");
});

test("16 见方的圆，读屏念组名和选项名", async () => {
  const app = await gallery("radio-group");
  expect(app.layout("id:default")?.width).toBe(16);
  expect(app.layout("id:default")?.height).toBe(16);
  const group = app.accessibility("id:density");
  expect(group?.role).toBe("radiogroup");
  expect(group?.name).toBe("行距");
  expect(group?.children.map((child) => child.name)).toEqual(["紧凑", "默认", "宽松"]);
});

test("能禁用一项，也能禁用整组", async () => {
  const app = await gallery("radio-group");
  expect(app.enabled("id:pickup")).toBe(false);
  await app.press("id:pickup-label");
  expect(app.accessibility("id:pickup")?.checked).toBe("false");
  expect(app.enabled("id:locked-a")).toBe(false);
  expect(app.enabled("id:locked-b")).toBe(false);
  expect(app.viewStyle("id:locked-label")?.opacity).toBe(0.5);
});

test("没选时整组显示出错", async () => {
  const app = await gallery("radio-group");
  await app.wait(300);
  expect(app.viewStyle("id:mail")?.borderColors?.[0]).toBe(app.spanStyle("text:请选择一种通知方式。").color);
  expect(app.accessibility("id:mail")?.description).toBe("请选择一种通知方式。");
});

test("选项卡片整张能点", async () => {
  const app = await gallery("radio-group");
  await app.press("text:三个项目，适合自己使用。");
  expect(app.accessibility("id:free")?.checked).toBe("true");
  expect(app.accessibility("id:pro")?.checked).toBe("false");
});
