import { View } from "nsh";
import { type ChartConfig, ScatterChart } from "tyray-nsh-ui";
import { type GalleryPage, Scene, SceneTitle, Section } from "./section";

/** 每次都一样的随机数，示例和截图才不会变。 */
export function dice(seed: number) {
  let state = seed;
  const next = () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
  return { next, /** 接近正态分布，平均 0。 */ bell: () => next() + next() + next() + next() - 2 };
}

const countries = [
  { name: "挪威", income: 87, life: 83, people: 5.4, area: "europe" },
  { name: "德国", income: 63, life: 81, people: 83, area: "europe" },
  { name: "法国", income: 55, life: 83, people: 68, area: "europe" },
  { name: "波兰", income: 43, life: 77, people: 38, area: "europe" },
  { name: "日本", income: 46, life: 84, people: 125, area: "asia" },
  { name: "韩国", income: 50, life: 83, people: 52, area: "asia" },
  { name: "中国", income: 21, life: 78, people: 1412, area: "asia" },
  { name: "印度", income: 8, life: 70, people: 1417, area: "asia" },
  { name: "越南", income: 13, life: 74, people: 98, area: "asia" },
  { name: "印度尼西亚", income: 14, life: 71, people: 275, area: "asia" },
  { name: "美国", income: 76, life: 77, people: 333, area: "america" },
  { name: "加拿大", income: 58, life: 82, people: 39, area: "america" },
  { name: "墨西哥", income: 22, life: 75, people: 128, area: "america" },
  { name: "巴西", income: 17, life: 73, people: 215, area: "america" },
];
const areas: ChartConfig = { asia: { label: "亚洲" }, europe: { label: "欧洲" }, america: { label: "美洲", color: "chart-4" } };

const people = (() => {
  const { bell } = dice(7);
  return Array.from({ length: 160 }, (_, i) => {
    const man = i % 2 === 0;
    const height = (man ? 174 : 162) + bell() * 9;
    return { sex: man ? "man" : "woman", height: Math.round(height), weight: Math.round((height - 100) * 0.95 + bell() * 9) };
  });
})();
const load = (() => {
  const { next, bell } = dice(21);
  return Array.from({ length: 40 }, () => {
    const users = Math.round(100 + next() * 900);
    return { users, delay: Math.round(40 + users * 0.16 + bell() * 22) };
  });
})();

function Showcase() {
  return (
    <Scene class="max-w-3xl gap-5 p-5">
      <SceneTitle title="收入和寿命" detail="圆越大，人口越多（示意数据）" />
      <ScatterChart
        accessibilityLabel="十四个国家的收入和寿命，收入高的国家寿命更长"
        data={countries}
        xKey="income"
        yKey="life"
        sizeKey="people"
        groupKey="area"
        nameKey="name"
        config={areas}
        xLabel="人均收入（千美元）"
        yLabel="平均寿命（岁）"
        sizeLabel="人口（百万）"
        sizes={[5, 36]}
        class="aspect-auto h-80"
      />
    </Scene>
  );
}

function Content() {
  return (
    <View class="gap-8">
      <Section title="分组">
        <ScatterChart
          testID="scatter"
          accessibilityLabel="160 人的身高和体重，越高越重"
          data={people}
          xKey="height"
          yKey="weight"
          groupKey="sex"
          config={{ man: { label: "男" }, woman: { label: "女" } }}
          xLabel="身高（厘米）"
          yLabel="体重（公斤）"
          class="aspect-auto h-80"
        />
      </Section>
      <Section title="趋势线">
        <ScatterChart
          testID="scatter-trend"
          accessibilityLabel="同时在线人数和响应时间，人越多越慢"
          data={load}
          xKey="users"
          yKey="delay"
          xLabel="同时在线（人）"
          yLabel="响应时间（毫秒）"
          trend
          class="aspect-auto h-72"
        />
      </Section>
      <Section title="气泡">
        <ScatterChart
          testID="bubble"
          accessibilityLabel="十四个国家的收入、寿命和人口"
          data={countries}
          xKey="income"
          yKey="life"
          sizeKey="people"
          nameKey="name"
          xLabel="人均收入"
          yLabel="寿命"
          sizeLabel="人口"
          formatX={(value) => `$${value}k`}
          formatSize={(value) => `${value} 百万`}
          class="aspect-auto h-72"
        />
      </Section>
    </View>
  );
}

export const scatterChartPage: GalleryPage = {
  id: "scatter-chart",
  title: "散点图 ScatterChart",
  description: "两个数量之间有没有关系；加上大小就是气泡图。",
  Showcase,
  Content,
};
