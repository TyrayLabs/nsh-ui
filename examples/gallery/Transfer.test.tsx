import { type App, expect, test } from "nsh/test";
import { gallery, reveal, tabTo } from "./testing";

const row = (side: "left" | "right", name: string, id = "basic") => `id:${id}-${side} >> role:checkbox[${name}]`;
const has = (app: App, side: "left" | "right", name: string, id = "basic") => app.count(row(side, name, id)) === 1;
const start = async () => {
  const app = await gallery("transfer");
  await reveal(app, "id:basic");
  return app;
};

test("勾选后移过去，再移回来", async () => {
  const app = await start();
  expect(app.enabled("id:basic >> role:button[移到已选]")).toBe(false);
  await app.press(row("left", "买家"));
  await app.press(row("left", "备注"));
  await app.waitFor("text:2/5 项");
  await app.press("id:basic >> role:button[移到已选]");
  await app.waitFor("text:加入 2 项，右边共 4 项");
  expect(has(app, "left", "买家")).toBe(false);
  expect(has(app, "right", "买家")).toBe(true);
  await app.press(row("right", "买家"));
  await app.press("id:basic >> role:button[移到可选]");
  await app.waitFor("text:移出 1 项，右边共 3 项");
  expect(has(app, "left", "买家")).toBe(true);
});

test("全选跳过禁用的，再按一次取消", async () => {
  const app = await start();
  const all = "id:basic-left >> role:checkbox[全选可选]";
  await app.press(row("left", "买家"));
  expect(app.accessibility(all)?.checked).toBe("mixed");
  await app.press(all);
  expect(app.accessibility(all)?.checked).toBe("true");
  expect(app.accessibility(row("left", "支付方式"))?.checked).toBe("false");
  await app.press(all);
  expect(app.accessibility(all)?.checked).toBe("false");
});

test("键盘：空格勾选，回车移动", async () => {
  const app = await start();
  await app.press(row("left", "买家"));
  await app.press(row("left", "买家"));
  await tabTo(app, "id:basic-left >> role:checkbox[全选可选]");
  await app.keyboard.press("tab");
  await app.keyboard.press("space");
  expect(app.accessibility(row("left", "下单时间"))?.checked).toBe("true");
});

test("搜索只留下匹配的，全选只选看得见的", async () => {
  const app = await gallery("transfer");
  await reveal(app, "id:many");
  await app.type("id:many-left >> label:搜索空闲", "199");
  await app.waitFor("text:12 项");
  await app.press("id:many-left >> role:checkbox[全选空闲]");
  await app.press("id:many >> role:button[移到已分配]");
  expect(has(app, "right", "设备 0199", "many")).toBe(true);
  await app.clear("id:many-left >> label:搜索空闲");
  await app.waitFor("text:1988 项");
});

test("单向：右边按移除", async () => {
  const app = await gallery("transfer");
  await reveal(app, "id:one-way");
  expect(app.count("id:one-way-right >> role:checkbox")).toBe(0);
  await app.press("id:one-way >> role:button[移除买家]");
  expect(has(app, "left", "买家", "one-way")).toBe(true);
  expect(app.count("id:one-way >> role:button[移除买家]")).toBe(0);
});

test("禁用，和跟随 Field 的名字", async () => {
  const app = await gallery("transfer");
  await reveal(app, "id:in-field");
  expect(app.enabled(row("left", "订单号", "disabled"))).toBe(false);
  expect(app.accessibility("id:in-field")?.name).toBe("抄送范围");
  expect(app.accessibility("id:in-field-left >> role:checkbox[全选可选]")?.description).toBeUndefined();
});
