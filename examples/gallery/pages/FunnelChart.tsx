import { View } from "nsh";
import { Badge, FunnelChart } from "tyray-nsh-ui";
import { type GalleryPage, Scene, SceneTitle, Section } from "./section";

const shop = [
  { step: "看到商品", people: 12800 },
  { step: "点进详情", people: 7420 },
  { step: "加入购物车", people: 3160 },
  { step: "提交订单", people: 1980 },
  { step: "付款", people: 1730 },
];
const hire = [
  { step: "投简历", people: 420 },
  { step: "初筛", people: 160 },
  { step: "面试", people: 64 },
  { step: "录用", people: 12 },
];

function Showcase() {
  return (
    <Scene class="max-w-2xl gap-6 p-5">
      <SceneTitle title="从看到到付款" detail="右边是比上一步留下的比例，加入购物车这一步掉得最多">
        <Badge variant="secondary">13.5% 成交</Badge>
      </SceneTitle>
      <FunnelChart accessibilityLabel="购物的五个步骤，12800 人看到，1730 人付款" data={shop} nameKey="step" valueKey="people" class="h-72" />
    </Scene>
  );
}

function Content() {
  return (
    <View class="gap-8">
      <Section title="一种颜色">
        <FunnelChart
          testID="funnel"
          accessibilityLabel="招聘的四个步骤，420 份简历，录用 12 人"
          data={hire}
          nameKey="step"
          valueKey="people"
          config={Object.fromEntries(hire.map((row) => [row.step, { label: row.step, color: "chart-3" as const }]))}
          formatValue={(value) => `${value} 人`}
        />
      </Section>
    </View>
  );
}

export const funnelChartPage: GalleryPage = {
  id: "funnel-chart",
  title: "漏斗图 FunnelChart",
  description: "一步步走下来还剩多少，哪一步掉得最多。",
  Showcase,
  Content,
};
