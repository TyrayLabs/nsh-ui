// 图表组（除了 Chart，它在 Chart.test.tsx）的测试。
import { type App, expect, open, test } from "nsh/test";
import { gallery, reveal, tabTo } from "./testing";

const chart = (id: string) => `id:${id} >> role:image`;
/** 读屏软件现在念的那一条。 */
const spoken = (app: App, id: string) => app.accessibility(chart(id))?.value;

/** 每种图用键盘走到第一条时念什么。 */
const first: [page: string, id: string, value: string][] = [
  ["combo-chart", "combo", "1 月，线上 182 万，门店 146 万，线上目标 170 万"],
  ["stream-chart", "stream", "1 月，露营 13 万次，城市漫步 49 万次，滑雪 82 万次，海岛 19 万次"],
  ["waterfall-chart", "waterfall", "年初，增加 +120 人，累计 120 人"],
  ["gantt-chart", "gantt", "需求讨论，开始 3/2，结束 3/6"],
  ["radar-chart", "radar", "拍照，旗舰版 92，长续航版 74，轻薄版 80"],
  ["radial-bar-chart", "radial", "上海 896 公里"],
  ["rose-chart", "rose", "房租 ¥3,200，占比 42%"],
  ["funnel-chart", "funnel", "投简历 420 人，占第一步 100%"],
  ["treemap-chart", "treemap", "照片 86 GB，占比 38.9%"],
  ["sunburst-chart", "sunburst", "果香 30，占比 37.5%"],
  ["tree-chart", "tree", "公司，下级 3 个"],
  ["sankey-chart", "sankey", "搜索，流出 630"],
  ["chord-chart", "chord", "上海 328 班"],
  ["graph-chart", "graph", "网关，有关系的 6 个"],
];
for (const [page, id, value] of first)
  test(`${page}：键盘走到第一条，读屏念出名字和数值，Esc 退出`, async () => {
    const app = await gallery(page);
    expect(app.accessibility(chart(id))?.label).toBeTruthy();
    await reveal(app, `id:${id}`);
    await tabTo(app, chart(id));
    await app.keyboard.press("right");
    expect(spoken(app, id)).toBe(value);
    await app.keyboard.press("escape");
    expect(spoken(app, id)).toBeUndefined();
  });

test("自己画的图：指着时出提示，移开后消失；键盘走过之后再指别处，以指着的为准", async () => {
  const app = await gallery("funnel-chart");
  const funnel = "label:购物的五个步骤，12800 人看到，1730 人付款";
  const value = () => app.accessibility(funnel)?.value;
  // 正中间是第三步。
  await app.hover(funnel);
  expect(value()).toBe("加入购物车 3,160，占第一步 24.7%，比上一步留下 42.6%");
  expect(app.shows("text:比上一步留下")).toBe(true);
  await app.hover("id:appearance");
  expect(value()).toBeUndefined();
  await tabTo(app, funnel);
  await app.keyboard.press("end");
  expect(value()).toMatch(/^付款 /);
  await app.hover(funnel);
  expect(value()).toMatch(/^加入购物车 /);
});

test("和弦图先走完每一方，再走每条带子，带子念出两个方向", async () => {
  const app = await gallery("chord-chart");
  await reveal(app, "id:chord");
  await tabTo(app, chart("chord"));
  await app.keyboard.press("end");
  expect(spoken(app, "chord")).toBe("南京 → 宁波 9 班，宁波 → 南京 10 班");
});

test("散点图写出两条轴的名字，提示里有分组", async () => {
  const app = await gallery("scatter-chart");
  for (const text of ["身高（厘米）", "体重（公斤）", "男", "女"]) expect(app.shows(`id:scatter >> text:${text}`)).toBe(true);
  await reveal(app, "id:bubble");
  await tabTo(app, chart("bubble"));
  await app.keyboard.press("home");
  expect(spoken(app, "bubble")).toBe("挪威，人均收入 $87k，寿命 83，人口 5.4 百万");
});

