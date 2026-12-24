import { expect, test } from "nsh/test";
import { gallery } from "./testing";

test("读屏知道这是表格，行、列标题和单元格各有角色", async () => {
  const app = await gallery("table");
  expect(app.count("role:table[最近的发票]")).toBe(1);
  expect(app.count("id:invoices >> role:columnheader")).toBe(4);
  expect(app.count("id:row-INV001 >> role:cell")).toBe(4);
});

test("行高、内边距和字号与 shadcn 一致，各行的列对齐", async () => {
  const app = await gallery("table");
  expect(app.layout("id:invoices >> role:columnheader[状态]")?.height).toBe(40);
  expect(app.layout("id:row-INV001 >> role:cell[已付款]")?.height).toBe(36);
  expect(app.spanStyle("id:row-INV001 >> text:INV001")).toMatchObject({ fontSize: 14, fontWeight: 500 });
  const head = app.layout("id:invoices >> role:columnheader[付款方式]");
  const cell = app.layout("id:row-INV003 >> role:cell[银行转账]");
  expect(cell?.x).toBe(head?.x);
  expect(cell?.width).toBe(head?.width);
});

test("行之间有分隔线，最后一行没有", async () => {
  const app = await gallery("table");
  expect(app.viewStyle("id:row-INV001")?.borderWidths?.[2]).toBe(1);
  expect(app.viewStyle("id:row-INV004")?.borderWidths?.[2] ?? 0).toBe(0);
});

test("悬停和选中时变底色，读屏知道哪一行选中", async () => {
  const app = await gallery("table");
  expect(app.viewStyle("id:row-INV001")?.backgroundColor).toBeUndefined();
  await app.hover("id:row-INV001");
  expect(app.viewStyle("id:row-INV001")?.backgroundColor).toBeDefined();
  expect(app.accessibility("id:pick-INV002")?.selected).toBe(true);
  await app.press("id:choose-INV003");
  expect(app.accessibility("id:pick-INV002")?.selected).toBe(false);
  expect(app.accessibility("id:pick-INV003")?.selected).toBe(true);
  expect(app.viewStyle("id:pick-INV003")?.backgroundColor).toBeDefined();
});

test("比容器宽时在表格里横向滚动", async () => {
  const app = await gallery("table");
  expect(app.layout("id:wide")?.width).toBe(800);
  expect(app.layout("id:page")?.width).toBeLessThan(900);
  await app.wheel("id:page", { y: 2000 });
  const before = app.layout("id:wide")?.x ?? 0;
  await app.wheel("id:wide", { x: 100 });
  expect(app.layout("id:wide")?.x).toBe(before - 100);
});
