import { expect, test } from "nsh/test";
import { gallery } from "./testing";

const width = (app: Awaited<ReturnType<typeof gallery>>, id: string) => app.layout(`id:${id}`)?.width;

test("拖动分隔条改变大小，不超出最小和最大值", async () => {
  const app = await gallery("resizable");
  const handle = "id:horizontal >> label:调整侧边栏宽度";
  expect(width(app, "sidebar")).toBe(200);
  await app.drag(handle, { x: 50, y: 0 });
  expect(width(app, "sidebar")).toBe(250);
  await app.waitFor("text:/^侧边栏宽 250/");
  await app.drag(handle, { x: 300, y: 0 });
  expect(width(app, "sidebar")).toBe(320);
  await app.drag(handle, { x: -300, y: 0 });
  expect(width(app, "sidebar")).toBe(120);
});

test("键盘：Tab 到分隔条，方向键每次移动 10", async () => {
  const app = await gallery("resizable");
  const first = width(app, "sidebar")!;
  // 分隔条的焦点画在里面的线上，这里按方向键看有没有到。
  for (let i = 0; i < 40 && width(app, "sidebar") === first; i++) {
    await app.keyboard.press("tab");
    await app.keyboard.press("right");
  }
  expect(width(app, "sidebar")).toBe(first + 10);
  await app.keyboard.press("left");
  await app.keyboard.press("left");
  expect(width(app, "sidebar")).toBe(first - 10);
});

test("竖向的分隔条上下移动", async () => {
  const app = await gallery("resizable");
  const height = () => app.layout("id:upper")?.height;
  const before = height()!;
  await app.drag("id:nested >> label:调整上栏高度", { x: 0, y: 30 });
  expect(height()).toBe(before + 30);
});

test("锁定后不能拖动", async () => {
  const app = await gallery("resizable");
  const before = width(app, "locked-panel");
  await app.drag("id:locked >> label:已锁定", { x: 50, y: 0 }).catch(() => {});
  expect(width(app, "locked-panel")).toBe(before);
});
