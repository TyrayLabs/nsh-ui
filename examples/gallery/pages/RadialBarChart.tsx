import { Text, View } from "nsh";
import { RadialBarChart } from "tyray-nsh-ui";
import { type GalleryPage, Row, Scene, Section } from "./section";

const goals = [
  { name: "活动", done: 86 },
  { name: "锻炼", done: 64 },
  { name: "站立", done: 92 },
];
const mileage = [
  { city: "上海", km: 896 },
  { city: "北京", km: 879 },
  { city: "广州", km: 675 },
  { city: "成都", km: 673 },
  { city: "武汉", km: 548 },
];

function Showcase() {
  return (
    <Scene class="max-w-lg flex-row flex-wrap items-center justify-center gap-8 p-6">
      <RadialBarChart accessibilityLabel="今天的三个运动目标" data={goals} nameKey="name" valueKey="done" max={100} sweep={360} legend={false} formatValue={(value) => `${value}%`} class="w-48" />
      <View class="gap-4">
        {goals.map((goal, i) => (
          <View class="gap-0.5">
            <View class="flex-row items-center gap-2">
              <View class={`size-2 rounded-full ${["bg-chart-1", "bg-chart-2", "bg-chart-3"][i]}`} />
              <Text class="text-sm text-muted-foreground">{goal.name}</Text>
            </View>
            <Text class="text-xl font-semibold text-card-foreground tabular-nums">{`${goal.done}%`}</Text>
          </View>
        ))}
      </View>
    </Scene>
  );
}

function Content() {
  return (
    <View class="gap-8">
      <Section title="比较多少">
        <RadialBarChart
          testID="radial"
          accessibilityLabel="五个城市的地铁里程，上海最长"
          data={mileage}
          nameKey="city"
          valueKey="km"
          formatValue={(value) => `${value} 公里`}
          class="w-80"
        />
      </Section>
      <Section title="整圈和半圈">
        <Row>
          <RadialBarChart testID="radial-full" accessibilityLabel="三个目标的完成度" data={goals} nameKey="name" valueKey="done" max={100} sweep={360} class="w-56" />
          <RadialBarChart testID="radial-half" accessibilityLabel="三个目标的完成度，半圈" data={goals} nameKey="name" valueKey="done" max={100} sweep={180} class="w-56" />
        </Row>
      </Section>
    </View>
  );
}

export const radialBarChartPage: GalleryPage = {
  id: "radial-bar-chart",
  title: "环形条形图 RadialBarChart",
  description: "一圈一条，比较多少，或者当几个目标的进度环。",
  Showcase,
  Content,
};
