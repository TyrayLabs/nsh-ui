import { signal, Text, View } from "nsh";
import { BarChart, Button, type ChartConfig, Icon } from "tyray-nsh-ui";
import { dice } from "./ScatterChart";
import { type GalleryPage, Scene, Section } from "./section";

const quarters = ["一季度", "二季度", "三季度", "四季度"];
/** 每年每季度的收入，点一年看这一年的四个季度。 */
const years = [
  { year: "2022", parts: [82, 96, 104, 131] },
  { year: "2023", parts: [98, 117, 126, 158] },
  { year: "2024", parts: [121, 134, 119, 172] },
  { year: "2025", parts: [139, 166, 181, 214] },
  { year: "2026", parts: [158, 192, 217, 246] },
].map((one) => ({ ...one, name: one.year, income: one.parts.reduce((a, b) => a + b, 0) }));

function Showcase() {
  const year = signal<string>();
  const shown = () => years.find((one) => one.year === year());
  const rows = () => shown()?.parts.map((income, i) => ({ name: quarters[i], income })) ?? years.map(({ name, income }) => ({ name, income }));
  return (
    <Scene class="max-w-2xl gap-5 p-5">
      <View class="min-h-11 flex-row items-center gap-3">
        <View class="flex-1 gap-1">
          <Text class="text-base font-semibold text-card-foreground">{shown() ? `${year()} 年各季度` : "历年收入"}</Text>
          <Text class="text-sm text-muted-foreground">{shown() ? `全年 ${shown()!.income} 万` : "点一根柱子，看这一年的四个季度"}</Text>
        </View>
        <If when={shown()}>
          <Button variant="outline" size="sm" iconStart={<Icon name="arrow-left" />} onPress={() => year.set(undefined)}>
            返回
          </Button>
        </If>
      </View>
      <BarChart
        testID="drill"
        accessibilityLabel={shown() ? `${year()} 年四个季度的收入` : "五年的收入，按回车看这一年的季度"}
        data={rows()}
        xKey="name"
        config={{ income: { label: "收入", color: shown() ? "chart-2" : "chart-1" } }}
        formatValue={(value) => `${value} 万`}
        gradient
        showValues
        appearKey={year() ?? "all"}
        onSelect={(row) => !shown() && year.set(row.name)}
        class="aspect-auto h-72"
      />
    </Scene>
  );
}

const week = ["周一", "周二", "周三", "周四", "周五", "周六", "周日"].map((day, i) => ({
  day,
  steps: [6200, 8100, 5400, 9300, 7600, 12800, 10400][i],
  web: [320, 332, 301, 334, 390, 330, 320][i],
  mail: [120, 132, 101, 134, 90, 230, 210][i],
  video: [150, 232, 201, 154, 190, 330, 410][i],
  baidu: [220, 182, 191, 234, 290, 330, 310][i],
  google: [120, 132, 101, 134, 90, 230, 210][i],
}));
const sources: ChartConfig = {
  web: { label: "直接访问", color: "chart-3" },
  mail: { label: "邮件", color: "chart-1", stack: "广告" },
  video: { label: "视频", color: "chart-4", stack: "广告" },
  baidu: { label: "百度", color: "chart-2", stack: "搜索" },
  google: { label: "谷歌", color: "muted", stack: "搜索" },
};
const money = ["1 月", "2 月", "3 月", "4 月", "5 月", "6 月"].map((month, i) => ({
  month,
  salary: [182, 182, 190, 190, 196, 204][i],
  extra: [20, 64, 12, 35, 58, 41][i],
  rent: -[62, 62, 62, 66, 66, 66][i],
  living: -[74, 118, 69, 83, 92, 71][i],
}));
const ages = [
  { age: "75 以上", man: -31, woman: 44 },
  { age: "60–74", man: -98, woman: 104 },
  { age: "45–59", man: -171, woman: 168 },
  { age: "30–44", man: -164, woman: 157 },
  { age: "15–29", man: -122, woman: 111 },
  { age: "0–14", man: -127, woman: 112 },
];
const load = (() => {
  const { next } = dice(63);
  return Array.from({ length: 240 }, (_, i) => ({
    minute: `${String(8 + Math.floor(i / 60)).padStart(2, "0")}:${String(i % 60).padStart(2, "0")}`,
    hits: Math.round(180 + 140 * Math.sin(i / 34) + 60 * Math.sin(i / 7) + next() * 90),
  }));
})();

