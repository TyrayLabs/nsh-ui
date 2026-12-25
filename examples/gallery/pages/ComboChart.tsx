import { Text, View } from "nsh";
import { Badge, type ChartConfig, ComboChart } from "tyray-nsh-ui";
import { type GalleryPage, Scene, SceneTitle, Section } from "./section";

const names = ["1 月", "2 月", "3 月", "4 月", "5 月", "6 月", "7 月", "8 月"];
const sales = names.map((month, i) => ({
  month,
  online: [182, 210, 246, 208, 268, 302, 318, 341][i],
  store: [146, 128, 151, 139, 142, 156, 149, 161][i],
  goal: [170, 185, 200, 215, 240, 270, 300, 320][i],
}));
const channels: ChartConfig = { online: { label: "线上" }, store: { label: "门店" }, goal: { label: "线上目标", color: "chart-3" } };
const water = names.map((month, i) => ({ month, rain: [26, 59, 90, 264, 287, 407, 456, 382][i], average: [20, 42, 81, 190, 263, 320, 401, 402][i] }));

function Showcase() {
  return (
    <Scene class="max-w-2xl gap-5 p-5">
      <SceneTitle title="线上销售" detail="八个月里七个月超过目标">
        <Badge variant="secondary">2026 年</Badge>
      </SceneTitle>
      <ComboChart
        accessibilityLabel="看板里的线上销售额和目标，只有四月没达到"
        data={sales}
        xKey="month"
        config={{ online: channels.online, goal: channels.goal }}
        lines={["goal"]}
        formatValue={(value) => `${value} 万`}
        class="aspect-auto h-64"
      />
    </Scene>
  );
}

function Content() {
  return (
    <View class="gap-8">
      <Section title="柱子加折线">
        <ComboChart
          testID="combo"
          accessibilityLabel="各月线上、门店销售额和线上目标"
          data={sales}
          xKey="month"
          config={channels}
          lines={["goal"]}
          formatValue={(value) => `${value} 万`}
          class="aspect-auto h-72"
        />
      </Section>
      <Section title="直线，加标记线">
        <ComboChart
          testID="combo-line"
          accessibilityLabel="各月降雨量和往年平均，七月最多"
          data={water}
          xKey="month"
          config={{ rain: { label: "今年", color: "chart-2" }, average: { label: "往年平均", color: "chart-1" } }}
          lines={["average"]}
          curve="linear"
          references={[{ value: 400, label: "防汛警戒 400" }]}
          class="aspect-auto h-64"
        />
        <Text class="text-sm text-muted-foreground">两种图共用一条纵轴，单位要一样。单位不同的两个数，画成上下两张图更不容易看错。</Text>
      </Section>
    </View>
  );
}

export const comboChartPage: GalleryPage = {
  id: "combo-chart",
  title: "组合图 ComboChart",
  description: "柱子加折线，用来比较实际和目标。",
  Showcase,
  Content,
};
