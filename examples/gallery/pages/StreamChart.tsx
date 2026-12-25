import { View } from "nsh";
import { type ChartConfig, StreamChart } from "nsh-ui";
import { type GalleryPage, Scene, SceneTitle, Section } from "./section";

export const topics: ChartConfig = {
  camping: { label: "露营" },
  city: { label: "城市漫步" },
  ski: { label: "滑雪", color: "chart-3" },
  island: { label: "海岛", color: "chart-4" },
};
/** 一年里某个月份最热的一座小山。 */
const hill = (month: number, peak: number, width: number, height: number) => {
  const far = Math.min(Math.abs(month - peak), 12 - Math.abs(month - peak));
  return height * Math.exp(-((far / width) ** 2));
};
export const heat = Array.from({ length: 36 }, (_, i) => {
  const month = i / 3;
  return {
    when: `${Math.floor(month) + 1} 月`,
    camping: Math.round(12 + hill(month, 4, 1.8, 70) + hill(month, 9, 1.4, 46)),
    city: Math.round(16 + hill(month, 2.6, 2, 34) + hill(month, 10, 2.2, 62)),
    ski: Math.round(4 + hill(month, 0.4, 1.8, 82)),
    island: Math.round(10 + hill(month, 6.8, 1.8, 88) + hill(month, 1, 0.9, 30)),
  };
});

function Showcase() {
  return (
    <Scene class="max-w-3xl gap-5 p-5">
      <SceneTitle title="一年里大家在搜什么" detail="越宽的地方，搜的人越多" />
      <StreamChart
        accessibilityLabel="四个旅行话题一年的热度：冬天滑雪，春天露营，夏天海岛，秋天城市漫步"
        data={heat}
        xKey="when"
        config={topics}
        ticks={12}
        class="aspect-auto h-72"
      />
    </Scene>
  );
}

function Content() {
  return (
    <View class="gap-8">
      <Section title="基础">
        <StreamChart
          testID="stream"
          accessibilityLabel="四个旅行话题一年的热度"
          data={heat}
          xKey="when"
          config={topics}
          formatValue={(value) => `${value} 万次`}
          class="aspect-auto h-64"
        />
      </Section>
      <Section title="两个系列">
        <StreamChart
          testID="stream-two"
          accessibilityLabel="滑雪和海岛的热度正好错开"
          data={heat}
          xKey="when"
          config={{ ski: topics.ski, island: topics.island }}
          class="aspect-auto h-48"
        />
      </Section>
    </View>
  );
}

export const streamChartPage: GalleryPage = {
  id: "stream-chart",
  title: "主题河流图 StreamChart",
  description: "几个话题的热度怎么此消彼长。",
  Showcase,
  Content,
};