function Content() {
  const picked = signal("还没有点");
  return (
    <View class="gap-8">
      <Section title="带背景，单独换色">
        <BarChart
          testID="bar-track"
          accessibilityLabel="一周的步数，周六最多"
          data={week}
          xKey="day"
          config={{ steps: { label: "步数", color: "muted" } }}
          track
          barColor={(row) => (row.steps >= 10000 ? "chart-1" : undefined)}
          class="aspect-auto h-56"
        />
        <Text class="text-sm text-muted-foreground">过一万步的两天换了颜色，其余是灰的，一眼看到重点。</Text>
      </Section>
      <Section title="渐变，横着带背景">
        <BarChart
          testID="bar-gradient"
          accessibilityLabel="一周的直接访问，周五最多"
          data={week.slice(0, 5)}
          xKey="day"
          config={{ web: { label: "访问", color: "chart-2" } }}
          horizontal
          gradient
          track
          showValues
          class="aspect-auto h-56"
        />
      </Section>
      <Section title="一组里分几摞">
        <BarChart
          testID="bar-piles"
          accessibilityLabel="一周的访问来源，广告的两种叠在一起，搜索的两种叠在一起"
          data={week}
          xKey="day"
          config={sources}
          class="aspect-auto h-72"
        />
      </Section>
      <Section title="有正有负地叠">
        <BarChart
          testID="bar-signed"
          accessibilityLabel="半年的收入和支出，收入在上，支出在下"
          data={money}
          xKey="month"
          config={{
            salary: { label: "工资", color: "chart-2" },
            extra: { label: "其他收入", color: "chart-4" },
            rent: { label: "房租", color: "chart-3" },
            living: { label: "生活费", color: "chart-1" },
          }}
          stacked
          class="aspect-auto h-72"
        />
      </Section>
      <Section title="人口金字塔">
        <BarChart
          testID="bar-pyramid"
          accessibilityLabel="各年龄段的男女人数，45 到 59 岁最多"
          data={ages}
          xKey="age"
          config={{ man: { label: "男", color: "chart-3" }, woman: { label: "女", color: "chart-1" } }}
          stacked
          horizontal
          formatValue={(value) => `${Math.abs(value)} 万`}
          class="aspect-auto h-72"
        />
      </Section>
      <Section title="数据多，拖动看一段">
        <BarChart
          testID="bar-zoom"
          accessibilityLabel="四个小时里每分钟的请求数"
          data={load}
          xKey="minute"
          config={{ hits: { label: "请求", color: "chart-1" } }}
          zoom={[60, 120]}
          ticks={6}
          class="aspect-auto h-64"
        />
      </Section>
      <Section title="点了做什么">
        <BarChart
          testID="bar-select"
          accessibilityLabel="一周的步数，可以点"
          data={week}
          xKey="day"
          config={{ steps: { label: "步数", color: "chart-2" } }}
          onSelect={(row, index) => picked.set(`点了第 ${index + 1} 根：${row.day}`)}
          class="aspect-auto h-48"
        />
        <Text class="text-sm text-muted-foreground">{picked()}</Text>
      </Section>
    </View>
  );
}

export const barChartPage: GalleryPage = {
  id: "bar-chart",
  title: "柱状图 BarChart",
  description: "带背景、渐变、分摞、正负、缩放和下钻。并排、叠加、百分比和横向的基本写法在 Chart 那一页。",
  Showcase,
  Content,
};
