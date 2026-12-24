import { expect, test } from "nsh/test";
import { gallery, tabTo } from "./testing";

test("两端圆角、中间直角，相邻的边框只有一条", async () => {
  const app = await gallery("button-group");
  const look = (id: string) => app.viewStyle(`id:${id}`);
  // 四角都是直角时，`cornerRadii` 没有值。
  expect(look("mail-first")?.cornerRadii).toEqual([10, 0, 0, 10]);
  expect(look("mail-middle")?.cornerRadii).toBeUndefined();
  expect(look("mail-last")?.cornerRadii).toEqual([0, 10, 10, 0]);
  expect(look("mail-first")?.borderWidths).toEqual([1, 1, 1, 1]);
  expect(look("mail-middle")?.borderWidths).toEqual([1, 1, 1, 0]);
  const [first, middle] = [app.layout("id:mail-first"), app.layout("id:mail-middle")];
  expect(middle?.x).toBe((first?.x ?? 0) + (first?.width ?? 0));
});

test("竖向时上下拼接", async () => {
  const app = await gallery("button-group");
  expect(app.viewStyle("id:zoom-in")?.cornerRadii).toEqual([10, 10, 0, 0]);
  expect(app.viewStyle("id:zoom-out")?.cornerRadii).toEqual([0, 0, 10, 10]);
  expect(app.viewStyle("id:zoom-out")?.borderWidths?.[0]).toBe(0);
  expect(app.layout("id:zoom-out")?.y).toBeGreaterThan(app.layout("id:zoom-in")?.y ?? 0);
});

test("弹层的触发按钮也能拼接", async () => {
  const app = await gallery("button-group");
  expect(app.viewStyle("id:publish-more")?.cornerRadii).toEqual([0, 10, 10, 0]);
  await app.press("id:publish-more");
  await app.waitFor("text:也可以定时发布，或先存成草稿。");
  expect(app.accessibility("id:publish-more")?.expanded).toBe(true);
});

test("每个按钮各自响应，文字跟着变", async () => {
  const app = await gallery("button-group");
  await app.press("id:more");
  await app.waitFor("id:count >> text:2 件");
  await app.press("id:less");
  await app.press("id:less");
  await app.waitFor("id:count >> text:0 件");
  expect(app.enabled("id:less")).toBe(false);
  await app.press("id:more");
  await tabTo(app, "id:less");
  await app.keyboard.press("enter");
  await app.waitFor("id:count >> text:0 件");
});

test("读屏知道这是一组，分隔线和按钮一样高", async () => {
  const app = await gallery("button-group");
  expect(app.accessibility("id:mail")?.role).toBe("group");
  expect(app.accessibility("id:mail")?.name).toBe("邮件操作");
  expect(app.layout("id:separator")?.width).toBe(1);
  expect(app.layout("id:separator")?.height).toBe(30);
});
