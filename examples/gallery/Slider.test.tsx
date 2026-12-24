import { type App, expect, test } from "nsh/test";
import { focused, gallery, tabTo } from "./testing";

const value = (app: App, id: string) => app.accessibility(`id:${id} >> role:adjustable`)?.value;

test("方向键、Home、End 改变值", async () => {
  const app = await gallery("slider");
  await tabTo(app, "id:volume >> role:adjustable");
  await app.keyboard.press("right");
  expect(value(app, "volume")).toBe("41");
  await app.keyboard.press("home");
  expect(value(app, "volume")).toBe("0");
  await app.keyboard.press("end");
  expect(value(app, "volume")).toBe("100");
});

test("拖动滑块，松手时报告一次", async () => {
  const app = await gallery("slider");
  await app.drag("id:volume >> role:adjustable", { x: 2000, y: 0 });
  expect(value(app, "volume")).toBe("100");
  await app.waitFor("text:松手后保存：100");
});

test("没给 value 时自己保存，按步长移动", async () => {
  const app = await gallery("slider");
  await tabTo(app, "id:step >> role:adjustable");
  await app.keyboard.press("right");
  expect(value(app, "step")).toBe("75");
});

test("停在两端时，滑块边缘和轨道对齐", async () => {
  const app = await gallery("slider");
  const track = app.layout("id:start");
  expect(track?.height).toBe(12);
  // 布局里的 x 是滑块的中心（居中靠位移，不算在布局里），离两端各半个滑块。
  const center = (id: string) => (app.layout(`id:${id} >> role:adjustable`)?.x ?? 0) - (track?.x ?? 0);
  expect(center("start")).toBe(6);
  expect(center("end")).toBe((track?.width ?? 0) - 6);
});

test("范围的两个滑块各有名字", async () => {
  const app = await gallery("slider");
  const thumbs = app.accessibility("id:price")?.children ?? [];
  expect(thumbs.map((thumb) => [thumb.name, thumb.value])).toEqual([
    ["最低价", "200"],
    ["最高价", "800"],
  ]);
  expect(app.accessibility("id:volume")?.children[0].name).toBe("音量");
});

test("禁用后不响应，焦点有光环", async () => {
  const app = await gallery("slider");
  expect(app.accessibility("id:disabled >> role:adjustable")?.disabled).toBe(true);
  await tabTo(app, "id:start >> role:adjustable");
  expect(focused(app, "id:start >> role:adjustable")).toBe(true);
});
