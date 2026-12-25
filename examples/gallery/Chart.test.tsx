import { expect, test } from "nsh/test";
import { focused, gallery, tabTo } from "./testing";

test("坐标轴写出整数刻度和每个类别，图例写出每个系列的名字", async () => {
  const app = await gallery("chart");
  const texts = app.texts("id:bar >> text:/./");
  for (const text of ["0", "1,000", "2,000", "3,000", "4,000", "1 月", "6 月", "电脑", "手机"]) expect(texts).toContain(text);
  expect(app.spanStyle("id:bar >> text:1 月").fontSize).toBe(12);
});

test("只有一个系列时不显示图例", async () => {
  const app = await gallery("chart");
  expect(app.shows("id:bar-negative >> text:利润")).toBe(false);
});

test("刻度包含负数，数值用应用的写法", async () => {
  const app = await gallery("chart");
  expect(app.texts("id:bar-negative >> text:/万$/").sort()).toEqual(["-50 万", "0 万", "100 万", "50 万"]);
});

test("叠加时在柱子上方写合计", async () => {
  const app = await gallery("chart");
  expect(app.shows("id:bar-stacked >> text:5,050")).toBe(true);
  expect(app.shows("id:bar >> text:3,050")).toBe(false);
});

test("横轴文字太多时按 ticks 省略", async () => {
  const app = await gallery("chart");
  expect(app.texts("id:line >> text:/日$/").length).toBeLessThan(9);
});

test("悬停时提示写出名字和数值，读屏也能听到，移开后消失", async () => {
  const app = await gallery("chart");
  const chart = "id:bar >> role:image";
  expect(app.accessibility(chart)?.label).toBe("上半年各月访问量，电脑 2 月最高");
  await app.hover(chart);
  expect(app.count("id:bar >> text:电脑")).toBe(2); // 图例和提示
  expect(app.accessibility(chart)?.value).toMatch(/^[34] 月，电脑 [\d,]+，手机 [\d,]+$/);
  await app.hover("id:appearance");
  expect(app.accessibility(chart)?.value).toBeUndefined();
});

test("键盘能逐个查看，有焦点光环", async () => {
  const app = await gallery("chart");
  const chart = "id:bar >> role:image";
  await tabTo(app, chart);
  expect(focused(app, chart)).toBe(true);
  await app.keyboard.press("right");
  expect(app.accessibility(chart)?.value).toBe("1 月，电脑 1,860，手机 800");
  await app.keyboard.press("right");
  expect(app.accessibility(chart)?.value).toBe("2 月，电脑 3,050，手机 2,000");
  await app.keyboard.press("escape");
  expect(app.accessibility(chart)?.value).toBeUndefined();
});

test("饼图：图例写出每一块，数值写在外面，环形中间放内容", async () => {
  const app = await gallery("chart");
  for (const name of ["Chrome", "Safari", "Edge", "Firefox", "其他"]) {
    expect(app.shows(`id:pie >> text:${name}`)).toBe(true);
    expect(app.shows(`id:donut >> text:${name}`)).toBe(true);
  }
  expect(app.shows("id:pie >> text:275")).toBe(true);
  expect(app.shows("id:donut >> text:275")).toBe(false);
  expect(app.shows("id:donut >> text:925")).toBe(true);
});

test("横过来时类别在左边，换算成百分比时提示里两样都有", async () => {
  const app = await gallery("chart");
  const [label, bar] = [app.layout("id:bar-horizontal >> text:Chrome")!, app.layout("id:bar-horizontal >> role:image")!];
  expect(label.x + label.width).toBeLessThanOrEqual(bar.x + 1);
  expect(app.shows("id:bar-horizontal >> text:275")).toBe(true);
  expect(app.texts("id:bar-percent >> text:/%$/").sort()).toEqual(["0%", "100%", "25%", "50%", "75%"]);
  const chart = "id:bar-percent >> role:image";
  await tabTo(app, chart);
  await app.keyboard.press("home");
  expect(app.accessibility(chart)?.value).toBe("1 月，电脑 1,860（69.9%），手机 800（30.1%）");
});

test("标记线写出名字", async () => {
  const app = await gallery("chart");
  expect(app.shows("id:line-reference >> text:高温 28°")).toBe(true);
});
