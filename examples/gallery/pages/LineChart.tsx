import { cleanup, effect, signal, Text, View } from "nsh";
import { AreaChart, Button, type ChartConfig, type ChartZone, LineChart, ToggleGroup, ToggleGroupItem } from "tyray-nsh-ui";
import { dice } from "./ScatterChart";
import { type GalleryPage, Scene, Section } from "./section";

const pad = (value: number) => String(value).padStart(2, "0");
/** 半年的空气质量，编出来的。冬天差，夏天好，三月有一次沙尘。 */
const air = (() => {
  const { next, bell } = dice(77);
  let drift = 0;
  return Array.from({ length: 181 }, (_, i) => {
    const day = new Date(2026, 0, 1 + i);
    drift = drift * 0.8 + bell() * 22;
    const dust = 190 * Math.exp(-(((i - 78) / 3) ** 2));
    return { date: `2026-${pad(day.getMonth() + 1)}-${pad(day.getDate())}`, aqi: Math.max(18, Math.round(118 - i * 0.42 + drift + dust + next() * 16)) };
  });
})();
const levels: ChartZone[] = [
  { to: 50, color: "chart-2", label: "优" },
  { to: 100, color: "chart-4", label: "良" },
  { to: 200, color: "chart-1", label: "污染" },
  { color: "chart-3", label: "重度污染" },
];

function Showcase() {
  const months = signal("6");
  const shown = () => air.slice(-Math.round((air.length * Number(months())) / 6));
  const good = () => shown().filter((day) => day.aqi <= 100).length;
  return (
    <Scene class="max-w-3xl gap-5 p-5">
      <View class="flex-row flex-wrap items-center gap-3">
        <View class="flex-1 basis-56 gap-1">
          <Text class="text-base font-semibold text-card-foreground">空气质量</Text>
          <Text class="text-sm text-muted-foreground">{`${shown().length} 天里有 ${good()} 天是优或良`}</Text>
        </View>
        <ToggleGroup variant="outline" size="sm" spacing={0} accessibilityLabel="看几个月" value={[months()]} onChange={({ value }) => value[0] && months.set(value[0])}>
          {["1", "3", "6"].map((value) => (
            <ToggleGroupItem value={value}>{`${value} 个月`}</ToggleGroupItem>
          ))}
        </ToggleGroup>
      </View>
      <LineChart
        accessibilityLabel="最近的空气质量指数，三月中旬有一次沙尘，之后越来越好"
        data={shown()}
        xKey="date"
        timeAxis
        config={{ aqi: { label: "指数" } }}
        zones={levels}
        extremes
        appearKey={months()}
        class="aspect-auto h-80"
      />
    </Scene>
  );
}

const week = ["周一", "周二", "周三", "周四", "周五", "周六", "周日"].map((day, i) => ({ day, high: [10, 11, 13, 11, 12, 12, 9][i], low: [1, -2, 2, 5, 3, 2, 0][i] }));
const power = Array.from({ length: 24 }, (_, hour) => ({
  hour: `${hour}:00`,
  use: [300, 280, 250, 240, 250, 270, 300, 550, 500, 400, 390, 380, 390, 400, 500, 600, 750, 800, 700, 600, 480, 420, 380, 340][hour],
}));
const forecast = Array.from({ length: 12 }, (_, i) => {
  const base = 120 + i * 14 + 18 * Math.sin(i);
  const later = i - 7;
  return {
    month: `${i + 1} 月`,
    actual: i <= 7 ? Math.round(base) : undefined,
    guess: i >= 7 ? Math.round(base) : undefined,
    low: i >= 7 ? Math.round(base - later * 9) : undefined,
    high: i >= 7 ? Math.round(base + later * 11) : undefined,
  };
});
/** 隔几天才记一次的体重。 */
const weight = [
  ["2026-03-01", 74.2],
  ["2026-03-02", 74.0],
  ["2026-03-05", 73.6],
  ["2026-03-06", 73.7],
  ["2026-03-17", 72.4],
  ["2026-03-19", 72.5],
  ["2026-04-04", 71.3],
  ["2026-04-06", 71.0],
].map(([date, kilos]) => ({ date: String(date), kilos: Number(kilos) }));
const growth = Array.from({ length: 10 }, (_, i) => ({ year: `${2017 + i}`, ours: Math.round(3 * 3.3 ** i), theirs: Math.round(900 * 1.65 ** i) }));
const energy = Array.from({ length: 16 }, (_, i) => ({ year: `${2010 + i}`, coal: 70 - i * 1.9, gas: 20 + i * 0.3, wind: 4 + i * 1.1, sun: 1 + i ** 1.5 * 0.35 }));
const sources: ChartConfig = { coal: { label: "煤", color: "chart-3" }, gas: { label: "天然气", color: "chart-1" }, wind: { label: "风", color: "chart-2" }, sun: { label: "太阳能", color: "chart-4" } };

