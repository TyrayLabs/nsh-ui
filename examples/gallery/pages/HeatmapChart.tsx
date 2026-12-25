import { View } from "nsh";
import { HeatmapChart } from "tyray-nsh-ui";
import { type GalleryPage, Scene, SceneTitle, Section } from "./section";

const days = ["周一", "周二", "周三", "周四", "周五", "周六", "周日"];
const visits = days.flatMap((day, d) =>
  Array.from({ length: 12 }, (_, i) => {
    const hour = i * 2;
    const rest = d > 4;
    const noon = Math.exp(-(((hour - 12) / 3) ** 2)) * (rest ? 40 : 72);
    const night = Math.exp(-(((hour - 20) / 3) ** 2)) * (rest ? 96 : 58);
    return { day, hour: `${hour} 点`, orders: Math.round(4 + noon + night + ((d * 7 + i * 5) % 9)) };
  }),
);
const subjects = ["语文", "数学", "英语", "物理", "体育"];
const relation = [
  [1, 0.32, 0.71, 0.28, -0.12],
  [0.32, 1, 0.41, 0.83, -0.05],
  [0.71, 0.41, 1, 0.36, -0.22],
  [0.28, 0.83, 0.36, 1, 0.08],
  [-0.12, -0.05, -0.22, 0.08, 1],
].flatMap((line, i) => line.map((value, j) => ({ one: subjects[i], other: subjects[j], value })));

function Showcase() {
  return (
    <Scene class="max-w-3xl gap-5 p-5">
      <SceneTitle title="什么时候最忙" detail="工作日看中午，周末看晚上" />
      <HeatmapChart
        accessibilityLabel="一周每个时段的订单，周末晚上八点最多"
        data={visits}
        xKey="hour"
        yKey="day"
        valueKey="orders"
        valueLabel="订单"
        class="aspect-auto h-80"
      />
    </Scene>
  );
}

function Content() {
  return (
    <View class="gap-8">
      <Section title="写出数值">
        <HeatmapChart
          testID="heatmap"
          accessibilityLabel="工作日各时段的订单，中午十二点最多"
          data={visits.filter((row) => !row.day.includes("六") && !row.day.includes("日"))}
          xKey="hour"
          yKey="day"
          valueKey="orders"
          valueLabel="订单"
          color="chart-2"
          showValues
          class="aspect-auto h-72"
        />
      </Section>
      <Section title="有正有负">
        <HeatmapChart
          testID="heatmap-relation"
          accessibilityLabel="五门课成绩的相关程度，数学和物理最相关"
          data={relation}
          xKey="other"
          yKey="one"
          valueKey="value"
          valueLabel="相关程度"
          color="chart-1"
          negativeColor="chart-2"
          domain={[-1, 1]}
          formatValue={(value) => value.toFixed(2)}
          showValues
          class="aspect-square w-80 sm:w-112"
        />
      </Section>
    </View>
  );
}

export const heatmapChartPage: GalleryPage = {
  id: "heatmap-chart",
  title: "热力图 HeatmapChart",
  description: "两种分类交叉起来，哪一格最突出。",
  Showcase,
  Content,
};
