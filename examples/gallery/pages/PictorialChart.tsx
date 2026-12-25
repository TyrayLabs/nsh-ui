import { View } from "nsh";
import { PictorialChart } from "tyray-nsh-ui";
import { type GalleryPage, Scene, SceneTitle, Section } from "./section";

const scores = [
  { shop: "巷口面馆", score: 4.6 },
  { shop: "南门小吃", score: 3.8 },
  { shop: "河边咖啡", score: 4.2 },
];
const commute = [
  { way: "地铁", people: 480 },
  { way: "公交", people: 310 },
  { way: "开车", people: 225 },
  { way: "骑车", people: 90 },
];

function Showcase() {
  return (
    <Scene class="max-w-md gap-6 p-6">
      <SceneTitle title="同事怎么上班" detail="一个人像代表 50 人" />
      <PictorialChart accessibilityLabel="上班方式，坐地铁的最多" data={commute} nameKey="way" valueKey="people" icon="user" unit={50} formatValue={(value) => `${value} 人`} />
    </Scene>
  );
}

function Content() {
  return (
    <View class="gap-8">
      <Section title="固定个数">
        <PictorialChart
          testID="pictorial"
          accessibilityLabel="三家店的评分"
          data={scores}
          nameKey="shop"
          valueKey="score"
          icon="star"
          unit={1}
          count={5}
          color="chart-4"
          formatValue={(value) => value.toFixed(1)}
          class="max-w-xs"
        />
      </Section>
      <Section title="每行不同的图标">
        <PictorialChart
          testID="pictorial-icons"
          accessibilityLabel="一天收到的消息"
          data={[
            { kind: "邮件", count: 34 },
            { kind: "提醒", count: 52 },
          ]}
          nameKey="kind"
          valueKey="count"
          icon={(row) => (row.kind === "邮件" ? "mail" : "bell")}
          unit={5}
          filled={false}
          config={{ 邮件: { label: "邮件", color: "chart-3" }, 提醒: { label: "提醒", color: "chart-1" } }}
          iconClass="size-8"
          formatValue={(value) => `${value} 条`}
        />
      </Section>
    </View>
  );
}

export const pictorialChartPage: GalleryPage = {
  id: "pictorial-chart",
  title: "象形图 PictorialChart",
  description: "用一排图标表示数量，一眼就懂。",
  Showcase,
  Content,
};
