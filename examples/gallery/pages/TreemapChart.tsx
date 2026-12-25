import { View } from "nsh";
import { TreemapChart, type TreemapNode } from "tyray-nsh-ui";
import { type GalleryPage, Scene, SceneTitle, Section } from "./section";

const market: TreemapNode[] = [
  {
    name: "科技",
    children: [
      { name: "云图", value: 320, change: 2.4 },
      { name: "晶芯", value: 260, change: -3.1 },
      { name: "星链路", value: 140, change: 0.6 },
      { name: "蓝鲸软件", value: 110, change: 1.8 },
      { name: "零点", value: 60, change: -0.9 },
    ],
  },
  {
    name: "消费",
    children: [
      { name: "青禾食品", value: 180, change: 0.9 },
      { name: "山泉", value: 130, change: -1.4 },
      { name: "暖冬服饰", value: 80, change: 2.9 },
      { name: "好邻居", value: 50, change: 0.2 },
    ],
  },
  {
    name: "能源",
    children: [
      { name: "日出光伏", value: 150, change: 3.6 },
      { name: "北风电力", value: 90, change: 1.2 },
      { name: "深井", value: 70, change: -2.2 },
    ],
  },
];
const disk: TreemapNode[] = [
  { name: "照片", value: 86 },
  { name: "视频", value: 64 },
  { name: "应用", value: 41 },
  { name: "文稿", value: 18 },
  { name: "其他", value: 12, color: "muted" },
];

function Showcase() {
  return (
    <Scene class="max-w-3xl gap-4 p-5">
      <SceneTitle title="今天的行情" detail="面积是市值，红的涨、绿的跌（虚构公司）" />
      <TreemapChart
        accessibilityLabel="十二家公司的市值和涨跌，日出光伏涨得最多"
        data={market}
        changeColors={["chart-2", "destructive"]}
        formatValue={(value) => `${value} 亿`}
        class="aspect-auto h-96"
      />
    </Scene>
  );
}

function Content() {
  return (
    <View class="gap-8">
      <Section title="一层">
        <TreemapChart testID="treemap" accessibilityLabel="磁盘用量，照片最多" data={disk} formatValue={(value) => `${value} GB`} class="aspect-auto h-64" />
      </Section>
      <Section title="分组">
        <TreemapChart testID="treemap-group" accessibilityLabel="三个行业的公司市值" data={market} formatValue={(value) => `${value} 亿`} class="aspect-auto h-72" />
      </Section>
    </View>
  );
}

export const treemapChartPage: GalleryPage = {
  id: "treemap-chart",
  title: "矩形树图 TreemapChart",
  description: "用面积看占比，项目很多时也放得下；还能按涨跌上色。",
  Showcase,
  Content,
};