test("瀑布图：减少的带负号，合计按累计算", async () => {
  const app = await gallery("waterfall-chart");
  const texts = app.texts("id:waterfall >> text:/人$/");
  for (const text of ["+46 人", "-21 人", "147 人"]) expect(texts).toContain(text);
  expect(app.texts("id:waterfall-plain >> text:/^[+-]/")).toEqual([]);
  expect(app.shows("id:waterfall-plain >> text:合计")).toBe(false);
});

test("箱线图自己算四分位数，离谱的单独列出来", async () => {
  const app = await gallery("box-plot-chart");
  await reveal(app, "id:box");
  await tabTo(app, chart("box"));
  await app.keyboard.press("right");
  await app.keyboard.press("right");
  expect(spoken(app, "box")).toMatch(/^数学，上限 [\d.]+，上四分位 [\d.]+，中位数 [\d.]+，下四分位 [\d.]+，下限 [\d.]+，离群 .*12/);
});

test("K 线图念出涨跌，均线够天数才有", async () => {
  const app = await gallery("candlestick-chart");
  await reveal(app, "id:candles-green");
  await tabTo(app, chart("candles-green"));
  await app.keyboard.press("home");
  expect(spoken(app, "candles-green")).toMatch(/^6\/2，开盘 \$.*，(上涨|下跌) [\d.]+%$/);
  await app.keyboard.press("end");
  expect(spoken(app, "candles-green")).toMatch(/MA5 .*MA10 .*MA20 /);
});

test("热力图写出两个方向的名字和数值，对照条写出两头", async () => {
  const app = await gallery("heatmap-chart");
  for (const text of ["周一", "周五", "0 点", "22 点"]) expect(app.shows(`id:heatmap >> text:${text}`)).toBe(true);
  expect(app.shows("id:heatmap >> text:周六")).toBe(false);
  expect(app.shows("id:heatmap-relation >> text:-1.00")).toBe(true);
  await reveal(app, "id:heatmap-relation");
  await tabTo(app, chart("heatmap-relation"));
  await app.keyboard.press("right");
  await app.keyboard.press("down");
  expect(spoken(app, "heatmap-relation")).toBe("数学 · 语文，相关程度 0.32");
});

test("日历图补齐没有数据的日子，日期不差一天", async () => {
  const app = await gallery("calendar-chart");
  for (const text of ["3 月", "4 月", "5 月", "一", "日"]) expect(app.shows(`id:calendar >> text:${text}`)).toBe(true);
  await tabTo(app, chart("calendar"));
  await app.keyboard.press("right");
  expect(spoken(app, "calendar")).toMatch(/^3 月 2 日 周一，步数 [\d,]+ 步$/);
});

test("仪表盘把数值和量程告诉读屏软件，拖动后跟着变", async () => {
  const app = await gallery("gauge-chart");
  expect(app.accessibility("id:gauge")).toMatchObject({ label: "本月目标完成度", value: "72%" });
  expect(app.accessibility("id:gauge-half")?.value).toBe("186 GB");
  expect(app.shows("id:gauge-full >> text:40")).toBe(true);
  await tabTo(app, "label:时速滑块");
  await app.keyboard.press("home");
  expect(app.accessibility("label:时速")?.value).toBe("0");
  expect(app.shows("text:100%")).toBe(true);
});

test("漏斗图写出比上一步留下多少", async () => {
  const app = await gallery("funnel-chart");
  expect(app.texts("id:funnel >> text:/%$/")).toEqual(["100%", "38.1%", "40%", "18.8%"]);
});

test("象形图的数量都写出来，读屏一次念完", async () => {
  const app = await gallery("pictorial-chart");
  expect(app.shows("id:pictorial >> text:4.6")).toBe(true);
  expect(app.accessibility("id:pictorial")?.label).toBe("三家店的评分。巷口面馆 4.6，南门小吃 3.8，河边咖啡 4.2");
});

test("甘特图按日期隔一周一格，数字的不当日期", async () => {
  const app = await gallery("gantt-chart");
  for (const text of ["3/2", "3/9", "3/30"]) expect(app.shows(`id:gantt >> text:${text}`)).toBe(true);
  expect(app.shows("id:gantt-trace >> text:500 ms")).toBe(true);
});