/** 一直有新数据进来，保留最近 40 个点。 */
function Live() {
  const { bell } = dice(5);
  let last = 52;
  const step = () => (last = Math.min(95, Math.max(5, last + bell() * 9)));
  let count = 40;
  const points = signal(Array.from({ length: 40 }, (_, i) => ({ at: i, load: step() })));
  const on = signal(false);
  effect(() => {
    if (!on()) return;
    const timer = setInterval(() => points.update((list) => [...list.slice(1), { at: count++, load: step() }]), 500);
    cleanup(() => clearInterval(timer));
  });
  return (
    <>
      <AreaChart
        testID="area-live"
        accessibilityLabel="处理器用量，每半秒更新一次"
        data={points()}
        xKey="at"
        formatX={(row) => {
          const ago = (points()[points().length - 1].at - row.at) / 2;
          return ago ? `${ago} 秒前` : "现在";
        }}
        config={{ load: { label: "用量", color: "chart-2" } }}
        references={[{ value: 100, label: "满" }]}
        formatValue={(value) => `${Math.round(value)}%`}
        ticks={5}
        gradient
        class="aspect-auto h-56"
      />
      <Button testID="live" variant="outline" size="sm" class="self-start" onPress={() => on.update((now) => !now)}>
        {on() ? "停下" : "开始更新"}
      </Button>
    </>
  );
}

function Content() {
  return (
    <View class="gap-8">
      <Section title="最高和最低，线尾写名字">
        <LineChart
          testID="line-ends"
          accessibilityLabel="一周的最高和最低气温，周三最热"
          data={week}
          xKey="day"
          config={{ high: { label: "最高气温" }, low: { label: "最低气温", color: "chart-2" } }}
          formatValue={(value) => `${value}°`}
          curve="linear"
          dots
          extremes
          endLabels
          class="aspect-auto h-64"
        />
      </Section>
      <Section title="高亮几段">
        <LineChart
          testID="line-highlight"
          accessibilityLabel="一天的用电量，早晚各有一个高峰"
          data={power}
          xKey="hour"
          config={{ use: { label: "用电", color: "chart-3" } }}
          highlights={[
            { from: "7:00", to: "10:00", label: "早高峰", color: "chart-1" },
            { from: "16:00", to: "20:00", label: "晚高峰", color: "chart-1" },
          ]}
          formatValue={(value) => `${value} 度`}
          class="aspect-auto h-64"
        />
      </Section>
      <Section title="预测和可能的范围">
        <LineChart
          testID="line-range"
          accessibilityLabel="前八个月的销量和后四个月的预测，越往后越不确定"
          data={forecast}
          xKey="month"
          config={{ actual: { label: "实际" }, guess: { label: "预测", dashed: true, color: "chart-1" } }}
          range={{ low: "low", high: "high", label: "可能的范围" }}
          class="aspect-auto h-64"
        />
        <Text class="text-sm text-muted-foreground">没有数值的那几行不画，两条线在 8 月接上。</Text>
      </Section>
      <Section title="时间轴">
        <LineChart
          testID="line-time"
          accessibilityLabel="一个多月的体重，从 74.2 降到 71 公斤"
          data={weight}
          xKey="date"
          timeAxis
          fit
          dots
          curve="linear"
          config={{ kilos: { label: "体重", color: "chart-2" } }}
          formatValue={(value) => `${value.toFixed(1)} kg`}
          class="aspect-auto h-64"
        />
        <Text class="text-sm text-muted-foreground">隔几天才记一次，点和点的距离按实际隔了多久画。纵轴不从 0 开始，看得清变化。</Text>
      </Section>
      <Section title="对数轴">
        <LineChart
          testID="line-log"
          accessibilityLabel="两个产品的用户数，新产品从 3 人涨到超过老产品"
          data={growth}
          xKey="year"
          log
          endLabels
          config={{ ours: { label: "新产品" }, theirs: { label: "老产品", color: "muted" } }}
          class="aspect-auto h-64"
        />
      </Section>
      <Section title="渐变面积，不停更新">
        <Live />
      </Section>
      <Section title="百分比面积">
        <AreaChart
          testID="area-percent"
          accessibilityLabel="十六年的发电构成，煤越来越少，太阳能越来越多"
          data={energy}
          xKey="year"
          config={sources}
          percent
          class="aspect-auto h-64"
        />
      </Section>
    </View>
  );
}

export const lineChartPage: GalleryPage = {
  id: "line-chart",
  title: "折线图 LineChart",
  description: "分段上色、高亮、预测、时间轴、对数轴和渐变面积。基本写法在 Chart 那一页。",
  Showcase,
  Content,
};
