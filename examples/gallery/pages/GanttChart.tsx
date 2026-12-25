import { View } from "nsh";
import { type ChartConfig, GanttChart } from "tyray-nsh-ui";
import { type GalleryPage, Scene, SceneTitle, Section } from "./section";

const teams: ChartConfig = { design: { label: "设计" }, build: { label: "开发" }, check: { label: "测试", color: "chart-4" } };
const plan = [
  { task: "需求讨论", from: "2026-03-02", to: "2026-03-06", team: "design" },
  { task: "界面设计", from: "2026-03-05", to: "2026-03-16", team: "design" },
  { task: "接口开发", from: "2026-03-10", to: "2026-03-26", team: "build" },
  { task: "页面开发", from: "2026-03-14", to: "2026-04-02", team: "build" },
  { task: "联调", from: "2026-03-30", to: "2026-04-07", team: "build" },
  { task: "测试", from: "2026-04-03", to: "2026-04-14", team: "check" },
  { task: "灰度上线", from: "2026-04-13", to: "2026-04-20", team: "check" },
];
const trace = [
  { step: "打开页面", from: 0, to: 1240, kind: "net" },
  { step: "下载脚本", from: 90, to: 420, kind: "net" },
  { step: "执行脚本", from: 420, to: 690, kind: "run" },
  { step: "请求数据", from: 510, to: 880, kind: "net" },
  { step: "画出列表", from: 880, to: 1060, kind: "run" },
  { step: "加载图片", from: 940, to: 1240, kind: "net" },
];

function Showcase() {
  return (
    <Scene class="max-w-3xl gap-5 p-5">
      <SceneTitle title="新版上线计划" detail="七件事，七周做完。虚线是今天" />
      <GanttChart
        accessibilityLabel="上线计划，从 3 月 2 日到 4 月 20 日，现在在做接口和页面开发"
        data={plan}
        nameKey="task"
        startKey="from"
        endKey="to"
        groupKey="team"
        config={teams}
        now="2026-03-22"
        class="aspect-auto h-80"
      />
    </Scene>
  );
}

function Content() {
  return (
    <View class="gap-8">
      <Section title="按日期">
        <GanttChart
          testID="gantt"
          accessibilityLabel="上线计划"
          data={plan.slice(0, 5)}
          nameKey="task"
          startKey="from"
          endKey="to"
          class="aspect-auto h-56"
        />
      </Section>
      <Section title="按毫秒，看哪一步慢">
        <GanttChart
          testID="gantt-trace"
          accessibilityLabel="打开页面用了 1240 毫秒，请求数据最慢"
          data={trace}
          nameKey="step"
          startKey="from"
          endKey="to"
          groupKey="kind"
          config={{ net: { label: "网络", color: "chart-2" }, run: { label: "执行", color: "chart-1" } }}
          formatX={(value) => `${value} ms`}
          class="aspect-auto h-64"
        />
      </Section>
    </View>
  );
}

export const ganttChartPage: GalleryPage = {
  id: "gantt-chart",
  title: "甘特图 GanttChart",
  description: "每件事从什么时候到什么时候，也能看程序每一步花了多久。",
  Showcase,
  Content,
};