test("矩形树图按涨跌上色时念出变化", async () => {
  const app = await gallery("treemap-chart");
  const market = "label:十二家公司的市值和涨跌，日出光伏涨得最多";
  await tabTo(app, market);
  await app.keyboard.press("right");
  expect(app.accessibility(market)?.value).toMatch(/变化 [+-][\d.]+%$/);
});

test("平行坐标每条轴用自己的单位", async () => {
  const app = await gallery("parallel-chart");
  await reveal(app, "id:parallel");
  await tabTo(app, chart("parallel"));
  await app.keyboard.press("right");
  expect(spoken(app, "parallel")).toMatch(/^小型车 1，价格 [\d.]+ 万，续航 \d+ km，重量 \d+ kg$/);
});

test("数据和系列变了，图跟着变", async () => {
  const app = await gallery("radar-chart");
  const radar = "label:几款手机六个方面的得分";
  await tabTo(app, radar);
  await app.keyboard.press("right");
  expect(app.accessibility(radar)?.value).toBe("拍照，旗舰版 92，长续航版 74");
  await app.press("role:button >> text:轻薄版");
  await tabTo(app, radar);
  await app.keyboard.press("home");
  expect(app.accessibility(radar)?.value).toBe("拍照，旗舰版 92，长续航版 74，轻薄版 80");
});

test("手机上手指按着就出提示，抬起后消失", async () => {
  const app = await open("fixtures/Gallery.tsx", { width: 390, height: 844, platform: "ios", colorScheme: "light" });
  await app.press("id:menu");
  await app.press("id:page-funnel-chart");
  const funnel = "label:购物的五个步骤，12800 人看到，1730 人付款";
  await app.waitFor(funnel);
  await app.touch([{ id: 1, actions: [{ type: "down", target: funnel }] }]);
  expect(app.accessibility(funnel)?.value).toMatch(/^加入购物车 /);
  await app.touch([{ id: 1, actions: [{ type: "up" }] }]);
  expect(app.accessibility(funnel)?.value).toBeUndefined();
});

test("柱状图：点一根下钻，返回后还是原来的；键盘走到后按回车也行", async () => {
  const app = await gallery("bar-chart");
  const bars = "id:drill >> role:image";
  // 正中间是 2024 年。
  await app.hover(bars);
  await app.press(bars);
  await app.waitFor("text:2024 年各季度");
  expect(app.shows("id:drill >> text:四季度")).toBe(true);
  await app.press("role:button >> text:返回");
  expect(app.shows("id:drill >> text:2022")).toBe(true);
  await tabTo(app, bars);
  await app.keyboard.press("end");
  await app.keyboard.press("enter");
  await app.waitFor("text:2026 年各季度");
  // 鼠标停在图上、焦点在按钮上时，回车归按钮。
  await app.press("role:button >> text:返回");
  await tabTo(app, "id:appearance");
  await app.hover(bars);
  await app.keyboard.press("enter");
  expect(app.accessibility("id:appearance")?.name).toBe("切换到浅色");
  expect(app.shows("text:历年收入")).toBe(true);
});

test("柱状图：没有悬停的手机上，点一下也能选中", async () => {
  const app = await open("fixtures/Gallery.tsx", { width: 390, height: 844, platform: "ios", colorScheme: "light" });
  await app.press("id:menu");
  await app.press("id:page-bar-chart");
  await app.waitFor("id:drill >> role:image");
  await app.press("id:drill >> role:image");
  await app.waitFor("text:2024 年各季度");
});

test("柱状图：有正有负时从 0 往两边叠，纵轴两头都够", async () => {
  const app = await gallery("bar-chart");
  for (const tick of ["-200", "0", "400"]) expect(app.shows(`id:bar-signed >> text:${tick}`)).toBe(true);
  // 两边都写成正数。
  expect(app.texts("id:bar-pyramid >> text:/万$/").sort()).toEqual(["0 万", "100 万", "100 万", "200 万", "200 万"]);
  // 分摞时纵轴按最高的一摞算，不是全部加起来。
  expect(app.shows("id:bar-piles >> text:800")).toBe(true);
  expect(app.shows("id:bar-piles >> text:1,500")).toBe(false);
});

