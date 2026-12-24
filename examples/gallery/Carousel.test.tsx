import { expect, test } from "nsh/test";
import { focused, gallery, tabTo } from "./testing";

test("按钮切换，到头时禁用", async () => {
  const app = await gallery("carousel");
  expect(app.enabled("id:single-previous")).toBe(false);
  expect(app.accessibility("id:single-next")?.name).toBe("下一张");
  for (let i = 0; i < 4; i++) await app.press("id:single-next");
  expect(app.enabled("id:single-next")).toBe(false);
  expect(app.enabled("id:single-previous")).toBe(true);
  const slide = app.layout("id:single >> text:敦煌");
  const frame = app.layout("id:single");
  expect(slide!.x).toBeGreaterThan(frame!.x);
  expect(slide!.x).toBeLessThan(frame!.x + frame!.width);
});

test("一屏三张时宽度相等，间距 8", async () => {
  const app = await gallery("carousel");
  const slide = (n: number) => app.layout(`id:three >> role:group >> nth=${n}`);
  expect(Math.round(slide(1)!.x - slide(0)!.x)).toBe(Math.round(slide(0)!.width));
  expect(Math.abs(slide(0)!.width * 3 - (app.layout("id:three")!.width + 8))).toBeLessThan(2);
});

test("圆点跳到对应的一张，读屏知道选中哪个；首尾相接", async () => {
  const app = await gallery("carousel");
  await app.press("id:dot-4");
  await app.waitFor("text:第 5 张，共 5 张");
  expect(app.accessibility("id:dot-4")).toMatchObject({ name: "第 5 张", selected: true });
  expect(app.accessibility("id:dot-0")?.selected).toBe(false);
  await tabTo(app, "id:dot-4");
  await app.keyboard.press("right");
  await app.waitFor("text:第 1 张，共 5 张");
});

test("键盘：方向键、Home、End，有焦点光环", async () => {
  const app = await gallery("carousel");
  await tabTo(app, "id:single");
  await app.keyboard.press("right");
  expect(app.enabled("id:single-previous")).toBe(true);
  await app.keyboard.press("end");
  expect(app.enabled("id:single-next")).toBe(false);
  await app.keyboard.press("home");
  expect(app.enabled("id:single-previous")).toBe(false);
  await tabTo(app, "id:single-next");
  expect(focused(app, "id:single-next")).toBe(true);
});

test("竖向用上下键", async () => {
  const app = await gallery("carousel");
  await tabTo(app, "id:vertical");
  await app.keyboard.press("down");
  expect(app.enabled("id:vertical-previous")).toBe(true);
  await app.keyboard.press("up");
  expect(app.enabled("id:vertical-previous")).toBe(false);
});

test("按钮是 28 的圆形，在轮播外侧；读屏能念出每一张", async () => {
  const app = await gallery("carousel");
  const button = app.layout("id:single-next")!;
  const frame = app.layout("id:single")!;
  expect([button.width, button.height]).toEqual([28, 28]);
  expect(button.x).toBe(frame.x + frame.width + 20);
  expect(app.count("id:single >> label:第 1 张，共 5 张：外滩")).toBe(1);
});
