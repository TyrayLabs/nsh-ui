import { type App, expect, test } from "nsh/test";
import { gallery, tabTo } from "./testing";

/** 表格里现在画出来的编号。 */
const ids = (app: App, table: string) => app.texts(`id:${table} >> text:/^P\\d{6}$/`);
const checkedRow = (app: App, table: string, row: number) =>
  app.accessibility(`id:${table} >> label:选择第 ${row} 行`)?.checked;

test("点列标题排序：升序、降序、取消", async () => {
  const app = await gallery("data-table");
  await app.press("id:payments >> id:sort:amount");
  expect(app.shows("id:payments >> text:¥10.00")).toBe(true);
  expect(app.shows("id:payments >> text:P000001")).toBe(true);
  await app.press("id:payments >> id:sort:amount");
  expect(app.shows("id:payments >> text:P000001")).toBe(false);
  await app.press("id:payments >> id:sort:amount");
  expect(ids(app, "payments")).toContain("P000001");
  expect(ids(app, "payments")).toHaveLength(8);
});

test("sortValue 决定怎么排：状态按业务顺序，不按文字", async () => {
  const app = await gallery("data-table");
  await app.press("id:payments >> id:sort:status");
  expect(app.count("id:payments >> text:成功")).toBe(8);
});

test("筛选文字匹配任意一列，回到第一页；没有结果时说明", async () => {
  const app = await gallery("data-table");
  await app.press("id:payments >> text:下一页");
  await app.waitFor("id:payments >> text:/^第 2 页/");
  await app.type("id:filter", "失败");
  await app.waitFor("id:payments >> text:/，共 7 行$/");
  expect(app.shows("id:payments >> text:第 1 页，共 1 页")).toBe(true);
  expect(app.count("id:payments >> text:失败")).toBe(7);
  await app.clear("id:filter");
  await app.type("id:filter", "LIN.XIAOYU1@");
  expect(ids(app, "payments")).toEqual(["P000001"]);
  await app.clear("id:filter");
  await app.type("id:filter", "查不到");
  await app.waitFor("id:payments >> text:没有结果");
  expect(app.shows("id:none >> text:没有结果")).toBe(true);
});

test("翻页到头时按钮禁用，最后一页只显示剩下的行", async () => {
  const app = await gallery("data-table");
  const previous = "id:payments >> role:button[上一页]";
  const next = "id:payments >> role:button[下一页]";
  expect(app.enabled(previous)).toBe(false);
  await app.press(next);
  await app.press(next);
  await app.waitFor("id:payments >> text:第 3 页，共 3 页");
  expect(app.enabled(next)).toBe(false);
  expect(app.enabled(previous)).toBe(true);
  expect(ids(app, "payments")).toHaveLength(7);
});

test("勾选多行；全选只选当前页，翻页后仍然记得", async () => {
  const app = await gallery("data-table");
  const all = "id:payments >> label:全选";
  expect(checkedRow(app, "payments", 2)).toBe("true");
  expect(app.accessibility(all)?.checked).toBe("mixed");
  await app.press("id:payments >> label:选择第 1 行");
  await app.waitFor("id:payments >> text:已选 2 行，共 23 行");
  await app.press(all);
  await app.waitFor("id:payments >> text:已选 8 行，共 23 行");
  expect(app.accessibility(all)?.checked).toBe("true");
  await app.press("id:payments >> text:下一页");
  await app.waitFor("id:payments >> text:/^第 2 页/");
  expect(app.accessibility(all)?.checked).toBe("false");
  await app.press("id:payments >> text:上一页");
  await app.waitFor("id:payments >> text:/^第 1 页/");
  await app.press(all);
  await app.waitFor("id:payments >> text:已选 0 行，共 23 行");
});

test("选中跟着数据走，不跟着位置走", async () => {
  const app = await gallery("data-table");
  await app.press("id:payments >> id:sort:id");
  await app.press("id:payments >> id:sort:id");
  await app.press("id:payments >> text:下一页");
  await app.press("id:payments >> text:下一页");
  await app.waitFor("id:payments >> text:P000002");
  expect(checkedRow(app, "payments", 6)).toBe("true");
  expect(checkedRow(app, "payments", 2)).toBe("false");
});

test("选中的行可以由应用控制", async () => {
  const app = await gallery("data-table");
  await app.press("id:pick-first");
  expect([1, 2, 3, 4].map((row) => checkedRow(app, "controlled", row))).toEqual(["true", "false", "true", "false"]);
  await app.press("id:pick-none");
  expect([1, 2, 3, 4].map((row) => checkedRow(app, "controlled", row))).toEqual(["false", "false", "false", "false"]);
});

test("键盘：方向键移动，空格勾选", async () => {
  const app = await gallery("data-table");
  await app.press("id:payments >> text:P000003");
  await app.waitFor("text:按了 P000003");
  await app.keyboard.press("down");
  await app.keyboard.press("space");
  expect(checkedRow(app, "payments", 4)).toBe("true");
  await app.keyboard.press("space");
  expect(checkedRow(app, "payments", 4)).toBe("false");
});

test("全选可以用 Tab 到达并用空格切换", async () => {
  const app = await gallery("data-table");
  const all = "id:controlled >> label:全选";
  await tabTo(app, "id:pick-none");
  for (let i = 0; i < 8 && app.accessibility(all)?.checked !== "true"; i++) {
    await app.keyboard.press("tab");
    await app.keyboard.press("space");
  }
  expect(app.accessibility(all)?.checked).toBe("true");
});

test("十万行：只画看得见的行，滚到很远也对，排序不卡住", async () => {
  const app = await gallery("data-table");
  expect(ids(app, "many").length).toBeLessThan(40);
  await app.wheel("text:/^点一行/", { y: 600 });
  await app.wheel("id:many", { y: 37 * 50_000 });
  await app.waitFor("id:many >> text:P050001");
  expect(ids(app, "many").length).toBeLessThan(40);
  await app.press("id:many >> id:sort:email");
  await app.press("id:many >> id:sort:id");
  await app.press("id:many >> id:sort:id");
  await app.waitFor("id:many >> text:P050000");
});

test("行高和圆角与 Table 一致，数字右对齐", async () => {
  const app = await gallery("data-table");
  const row = (n: number) => app.layout(`id:payments >> label:选择第 ${n} 行`)?.y ?? 0;
  expect(row(3) - row(2)).toBe(37);
  const right = (text: string) => {
    const box = app.layout(`id:payments >> text:${text}`);
    return (box?.x ?? 0) + (box?.width ?? 0);
  };
  expect(right("¥10.00")).toBe(right("¥89.19"));
});
