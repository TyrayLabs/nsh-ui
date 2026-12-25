import { signal, Text, View } from "nsh";
import { CandlestickChart, ToggleGroup, ToggleGroupItem } from "tyray-nsh-ui";
import { dice } from "./ScatterChart";
import { type GalleryPage, Scene, Section } from "./section";

/** 编出来的行情，周末不开盘。 */
export const quotes = (() => {
  const { bell } = dice(12);
  const list: { date: string; open: number; close: number; low: number; high: number }[] = [];
  const day = new Date(2026, 5, 1);
  let last = 128;
  while (list.length < 60) {
    day.setDate(day.getDate() + 1);
    if (day.getDay() % 6 === 0) continue;
    const open = last + bell() * 1.6;
    const close = open + bell() * 4.6 + 0.28;
    const round = (value: number) => Number(value.toFixed(2));
    list.push({
      date: `${day.getMonth() + 1}/${day.getDate()}`,
      open: round(open),
      close: round(close),
      low: round(Math.min(open, close) - Math.abs(bell()) * 2.4),
      high: round(Math.max(open, close) + Math.abs(bell()) * 2.4),
    });
    last = close;
  }
  return list;
})();

function Showcase() {
  const days = signal("60");
  const shown = () => quotes.slice(-Number(days()));
  const change = () => (shown()[shown().length - 1].close / shown()[0].open - 1) * 100;
  return (
    <Scene class="max-w-3xl gap-5 p-5">
      <View class="flex-row flex-wrap items-end gap-3">
        <View class="flex-1 basis-56 gap-1">
          <Text class="text-sm text-muted-foreground">示例股份</Text>
          <View class="flex-row items-baseline gap-2">
            <Text class="text-2xl font-semibold tracking-tight text-card-foreground tabular-nums">{quotes[quotes.length - 1].close.toFixed(2)}</Text>
            <Text class="text-sm text-muted-foreground tabular-nums">{`${days()} 天 ${change() < 0 ? "" : "+"}${change().toFixed(2)}%`}</Text>
          </View>
        </View>
        <ToggleGroup variant="outline" size="sm" spacing={0} accessibilityLabel="看多久" value={[days()]} onChange={({ value }) => value[0] && days.set(value[0])}>
          {["20", "40", "60"].map((value) => (
            <ToggleGroupItem value={value}>{`${value} 天`}</ToggleGroupItem>
          ))}
        </ToggleGroup>
      </View>
      <CandlestickChart accessibilityLabel="示例股份最近的走势" data={shown()} xKey="date" averages={[5, 10]} class="aspect-auto h-80" />
    </Scene>
  );
}

function Content() {
  return (
    <View class="gap-8">
      <Section title="红涨绿跌">
        <CandlestickChart
          testID="candles"
          accessibilityLabel="30 个交易日的走势"
          data={quotes.slice(-30)}
          xKey="date"
          class="aspect-auto h-72"
        />
      </Section>
      <Section title="绿涨红跌，三条均线">
        <CandlestickChart
          testID="candles-green"
          accessibilityLabel="60 个交易日的走势，带 5、10、20 日均线"
          data={quotes}
          xKey="date"
          rise="green"
          averages={[5, 10, 20]}
          formatValue={(value) => `$${value}`}
          class="aspect-auto h-72"
        />
      </Section>
    </View>
  );
}

export const candlestickChartPage: GalleryPage = {
  id: "candlestick-chart",
  title: "K 线图 CandlestickChart",
  description: "每天的开盘、收盘、最高和最低，可以加均线。",
  Showcase,
  Content,
};
