import { View } from "nsh";
import { TreeChart, type TreeNode } from "tyray-nsh-ui";
import { type GalleryPage, Scene, SceneTitle, Section } from "./section";

const team: TreeNode = {
  name: "公司",
  children: [
    { name: "产品", children: [{ name: "设计" }, { name: "研究" }, { name: "文案" }] },
    { name: "技术", children: [{ name: "前端" }, { name: "后端" }, { name: "运维" }, { name: "测试" }] },
    { name: "市场", children: [{ name: "渠道" }, { name: "活动" }] },
  ],
};
const files: TreeNode = {
  name: "tyray-nsh-ui",
  children: [
    {
      name: "src",
      children: [
        { name: "components", children: [{ name: "button.tsx" }, { name: "chart.tsx" }, { name: "table.tsx" }] },
        { name: "lib", children: [{ name: "look.ts" }, { name: "text.tsx" }] },
        { name: "theme.ts" },
      ],
    },
    { name: "examples", children: [{ name: "gallery" }] },
    { name: "theme.json" },
  ],
};
const living: TreeNode = {
  name: "生物",
  children: [
    { name: "哺乳类", children: ["猫", "狗", "鲸鱼", "蝙蝠", "大象"].map((name) => ({ name })) },
    { name: "鸟类", children: ["麻雀", "老鹰", "企鹅", "鸵鸟"].map((name) => ({ name })) },
    { name: "鱼类", children: ["鲤鱼", "鲨鱼", "海马"].map((name) => ({ name })) },
    { name: "昆虫", children: ["蚂蚁", "蜜蜂", "蝴蝶", "蜻蜓"].map((name) => ({ name })) },
  ],
};

function Showcase() {
  return (
    <Scene class="max-w-2xl gap-5 p-5">
      <SceneTitle title="项目里有什么" detail="指着一个文件，从根目录到它的路会亮起来" />
      <TreeChart accessibilityLabel="tyray-nsh-ui 项目的目录" data={files} class="aspect-auto h-72" />
    </Scene>
  );
}

function Content() {
  return (
    <View class="gap-8">
      <Section title="往下，直角连线">
        <TreeChart testID="tree-down" accessibilityLabel="公司的组织架构" data={team} direction="down" line="elbow" color="chart-3" class="aspect-auto h-64" />
      </Section>
      <Section title="往右">
        <TreeChart testID="tree" accessibilityLabel="公司的组织架构，从左往右" data={team} color="chart-2" class="aspect-auto h-72" />
      </Section>
      <Section title="往四周">
        <TreeChart testID="tree-radial" accessibilityLabel="几类动物" data={living} direction="radial" class="w-80 sm:w-96" />
      </Section>
    </View>
  );
}

export const treeChartPage: GalleryPage = {
  id: "tree-chart",
  title: "树图 TreeChart",
  description: "一层一层的从属关系，例如目录、组织架构。",
  Showcase,
  Content,
};
