import { Text, View } from "nsh";
import { CalendarChart } from "tyray-nsh-ui";
import { dice } from "./ScatterChart";
import { type GalleryPage, Scene, Section } from "./section";

const pad = (value: number) => String(value).padStart(2, "0");
/** 2026 年每天的步数和提交次数，编出来的。 */
const year = (() => {
  const { next } = dice(99);
  const list: { date: string; commits: number; steps: number }[] = [];
  for (const day = new Date(2026, 0, 1); day.getFullYear() === 2026; day.setDate(day.getDate() + 1)) {
    const rest = day.getDay() % 6 === 0;
    const busy = 0.45 + 0.55 * Math.sin(day.getMonth() / 1.7) ** 2;
    list.push({
      date: `2026-${pad(day.getMonth() + 1)}-${pad(day.getDate())}`,
      commits: next() < (rest ? 0.7 : 0.25) ? 0 : Math.ceil(next() * 14 * busy),
      steps: Math.round((rest ? 9000 : 5200) + next() * 7000),
    });
  }
  return list;
})();
const commits = year.reduce((all, day) => all + day.commits, 0);

function Showcase() {
  return (
    <Scene class="max-w-4xl gap-4 p-5">
      <View class="flex-row items-baseline gap-2">
        <Text class="text-2xl font-semibold tracking-tight text-card-foreground tabular-nums">{commits.toLocaleString()}</Text>
        <Text class="text-sm text-muted-foreground">2026 年的提交次数</Text>
      </View>
      <CalendarChart accessibilityLabel="2026 年每天的提交次数" data={year} dateKey="date" valueKey="commits" valueLabel="提交" />
    </Scene>
  );
}

function Content() {
  return (
    <View class="gap-8">
      <Section title="三个月">
        <CalendarChart
          testID="calendar"
          accessibilityLabel="三月到五月每天的步数，周末走得多"
          data={year}
          dateKey="date"
          valueKey="steps"
          valueLabel="步数"
          start="2026-03-01"
          end="2026-05-31"
          max={16000}
          color="chart-1"
          formatValue={(value) => `${value.toLocaleString()} 步`}
        />
      </Section>
    </View>
  );
}

export const calendarChartPage: GalleryPage = {
  id: "calendar-chart",
  title: "日历图 CalendarChart",
  description: "一天一格，看哪些日子多、有没有规律。",
  Showcase,
  Content,
};
