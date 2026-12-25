import { expect, test } from "nsh/test";
import { focused, gallery, reveal, tabTo } from "./testing";

const score = (n: number | string) => `role:radio[${n} 分]`;

test("点第几颗就是几分，再点一次清空", async () => {
  const app = await gallery("rate");
  const star = (n: number) => `id:basic >> ${score(n)}`;
  await app.press(star(4));
  expect(app.accessibility(star(4))?.checked).toBe("true");
  expect(app.accessibility(star(2))?.checked).toBe("false");
  await app.press("id:basic-clear");
  expect(app.accessibility(star(4))?.checked).toBe("false");
});

test("不能清空时，再点一次不变", async () => {
  const app = await gallery("rate");
  await reveal(app, "id:keep");
  expect(app.count("id:keep-clear")).toBe(0);
  await app.press(`id:keep >> ${score(3)}`);
  expect(app.accessibility(`id:keep >> ${score(3)}`)?.checked).toBe("true");
});

test("整组一个 Tab 停靠点，方向键加减，Backspace 清空", async () => {
  const app = await gallery("rate");
  const star = (n: number) => `id:basic >> ${score(n)}`;
  await tabTo(app, star(2));
  await app.keyboard.press("right");
  expect(app.accessibility(star(3))?.checked).toBe("true");
  expect(focused(app, star(3))).toBe(true);
  await app.keyboard.press("left");
  expect(app.accessibility(star(2))?.checked).toBe("true");
  await app.keyboard.press("backspace");
  expect(app.accessibility(star(2))?.checked).toBe("false");
});

test("半颗：每颗分成两档", async () => {
  const app = await gallery("rate");
  expect(app.count("id:half >> role:radio")).toBe(10);
  await app.press(`id:half >> ${score(3.5)}`);
  expect(app.accessibility(`id:half >> ${score(3.5)}`)?.checked).toBe("true");
  expect(app.layout(`id:half >> ${score(3.5)}`)?.width).toBe(10);
});

test("说明文字念在分数后面，跟着变", async () => {
  const app = await gallery("rate");
  await app.press("id:service >> role:radio[5 分，很好]");
  expect(app.texts("id:service-word")).toContain("很好");
});

test("三种大小", async () => {
  const app = await gallery("rate");
  expect(["sm", "md", "lg"].map((id) => app.layout(`id:${id} >> ${score(1)}`)?.width)).toEqual([16, 20, 24]);
});

test("只显示时读屏念平均分，没有能点的", async () => {
  const app = await gallery("rate");
  expect(app.accessibility("id:readonly")?.name).toBe("店铺评分：4.3 分，满分 5 分");
  expect(app.count("id:readonly >> role:radio")).toBe(0);
});

test("禁用，和跟随 Field 的名字与出错", async () => {
  const app = await gallery("rate");
  expect(app.enabled(`id:disabled >> ${score(3)}`)).toBe(false);
  expect(app.accessibility("id:in-field >> role:radiogroup")?.name).toBe("物流速度");
  expect(app.accessibility(`id:in-field >> ${score(1)}`)?.description).toBe("请给物流打个分。");
});
