import { View } from "nsh";
import { type ChartConfig, GraphChart, type GraphNode } from "tyray-nsh-ui";
import { type GalleryPage, Scene, SceneTitle, Section } from "./section";

export const houses: ChartConfig = { shu: { label: "蜀" }, wei: { label: "魏", color: "chart-3" }, wu: { label: "吴", color: "chart-2" }, other: { label: "其他", color: "muted" } };
const person = (group: string, value: number, ...names: string[]): GraphNode[] => names.map((name) => ({ name, group, value }));
export const people: GraphNode[] = [
  ...person("shu", 10, "刘备"),
  ...person("shu", 9, "诸葛亮"),
  ...person("shu", 6, "关羽", "张飞", "赵云"),
  ...person("shu", 3, "黄忠", "马超", "姜维"),
  ...person("wei", 10, "曹操"),
  ...person("wei", 6, "司马懿", "郭嘉"),
  ...person("wei", 3, "夏侯惇", "张辽", "典韦"),
  ...person("wu", 8, "孙权"),
  ...person("wu", 7, "周瑜"),
  ...person("wu", 3, "鲁肃", "陆逊", "小乔"),
  ...person("other", 5, "吕布"),
  ...person("other", 3, "貂蝉", "董卓"),
];
export const ties = [
  "刘备 关羽 5", "刘备 张飞 5", "刘备 诸葛亮 5", "刘备 赵云 3", "刘备 黄忠 1", "刘备 马超 1", "关羽 张飞 4", "诸葛亮 姜维 3", "诸葛亮 赵云 2",
  "刘备 曹操 3", "关羽 曹操 3", "关羽 张辽 2", "曹操 司马懿 3", "曹操 郭嘉 3", "曹操 夏侯惇 3", "曹操 张辽 2", "曹操 典韦 2", "马超 曹操 2",
  "孙权 周瑜 4", "孙权 鲁肃 2", "孙权 陆逊 2", "周瑜 小乔 3", "周瑜 鲁肃 2", "周瑜 诸葛亮 4", "孙权 刘备 2", "诸葛亮 司马懿 4", "陆逊 刘备 1",
  "吕布 貂蝉 4", "吕布 董卓 3", "貂蝉 董卓 2", "吕布 曹操 2", "吕布 刘备 2", "吕布 张飞 1", "董卓 曹操 1",
].map((line) => {
  const [source, target, value] = line.split(" ");
  return { source, target, value: Number(value) };
});

function Showcase() {
  return (
    <Scene class="max-w-3xl gap-4 p-5">
      <SceneTitle title="三国人物" detail="指着一个人，和这个人有关系的都会亮起来" />
      <GraphChart accessibilityLabel="三国人物关系，刘备和曹操认识的人最多" nodes={people} links={ties} config={houses} valueLabel="戏份" class="aspect-auto h-112" />
    </Scene>
  );
}

function Content() {
  return (
    <View class="gap-8">
      <Section title="排成一圈">
        <GraphChart testID="graph-circle" accessibilityLabel="三国人物关系，排成一圈" nodes={people} links={ties} config={houses} layout="circle" sizes={[4, 12]} class="aspect-square w-80 sm:w-120" />
      </Section>
      <Section title="一样大，不分组">
        <GraphChart
          testID="graph"
          accessibilityLabel="几个服务之间的调用，网关连着所有服务"
          nodes={["网关", "用户", "订单", "支付", "库存", "消息", "日志"].map((name) => ({ name }))}
          links={[
            { source: "网关", target: "用户" },
            { source: "网关", target: "订单" },
            { source: "网关", target: "支付" },
            { source: "网关", target: "库存" },
            { source: "网关", target: "消息" },
            { source: "网关", target: "日志" },
            { source: "订单", target: "支付" },
            { source: "订单", target: "库存" },
            { source: "支付", target: "消息" },
          ]}
          class="aspect-auto h-72"
        />
      </Section>
    </View>
  );
}

export const graphChartPage: GalleryPage = {
  id: "graph-chart",
  title: "关系图 GraphChart",
  description: "谁和谁有联系，谁是中心。自动排开，或者排成一圈。",
  Showcase,
  Content,
};
