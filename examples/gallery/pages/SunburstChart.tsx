import { Text, View } from "nsh";
import { SunburstChart, type TreeNode } from "nsh-ui";
import { type GalleryPage, Scene, SceneTitle, Section } from "./section";

export const flavours: TreeNode[] = [
  {
    name: "果香",
    children: [
      { name: "莓果", children: [{ name: "蓝莓", value: 6 }, { name: "草莓", value: 5 }, { name: "树莓", value: 3 }] },
      { name: "柑橘", children: [{ name: "柠檬", value: 7 }, { name: "橙子", value: 4 }] },
      { name: "桃子", value: 5 },
    ],
  },
  {
    name: "花香",
    children: [
      { name: "茉莉", value: 8 },
      { name: "玫瑰", value: 4 },
      { name: "橙花", value: 3 },
    ],
  },
  {
    name: "坚果",
    color: "chart-3",
    children: [
      { name: "榛子", value: 7 },
      { name: "杏仁", value: 5 },
      { name: "可可", children: [{ name: "黑巧", value: 5 }, { name: "牛奶巧", value: 4 }] },
    ],
  },
  {
    name: "焦糖",
    color: "chart-4",
    children: [
      { name: "蜂蜜", value: 6 },
      { name: "红糖", value: 5 },
      { name: "枫糖", value: 3 },
    ],
  },
];

function Showcase() {
  return (
    <Scene class="max-w-md gap-4 p-5">
      <SceneTitle title="咖啡风味轮" detail="从里往外，越来越具体" />
      <SunburstChart accessibilityLabel="咖啡的四大类风味和它们的细分，果香最多" data={flavours} formatValue={(value) => `${value} 款`} class="w-72 self-center sm:w-96">
        <Text class="text-2xl font-semibold text-card-foreground tabular-nums">80</Text>
        <Text class="text-xs text-muted-foreground">款豆子</Text>
      </SunburstChart>
    </Scene>
  );
}

function Content() {
  return (
    <View class="gap-8">
      <Section title="中间不留空">
        <SunburstChart testID="sunburst" accessibilityLabel="咖啡风味的占比" data={flavours} hole={0.06} class="w-80" />
      </Section>
    </View>
  );
}

export const sunburstChartPage: GalleryPage = {
  id: "sunburst-chart",
  title: "旭日图 SunburstChart",
  description: "一圈是一层，看得出每一层各占多少、属于谁。",
  Showcase,
  Content,
};
