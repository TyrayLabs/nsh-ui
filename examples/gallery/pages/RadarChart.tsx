import { signal, View } from "nsh";
import { type ChartConfig, RadarChart, ToggleGroup, ToggleGroupItem } from "tyray-nsh-ui";
import { type GalleryPage, Row, Scene, SceneTitle, Section } from "./section";

const phones = [
  { side: "拍照", a: 92, b: 74, c: 80 },
  { side: "续航", a: 68, b: 95, c: 77 },
  { side: "屏幕", a: 88, b: 80, c: 90 },
  { side: "性能", a: 95, b: 72, c: 84 },
  { side: "手感", a: 71, b: 83, c: 93 },
  { side: "价格", a: 52, b: 91, c: 70 },
];
const names: Record<string, ChartConfig[string]> = { a: { label: "旗舰版", color: "chart-1" }, b: { label: "长续航版", color: "chart-2" }, c: { label: "轻薄版", color: "chart-3" } };

function Showcase() {
  const shown = signal(["a", "b"]);
  const config = () => Object.fromEntries(shown().map((key) => [key, names[key]]));
  return (
    <Scene class="max-w-md gap-4 p-5">
      <SceneTitle title="选哪一款" detail="图形越满，越全面" />
      <ToggleGroup multiple variant="outline" size="sm" accessibilityLabel="比较哪几款" value={shown()} onChange={({ value }) => value.length && shown.set(value)}>
        {Object.entries(names).map(([key, { label }]) => (
          <ToggleGroupItem value={key}>{label}</ToggleGroupItem>
        ))}
      </ToggleGroup>
      <RadarChart accessibilityLabel="几款手机六个方面的得分" data={phones} nameKey="side" config={config()} max={100} />
    </Scene>
  );
}

function Content() {
  return (
    <View class="gap-8">
      <Section title="一个和多个">
        <Row>
          <RadarChart testID="radar-one" accessibilityLabel="一款手机的得分，性能最好" data={phones} nameKey="side" config={{ a: { label: "得分" } }} max={100} dots class="w-72" />
          <RadarChart testID="radar" accessibilityLabel="三款手机的得分" data={phones} nameKey="side" config={names} max={100} class="w-72" />
        </Row>
      </Section>
      <Section title="圆形的圈">
        <RadarChart
          testID="radar-circle"
          accessibilityLabel="两款手机的得分"
          data={phones}
          nameKey="side"
          config={{ b: names.b, c: names.c }}
          max={100}
          rings={5}
          circular
          class="w-72"
        />
      </Section>
    </View>
  );
}

export const radarChartPage: GalleryPage = {
  id: "radar-chart",
  title: "雷达图 RadarChart",
  description: "几个方向上的强弱，适合比较两三样东西。",
  Showcase,
  Content,
};
