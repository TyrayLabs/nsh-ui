import { Text, View } from "nsh";
import {
  AreaChart,
  Badge,
  BarChart,
  type ChartConfig,
  ChartTooltipContent,
  LineChart,
  PieChart,
  Separator,
} from "tyray-nsh-ui";
import { type GalleryPage, Row, Scene, Section } from "./section";

/** 数据看板：关键数字加一张图。 */
function DashboardScene() {
  const stats: [string, string, string][] = [
    ["总访问量", "20,840", "比去年同期多 12%"],
    ["电脑", "12,240", "占 59%"],
    ["手机", "8,600", "占 41%"],
  ];
  return (
    <Scene class="@container/board max-w-2xl">
      <View class="flex-row">
        {stats.map(([name, value, note], i) => (
          <>
            {i > 0 ? <Separator orientation="vertical" /> : null}
            <View class="flex-1 gap-1 px-4 py-4 @md/board:px-5">
              <Text class="text-sm text-muted-foreground">{name}</Text>
              <Text class="text-xl font-semibold tracking-tight text-card-foreground tabular-nums @md/board:text-2xl">{value}</Text>
              <Text class="text-xs text-muted-foreground">{note}</Text>
            </View>
          </>
        ))}
      </View>
      <View class="gap-4 border-t border-border p-5">
        <View class="flex-row items-center gap-2">
          <Text class="flex-1 text-sm font-medium text-card-foreground">上半年走势</Text>
          <Badge variant="secondary">2 月最高</Badge>
        </View>
        <AreaChart
          accessibilityLabel="看板里的上半年访问量，2 月最高"
          data={visits}
          xKey="month"
          config={devices}
          class="aspect-auto h-56"
        />
      </View>
    </Scene>
  );
}

const visits = [
  { month: "1 月", desktop: 1860, mobile: 800 },
  { month: "2 月", desktop: 3050, mobile: 2000 },
  { month: "3 月", desktop: 2370, mobile: 1200 },
  { month: "4 月", desktop: 730, mobile: 1900 },
  { month: "5 月", desktop: 2090, mobile: 1300 },
  { month: "6 月", desktop: 2140, mobile: 1400 },
];
const devices: ChartConfig = { desktop: { label: "电脑" }, mobile: { label: "手机" } };
const profit = [
  { quarter: "一季度", value: 42 },
  { quarter: "二季度", value: -18 },
  { quarter: "三季度", value: 27 },
  { quarter: "四季度", value: 65 },
];
const temperature = Array.from({ length: 30 }, (_, i) => ({
  day: `${i + 1} 日`,
  high: Math.round(24 + 6 * Math.sin(i / 4)),
  low: Math.round(14 + 5 * Math.sin(i / 4 - 0.6)),
}));
const browsers = [
  { browser: "chrome", visitors: 275 },
  { browser: "safari", visitors: 200 },
  { browser: "edge", visitors: 187 },
  { browser: "firefox", visitors: 173 },
  { browser: "other", visitors: 90 },
];
const browserNames: ChartConfig = {
  chrome: { label: "Chrome" },
  safari: { label: "Safari" },
  edge: { label: "Edge" },
  firefox: { label: "Firefox" },
  other: { label: "其他", color: "muted" },
};

function Charts() {
  return (
    <View class="gap-8">
      <Section title="柱状图">
        <BarChart
          testID="bar"
          accessibilityLabel="上半年各月访问量，电脑 2 月最高"
          data={visits}
          xKey="month"
          config={devices}
          class="aspect-auto h-64"
        />
      </Section>
      <Section title="叠加，写出合计">
        <BarChart
          testID="bar-stacked"
          accessibilityLabel="上半年各月总访问量，2 月最高"
          data={visits}
          xKey="month"
          config={devices}
          stacked
          showValues
          class="aspect-auto h-64"
        />
      </Section>
      <Section title="横过来">
        <BarChart
          testID="bar-horizontal"
          accessibilityLabel="各种浏览器的访客，Chrome 最多"
          data={browsers}
          xKey="browser"
          formatX={(row) => browserNames[row.browser].label}
          config={{ visitors: { label: "访客" } }}
          horizontal
          showValues
          class="aspect-auto h-56"
        />
      </Section>
      <Section title="换算成百分比">
        <BarChart
          testID="bar-percent"
          accessibilityLabel="上半年各月电脑和手机的占比，4 月手机超过电脑"
          data={visits}
          xKey="month"
          config={devices}
          percent
          class="aspect-auto h-56"
        />
      </Section>
      <Section title="有负数">
        <BarChart
          testID="bar-negative"
          accessibilityLabel="各季度利润，二季度亏损"
          data={profit}
          xKey="quarter"
          config={{ value: { label: "利润" } }}
          formatValue={(value) => `${value} 万`}
          class="aspect-auto h-56"
        />
      </Section>
      <Section title="折线图">
        <LineChart
          testID="line"
          accessibilityLabel="六月每日气温，上旬最热"
          data={temperature}
          xKey="day"
          config={{ high: { label: "最高气温" }, low: { label: "最低气温" } }}
          formatValue={(value) => `${value}°`}
          ticks={6}
          indicator="line"
          class="aspect-auto h-64"
        />
      </Section>
      <Section title="标记线">
        <LineChart
          testID="line-reference"
          accessibilityLabel="六月最高气温，有 7 天超过 28 度"
          data={temperature}
          xKey="day"
          config={{ high: { label: "最高气温" } }}
          formatValue={(value) => `${value}°`}
          references={[{ value: 28, label: "高温 28°" }]}
          ticks={6}
          class="aspect-auto h-56"
        />
      </Section>
      <Section title="圆点和直线，不显示纵轴">
        <LineChart
          testID="line-dots"
          accessibilityLabel="上半年电脑访问量"
          data={visits}
          xKey="month"
          config={{ desktop: { label: "电脑", color: "chart-2" } }}
          curve="linear"
          dots
          yAxis={false}
          class="aspect-auto h-48"
        />
      </Section>
      <Section title="面积图">
        <AreaChart
          testID="area"
          accessibilityLabel="上半年各月总访问量，2 月最高"
          data={visits}
          xKey="month"
          config={devices}
          stacked
          indicator="dashed"
          class="aspect-auto h-64"
        />
      </Section>
      <Section title="饼图和环形图">
        <Row>
          <PieChart
            testID="pie"
            accessibilityLabel="浏览器占比，Chrome 最多"
            data={browsers}
            nameKey="browser"
            valueKey="visitors"
            config={browserNames}
            showValues
            class="aspect-square w-72"
          />
          <PieChart
            testID="donut"
            accessibilityLabel="浏览器占比，共 925 位访客"
            data={browsers}
            nameKey="browser"
            valueKey="visitors"
            config={browserNames}
            donut
            class="aspect-square w-72"
          >
            <Text class="text-2xl font-bold text-foreground tabular-nums">925</Text>
            <Text class="text-xs text-muted-foreground">访客</Text>
          </PieChart>
        </Row>
      </Section>
      <Section title="提示">
        <Row>
          {(["dot", "line", "dashed"] as const).map((indicator) => (
            <ChartTooltipContent
              label="2 月"
              indicator={indicator}
              items={[
                { label: "电脑", color: "chart-1", value: "3,050" },
                { label: "手机", color: "chart-2", value: "2,000" },
              ]}
            />
          ))}
        </Row>
      </Section>
    </View>
  );
}

export const chartPage: GalleryPage = {
  id: "chart",
  title: "图表 Chart",
  description: "柱状图、条形图、折线图、面积图、饼图和环形图。",
  Showcase: DashboardScene,
  Content: Charts,
};
