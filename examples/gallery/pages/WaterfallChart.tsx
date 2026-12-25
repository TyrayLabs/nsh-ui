import { View } from "nsh";
import { WaterfallChart } from "tyray-nsh-ui";
import { type GalleryPage, Scene, SceneTitle, Section } from "./section";

const profit = [
  { item: "营业收入", amount: 860 },
  { item: "材料", amount: -248 },
  { item: "人工", amount: -196 },
  { item: "毛利", amount: 0 },
  { item: "推广", amount: -92 },
  { item: "房租", amount: -57 },
  { item: "补贴", amount: 38 },
  { item: "净利润", amount: 0 },
];
const staff = [
  { item: "年初", amount: 120 },
  { item: "招聘", amount: 46 },
  { item: "调入", amount: 8 },
  { item: "离职", amount: -21 },
  { item: "调出", amount: -6 },
  { item: "年末", amount: 0 },
];

function Showcase() {
  return (
    <Scene class="max-w-2xl gap-5 p-5">
      <SceneTitle title="今年的钱花到哪了" detail="收入 860 万，最后剩下 305 万" />
      <WaterfallChart
        accessibilityLabel="从营业收入 860 万到净利润 305 万，材料和人工花得最多"
        data={profit}
        nameKey="item"
        valueKey="amount"
        total={(row) => row.item === "毛利" || row.item === "净利润"}
        class="aspect-auto h-72"
      />
    </Scene>
  );
}

function Content() {
  return (
    <View class="gap-8">
      <Section title="带合计">
        <WaterfallChart
          testID="waterfall"
          accessibilityLabel="一年里人数从 120 变成 147"
          data={staff}
          nameKey="item"
          valueKey="amount"
          total={(_, index) => index === staff.length - 1}
          formatValue={(value) => `${value} 人`}
          class="aspect-auto h-72"
        />
      </Section>
      <Section title="换颜色和名字，不写数值">
        <WaterfallChart
          testID="waterfall-plain"
          accessibilityLabel="一年里的人数变化"
          data={staff.slice(0, -1)}
          nameKey="item"
          valueKey="amount"
          colors={["chart-3", "chart-4", "muted"]}
          labels={["进来", "离开", "合计"]}
          showValues={false}
          class="aspect-auto h-56"
        />
      </Section>
    </View>
  );
}

export const waterfallChartPage: GalleryPage = {
  id: "waterfall-chart",
  title: "瀑布图 WaterfallChart",
  description: "一个数是怎么一步步变成另一个数的。",
  Showcase,
  Content,
};
