import { View } from "nsh";
import { type ChartLink, type ChartNode, SankeyChart } from "tyray-nsh-ui";
import { type GalleryPage, Scene, SceneTitle, Section } from "./section";

const link = (source: string, target: string, value: number): ChartLink => ({ source, target, value });
const energy: ChartNode[] = ["煤", "天然气", "风", "太阳能", "发电", "供热", "工厂", "家庭", "交通", "损耗"].map((name) => ({
  name,
  color: name === "损耗" ? "muted" : name === "煤" ? "chart-3" : name === "天然气" ? "chart-1" : name === "太阳能" ? "chart-4" : name === "风" ? "chart-2" : undefined,
}));
const flows = [
  link("煤", "发电", 46),
  link("煤", "供热", 12),
  link("天然气", "发电", 18),
  link("天然气", "供热", 22),
  link("风", "发电", 24),
  link("太阳能", "发电", 20),
  link("发电", "工厂", 42),
  link("发电", "家庭", 28),
  link("发电", "交通", 16),
  link("发电", "损耗", 22),
  link("供热", "工厂", 14),
  link("供热", "家庭", 20),
];

function Showcase() {
  return (
    <Scene class="max-w-3xl gap-5 p-5">
      <SceneTitle title="能源去哪了" detail="单位是亿度，指着一处看它连着谁" />
      <SankeyChart accessibilityLabel="四种能源经过发电和供热，流向工厂、家庭和交通，有一部分损耗" nodes={energy} links={flows} class="aspect-auto h-88" />
    </Scene>
  );
}

function Content() {
  return (
    <View class="gap-8">
      <Section title="两列，不写数值">
        <SankeyChart
          testID="sankey"
          accessibilityLabel="访客从哪来、看了什么"
          nodes={["搜索", "朋友分享", "广告", "首页", "文档", "价格"].map((name) => ({ name }))}
          links={[link("搜索", "文档", 420), link("搜索", "首页", 210), link("朋友分享", "首页", 180), link("朋友分享", "价格", 60), link("广告", "价格", 150), link("广告", "首页", 40)]}
          showValues={false}
          class="aspect-auto h-64"
        />
      </Section>
    </View>
  );
}

export const sankeyChartPage: GalleryPage = {
  id: "sankey-chart",
  title: "桑基图 SankeyChart",
  description: "东西从哪来、到哪去，带子越宽越多。",
  Showcase,
  Content,
};
