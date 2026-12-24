import { expect, test } from "nsh/test";
import { gallery, tabTo } from "./testing";

test("按钮展开和收起内容，读屏知道状态", async () => {
  const app = await gallery("collapsible");
  expect(app.accessibility("id:order")?.expanded).toBe(false);
  expect(app.count("text:收货地址")).toBe(0);
  await app.press("id:order");
  expect(app.accessibility("id:order")?.expanded).toBe(true);
  expect(app.accessibility("id:order")?.name).toBe("订单详情");
  await app.waitFor("text:收货地址");
  await app.press("id:order");
  await app.wait(500);
  expect(app.count("text:收货地址")).toBe(0);
});

test("键盘可以展开，`defaultOpen` 一开始就展开", async () => {
  const app = await gallery("collapsible");
  expect(app.shows("id:returns-details")).toBe(true);
  await tabTo(app, "id:returns");
  await app.keyboard.press("space");
  expect(app.accessibility("id:returns")?.expanded).toBe(false);
  await app.keyboard.press("enter");
  expect(app.accessibility("id:returns")?.expanded).toBe(true);
});

test("由应用控制时跟随应用的值；禁用后按不了", async () => {
  const app = await gallery("collapsible");
  await app.press("id:advanced");
  await app.waitFor("id:advanced >> text:隐藏高级设置");
  await app.waitFor("text:代理、超时时间和缓存目录。");
  expect(app.enabled("id:collapsible-disabled")).toBe(false);
});

test("减少动态效果时直接切换", async () => {
  const app = await gallery("collapsible", { reducedMotion: true });
  await app.press("id:order");
  expect(app.shows("text:收货地址")).toBe(true);
  await app.press("id:order");
  expect(app.count("text:收货地址")).toBe(0);
});
