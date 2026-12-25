import { View } from "nsh";
import { type ChartConfig, RoseChart } from "tyray-nsh-ui";
import { type GalleryPage, Row, Scene, SceneTitle, Section } from "./section";

const wind = [
  { from: "北", hours: 118 },
  { from: "东北", hours: 86 },
  { from: "东", hours: 64 },
  { from: "东南", hours: 142 },
  { from: "南", hours: 97 },
  { from: "西南", hours: 41 },
  { from: "西", hours: 33 },
  { from: "西北", hours: 76 },
];
/** 按风力从大到小给颜色深浅的意义不大，只把最大的一瓣挑出来。 */
const winds: ChartConfig = Object.fromEntries(wind.map((row) => [row.from, { label: row.from, color: row.hours > 110 ? "chart-1" : "muted" }]));
const spend = [
  { kind: "房租", cost: 3200 },
  { kind: "吃饭", cost: 2400 },
  { kind: "交通", cost: 860 },
  { kind: "玩乐", cost: 720 },
  { kind: "其他", cost: 430 },
];

function Showcase() {
  return (
    <Scene class="max-w-md gap-4 p-5">
      <SceneTitle title="这个月刮什么风" detail="东南风最多，其次是北风" />
      <RoseChart
        accessibilityLabel="八个方向的刮风小时数，东南风 142 小时最多"
        data={wind}
        nameKey="from"
        valueKey="hours"
        config={winds}
        formatValue={(value) => `${value} 小时`}
        class="w-72 self-center sm:w-80"
      />
    </Scene>
  );
}

function Content() {
  return (
    <View class="gap-8">
      <Section title="写名字和用图例">
        <Row>
          <RoseChart
            testID="rose"
            accessibilityLabel="五项开销，房租最多"
            data={spend}
            nameKey="kind"
            valueKey="cost"
            config={{ 其他: { label: "其他", color: "muted" } }}
            formatValue={(value) => `¥${value.toLocaleString()}`}
            class="w-72"
          />
          <RoseChart
            testID="rose-legend"
            accessibilityLabel="五项开销，中间不留空"
            data={spend}
            nameKey="kind"
            valueKey="cost"
            config={{ 其他: { label: "其他", color: "muted" } }}
            hole={0}
            showNames={false}
            class="w-72"
          />
        </Row>
      </Section>
    </View>
  );
}

export const roseChartPage: GalleryPage = {
  id: "rose-chart",
  title: "玫瑰图 RoseChart",
  description: "南丁格尔玫瑰图：每瓣角度一样，面积代表大小。",
  Showcase,
  Content,
};
