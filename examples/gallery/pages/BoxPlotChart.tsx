import { View } from "nsh";
import { BoxPlotChart } from "tyray-nsh-ui";
import { dice } from "./ScatterChart";
import { type GalleryPage, Scene, SceneTitle, Section } from "./section";

const sample = (seed: number, middle: number, spread: number, extra: number[] = []) => {
  const { bell } = dice(seed);
  return [...Array.from({ length: 40 }, () => Math.round(middle + bell() * spread)), ...extra];
};
const servers = [
  { region: "上海", delay: sample(3, 42, 14, [96, 104]) },
  { region: "北京", delay: sample(5, 58, 20) },
  { region: "广州", delay: sample(8, 51, 12, [98]) },
  { region: "成都", delay: sample(11, 74, 26) },
  { region: "新加坡", delay: sample(14, 96, 22, [168, 176, 181]) },
];
const scores = [
  { subject: "语文", list: sample(31, 82, 12) },
  { subject: "数学", list: sample(37, 70, 24, [12]) },
  { subject: "英语", list: sample(41, 74, 18) },
];

function Showcase() {
  return (
    <Scene class="max-w-2xl gap-5 p-5">
      <SceneTitle title="各地的响应时间" detail="每个地区取 40 次。箱子越矮越稳定，单独的点是特别慢的那几次" />
      <BoxPlotChart
        accessibilityLabel="五个地区的响应时间，上海最快，新加坡最慢而且有三次特别慢"
        data={servers}
        nameKey="region"
        valuesKey="delay"
        formatValue={(value) => `${Math.round(value)} ms`}
        class="aspect-auto h-72"
      />
    </Scene>
  );
}

function Content() {
  return (
    <View class="gap-8">
      <Section title="基础">
        <BoxPlotChart
          testID="box"
          accessibilityLabel="三门课的分数，数学差距最大"
          data={scores}
          nameKey="subject"
          valuesKey="list"
          color="chart-2"
          class="aspect-auto h-72"
        />
      </Section>
    </View>
  );
}

export const boxPlotChartPage: GalleryPage = {
  id: "box-plot-chart",
  title: "箱线图 BoxPlotChart",
  description: "一组数集中在哪、有多分散、有没有特别离谱的。",
  Showcase,
  Content,
};
