import { View } from "nsh";
import { ChordChart, type ChartNode } from "tyray-nsh-ui";
import { type GalleryPage, Scene, SceneTitle, Section } from "./section";

const table = (names: string[], amounts: number[][]) =>
  amounts.flatMap((line, i) => line.map((value, j) => ({ source: names[i], target: names[j], value })).filter((link) => link.value > 0));
export const brands: ChartNode[] = [{ name: "甲" }, { name: "乙" }, { name: "丙" }, { name: "丁" }].map((node, i) => ({ ...node, label: ["晨星", "海浪", "松果", "云雀"][i] }));
export const moves = table(
  ["甲", "乙", "丙", "丁"],
  [
    [0, 58, 24, 16],
    [39, 0, 31, 28],
    [18, 22, 0, 35],
    [12, 34, 20, 0],
  ],
);
const cities = ["上海", "杭州", "苏州", "南京", "宁波"];
const trains = table(cities, [
  [0, 96, 120, 74, 38],
  [92, 0, 26, 41, 66],
  [118, 24, 0, 58, 8],
  [71, 40, 55, 0, 9],
  [36, 64, 8, 10, 0],
]);

function Showcase() {
  return (
    <Scene class="max-w-md gap-4 p-5">
      <SceneTitle title="换手机时换去了哪" detail="带子哪头宽，就是从哪头走的人多" />
      <ChordChart accessibilityLabel="四个品牌之间的换机人数，晨星和海浪之间最多" nodes={brands} links={moves} formatValue={(value) => `${value} 万人`} class="w-72 self-center sm:w-96" />
    </Scene>
  );
}

function Content() {
  return (
    <View class="gap-8">
      <Section title="五个城市">
        <ChordChart testID="chord" accessibilityLabel="五个城市之间每天的列车班次，上海和苏州之间最多" nodes={cities.map((name) => ({ name }))} links={trains} formatValue={(value) => `${value} 班`} class="w-72 sm:w-96" />
      </Section>
    </View>
  );
}

export const chordChartPage: GalleryPage = {
  id: "chord-chart",
  title: "和弦图 ChordChart",
  description: "几方之间互相来往有多少。",
  Showcase,
  Content,
};
