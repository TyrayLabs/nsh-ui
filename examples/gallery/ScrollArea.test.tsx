import { expect, test } from "nsh/test";
import { gallery, reveal } from "./testing";

type App = Awaited<ReturnType<typeof gallery>>;
const at = (app: App, selector: string) => app.layout(selector)!;

test("纵向、横向滚动", async () => {
  const app = await gallery("scroll-area");
  await reveal(app, "id:vertical");
  const down = at(app, "id:vertical >> text:v1.40.0").y;
  await app.wheel("id:vertical", { y: 100 });
  expect(at(app, "id:vertical >> text:v1.40.0").y).toBe(down - 100);
  await reveal(app, "id:horizontal");
  const across = at(app, "id:horizontal >> text:城市夜景").x;
  await app.wheel("id:horizontal", { x: 100 });
  expect(at(app, "id:horizontal >> text:城市夜景").x).toBe(across - 100);
});

test("两个方向都能滚，外框不动", async () => {
  const app = await gallery("scroll-area");
  await reveal(app, "id:both");
  const seat = "id:both >> text:5 排 3 座";
  const before = at(app, seat);
  const frame = at(app, "id:both");
  await app.wheel("id:both", { y: 60 });
  await app.wheel("id:both", { x: 80 });
  expect(at(app, seat)).toMatchObject({ x: before.x - 80, y: before.y - 60 });
  expect(at(app, "id:both")).toMatchObject({ x: frame.x, y: frame.y });
});

test("滚动条宽 10，贴在右边", async () => {
  const app = await gallery("scroll-area");
  const area = at(app, "id:vertical");
  const nodes = (list: ReturnType<App["layoutTree"]>): ReturnType<App["layoutTree"]> =>
    list.flatMap((node) => [node, ...nodes(node.children)]);
  const inside = nodes(nodes(app.layoutTree()).filter((node) => node.testID === "vertical"));
  const bar = inside.find((node) => node.frame.width === 10);
  expect(bar!.frame.x + 10).toBe(area.x + area.width - 1);
});
