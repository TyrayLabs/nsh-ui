import { View } from "nsh";
import { type ChartConfig, type ParallelAxis, ParallelChart } from "tyray-nsh-ui";
import { dice } from "./ScatterChart";
import { type GalleryPage, Scene, SceneTitle, Section } from "./section";

interface Car {
  name: string;
  kind: string;
  price: number;
  range: number;
  weight: number;
  speed: number;
}
const kinds: ChartConfig = { small: { label: "小型车", color: "chart-2" }, family: { label: "家用车", color: "chart-4" }, sport: { label: "跑车", color: "chart-1" } };
const cars = (() => {
  const { bell } = dice(17);
  const base = { small: [9, 320, 1100, 11], family: [22, 560, 1850, 7], sport: [68, 480, 1700, 3.4] };
  return Object.entries(base).flatMap(([kind, [price, range, weight, speed]]) =>
    Array.from({ length: 9 }, (_, i): Car => {
      const near = (value: number, share: number) => value * (1 + bell() * share);
      return { name: `${kinds[kind].label} ${i + 1}`, kind, price: Number(near(price, 0.3).toFixed(1)), range: Math.round(near(range, 0.18)), weight: Math.round(near(weight, 0.1)), speed: Number(near(speed, 0.2).toFixed(1)) };
    }),
  );
})();
const axes: ParallelAxis<Car>[] = [
  { key: "price", label: "价格", format: (value) => `${value} 万` },
  { key: "range", label: "续航", format: (value) => `${value} km` },
  { key: "weight", label: "重量", format: (value) => `${value} kg` },
  { key: "speed", label: "百公里加速", format: (value) => `${value} 秒` },
];

function Showcase() {
  return (
    <Scene class="max-w-3xl gap-5 p-5">
      <SceneTitle title="27 辆车放在一起看" detail="一条线是一辆车（编出来的数据）" />
      <ParallelChart accessibilityLabel="27 辆车的价格、续航、重量和加速，三类车各自靠在一起" data={cars} axes={axes} nameKey="name" groupKey="kind" config={kinds} class="aspect-auto h-80" />
    </Scene>
  );
}

function Content() {
  return (
    <View class="gap-8">
      <Section title="不分组">
        <ParallelChart testID="parallel" accessibilityLabel="小型车的价格、续航和重量" data={cars.slice(0, 9)} axes={axes.slice(0, 3)} nameKey="name" class="aspect-auto h-64" />
      </Section>
    </View>
  );
}

export const parallelChartPage: GalleryPage = {
  id: "parallel-chart",
  title: "平行坐标 ParallelChart",
  description: "一次比较很多个指标，每条轴用自己的单位。",
  Showcase,
  Content,
};