test("柱状图：缩放时只画选中的一段，拖滑块能看别的", async () => {
  const app = await gallery("bar-chart");
  await reveal(app, "id:bar-zoom");
  expect(app.shows("id:bar-zoom >> text:09:00")).toBe(true);
  expect(app.shows("id:bar-zoom >> text:08:00")).toBe(false);
  await tabTo(app, chart("bar-zoom"));
  await app.keyboard.press("end");
  expect(spoken(app, "bar-zoom")).toMatch(/^10:00，/);
  await app.keyboard.press("tab");
  await app.keyboard.press("home");
  expect(app.shows("id:bar-zoom >> text:08:00")).toBe(true);
});

test("动态排序：换了数据，名次跟着变，读屏按名次念", async () => {
  const app = await gallery("bar-race-chart");
  const value = () => app.accessibility("id:race-votes")?.value;
  expect(value()).toBe("火锅 12 票，烧烤 11 票，日料 9 票，披萨 7 票");
  await app.press("id:vote-烧烤");
  expect(value()).toBe("烧烤 13 票，火锅 12 票，日料 9 票，披萨 7 票");
  await app.press("id:race-play");
  expect(app.shows("text:播放")).toBe(true);
});

test("折线图：最高最低写出来，线尾写名字时没有图例", async () => {
  const app = await gallery("line-chart");
  const texts = app.texts("id:line-ends >> text:/./");
  for (const text of ["最高 13°", "最低 9°"]) expect(texts).toContain(text);
  expect(texts.filter((text) => text === "最高气温").length).toBe(1);
});

test("折线图：没有数值的系列不进提示，上下限写成一段", async () => {
  const app = await gallery("line-chart");
  await reveal(app, "id:line-range");
  await tabTo(app, chart("line-range"));
  await app.keyboard.press("home");
  expect(spoken(app, "line-range")).toBe("1 月，实际 120");
  await app.keyboard.press("end");
  expect(spoken(app, "line-range")).toMatch(/^12 月，预测 \d+，可能的范围 \d+ – \d+$/);
});

test("折线图：时间轴按日期写刻度，对数轴写 10 的几次方", async () => {
  const app = await gallery("line-chart");
  for (const text of ["3/1", "3/8", "4/5"]) expect(app.shows(`id:line-time >> text:${text}`)).toBe(true);
  // 不从 0 开始。
  expect(app.shows("id:line-time >> text:0.0 kg")).toBe(false);
  for (const text of ["1", "1,000", "1,000,000"]) expect(app.shows(`id:line-log >> text:${text}`)).toBe(true);
  await reveal(app, "id:line-log");
  await tabTo(app, chart("line-log"));
  await app.keyboard.press("home");
  expect(spoken(app, "line-log")).toBe("2017，新产品 3，老产品 900");
});

test("折线图：换时间范围，分段的图例还在", async () => {
  const app = await gallery("line-chart");
  await app.press("role:button >> text:1 个月");
  expect(app.shows("text:/^30 天里有/")).toBe(true);
  for (const text of ["优", "良", "重度污染"]) expect(app.shows(`text:${text}`)).toBe(true);
});

test("面积图：新数据一直进来，停下就不动", async () => {
  const app = await gallery("line-chart");
  await reveal(app, "id:live");
  await tabTo(app, chart("area-live"));
  await app.keyboard.press("home");
  const before = spoken(app, "area-live");
  await app.press("id:live");
  await app.wait(1100);
  await app.press("id:live");
  expect(app.shows("text:开始更新")).toBe(true);
  await tabTo(app, chart("area-live"));
  await app.keyboard.press("home");
  expect(spoken(app, "area-live")).not.toBe(before);
});

test("名次变化图：按数量排名次，提示从第一名写起", async () => {
  const app = await gallery("bump-chart");
  await tabTo(app, chart("bump"));
  await app.keyboard.press("home");
  expect(spoken(app, "bump")).toBe("一季度，咖啡 第 1 名（410 箱），汽水 第 2 名（390 箱），茶 第 3 名（320 箱），果汁 第 4 名（280 箱）");
});
