import { View } from "nsh";
import { BumpChart, type ChartConfig } from "tyray-nsh-ui";
import { type GalleryPage, Scene, SceneTitle, Section } from "./section";

const teams: ChartConfig = {
  tiger: { label: "猛虎", color: "chart-1" },
  whale: { label: "蓝鲸", color: "chart-3" },
  eagle: { label: "雄鹰", color: "chart-2" },
  bear: { label: "灰熊", color: "muted" },
  wolf: { label: "野狼", color: "muted" },
  deer: { label: "麋鹿", color: "muted" },
};
const season = [
  [3, 1, 6, 2, 4, 5],
  [3, 1, 5, 2, 6, 4],
  [2, 1, 5, 3, 6, 4],
  [2, 1, 4, 3, 5, 6],
  [1, 3, 2, 4, 5, 6],
  [2, 4, 1, 3, 5, 6],
  [2, 5, 1, 3, 4, 6],
  [2, 6, 1, 4, 3, 5],
].map((ranks, i) => ({ round: `第 ${i + 1} 轮`, tiger: ranks[0], whale: ranks[1], eagle: ranks[2], bear: ranks[3], wolf: ranks[4], deer: ranks[5] }));
const sales = [
  { quarter: "一季度", tea: 320, coffee: 410, juice: 280, soda: 390 },
  { quarter: "二季度", tea: 440, coffee: 420, juice: 460, soda: 380 },
  { quarter: "三季度", tea: 480, coffee: 430, juice: 610, soda: 520 },
  { quarter: "四季度", tea: 510, coffee: 560, juice: 390, soda: 350 },
];

function Showcase() {
  return (
    <Scene class="max-w-3xl gap-5 p-5">
      <SceneTitle title="联赛排名" detail="雄鹰从垫底升到第一，蓝鲸正好相反" />
      <BumpChart accessibilityLabel="八轮比赛六支球队的名次，雄鹰从第六升到第一，蓝鲸从第一掉到第六" data={season} xKey="round" config={teams} ranked class="aspect-auto h-80" />
    </Scene>
  );
}

function Content() {
  return (
    <View class="gap-8">
      <Section title="按数量排名次">
        <BumpChart
          testID="bump"
          accessibilityLabel="四种饮料每季度的销量名次，果汁二、三季度第一，四季度掉到第三"
          data={sales}
          xKey="quarter"
          config={{ tea: { label: "茶" }, coffee: { label: "咖啡" }, juice: { label: "果汁" }, soda: { label: "汽水" } }}
          formatValue={(value) => `${value} 箱`}
          class="aspect-auto h-64"
        />
      </Section>
    </View>
  );
}

export const bumpChartPage: GalleryPage = {
  id: "bump-chart",
  title: "名次变化图 BumpChart",
  description: "谁升谁降，只看名次。也叫凹凸图。",
  Showcase,
  Content,
};
