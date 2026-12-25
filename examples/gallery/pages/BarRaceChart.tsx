import { cleanup, effect, signal, Text, View } from "nsh";
import { BarRaceChart, Button, type ChartConfig, Slider } from "tyray-nsh-ui";
import { dice } from "./ScatterChart";
import { type GalleryPage, Scene, SceneTitle, Section } from "./section";

const names = ["海蓝", "青竹", "落日", "雪山", "琥珀", "薄荷", "星河", "石榴", "云雀", "松果"];
/** 只给四个主角上色，超车时看得清是谁；其余是灰的。 */
const heroes: ChartConfig = Object.fromEntries(
  names.map((name) => [name, { label: name, color: ({ 雪山: "chart-1", 薄荷: "chart-2", 落日: "chart-3", 星河: "chart-4" } as const)[name] ?? "muted" }]),
);
/** 十个虚构品牌二十四年的销量。 */
const history = (() => {
  const { next } = dice(2001);
  const speed = names.map(() => 6 + next() * 26);
  const now = names.map(() => 60 + next() * 160);
  return Array.from({ length: 24 }, (_, year) => ({
    year: String(2003 + year),
    rows: names.map((name, i) => {
      // 走势慢慢变，才会有超车。
      speed[i] = Math.max(-8, speed[i] + (next() - 0.47) * 22);
      now[i] = Math.max(20, now[i] + speed[i]);
      return { name, sold: Math.round(now[i]) };
    }),
  }));
})();

function Showcase() {
  const at = signal(0);
  const playing = signal(true);
  effect(() => {
    if (!playing()) return;
    const timer = setInterval(() => {
      if (at() >= history.length - 1) playing.set(false);
      else at.update((n) => n + 1);
    }, 1000);
    cleanup(() => clearInterval(timer));
  });
  const toggle = () => {
    if (!playing() && at() >= history.length - 1) at.set(0);
    playing.update((on) => !on);
  };
  return (
    <Scene class="max-w-2xl gap-5 p-5">
      <SceneTitle title="二十四年，谁卖得最多" detail="前八名，单位是万件（编出来的数据）">
        <Button testID="race-play" variant="outline" size="sm" onPress={toggle}>
          {playing() ? "暂停" : at() >= history.length - 1 ? "再放一遍" : "播放"}
        </Button>
      </SceneTitle>
      <BarRaceChart testID="race" accessibilityLabel="十个品牌历年销量的前八名" data={history[at()].rows} nameKey="name" valueKey="sold" config={heroes} caption={history[at()].year} duration={1000} />
      <Slider
        accessibilityLabel="看哪一年"
        max={history.length - 1}
        value={at()}
        onChange={({ value }) => {
          playing.set(false);
          at.set(value as number);
        }}
      />
    </Scene>
  );
}

function Content() {
  const votes = signal([
    { name: "火锅", count: 12 },
    { name: "烧烤", count: 11 },
    { name: "日料", count: 9 },
    { name: "披萨", count: 7 },
  ]);
  const vote = (name: string) => votes.update((list) => list.map((one) => (one.name === name ? { ...one, count: one.count + 2 } : one)));
  return (
    <View class="gap-8">
      <Section title="点了就变">
        <BarRaceChart testID="race-votes" accessibilityLabel="午饭吃什么的投票" data={votes()} nameKey="name" valueKey="count" count={4} duration={400} formatValue={(value) => `${value} 票`} class="max-w-md" />
        <View class="flex-row flex-wrap gap-2">
          {["火锅", "烧烤", "日料", "披萨"].map((name) => (
            <Button variant="outline" size="sm" testID={`vote-${name}`} onPress={() => vote(name)}>{`投给${name}`}</Button>
          ))}
        </View>
        <Text class="text-sm text-muted-foreground">换一份数据就行，长度和名次自己动。</Text>
      </Section>
    </View>
  );
}

export const barRaceChartPage: GalleryPage = {
  id: "bar-race-chart",
  title: "动态排序图 BarRaceChart",
  description: "数据一刻一刻地变，条形跟着变长、超车。",
  Showcase,
  Content,
};
