import { computed, signal } from "nsh";
import { Bar, Dot, Rule } from "nsh/base/plot";
import { type ChartColor, ChartPlot, type ChartProps, domainOf, NameAxis, paint, roomBottom, roomLeft, scaleTicks, textAt, ValueAxis, write } from "../lib/chart";

export interface BoxPlotChartProps<T> extends ChartProps {
  /** 数据，一行一个箱子。 */
  data: T[];
  /** 名字用哪个字段。 */
  nameKey: Extract<keyof T, string>;
  /** 原始数值（数组）用哪个字段，四分位数由组件算。 */
  valuesKey: Extract<keyof T, string>;
  color?: ChartColor;
}

interface Box {
  name: string;
  low: number;
  q1: number;
  median: number;
  q3: number;
  high: number;
  outliers: number[];
}

/** 从小到大排好的数里，第 `share` 份位置上的数。 */
function quantile(sorted: number[], share: number) {
  const at = (sorted.length - 1) * share;
  const [below, above] = [sorted[Math.floor(at)], sorted[Math.ceil(at)]];
  return below + (above - below) * (at - Math.floor(at));
}

/** 箱线图：一组数的中间值、集中在哪、有没有特别离谱的。须最长是箱子高度的 1.5 倍，再远的单独画成点。 */
export function BoxPlotChart<T>(props: BoxPlotChartProps<T>) {
  const boxes = computed(() =>
    props.data.map((row): Box => {
      const sorted = [...(row[props.valuesKey] as number[])].sort((a, b) => a - b);
      const [q1, median, q3] = [0.25, 0.5, 0.75].map((share) => quantile(sorted, share));
      const reach = (q3 - q1) * 1.5;
      const inside = sorted.filter((value) => value >= q1 - reach && value <= q3 + reach);
      return {
        name: textAt(row, props.nameKey),
        low: inside[0],
        q1,
        median,
        q3,
        high: inside[inside.length - 1],
        outliers: sorted.filter((value) => value < q1 - reach || value > q3 + reach),
      };
    }));
  const ticks = () => scaleTicks(boxes().flatMap((box) => [box.low, box.high, ...box.outliers]), true);
  const value = (number: number) => write(props, Number(number.toPrecision(12)));
  const color = () => paint[props.color ?? "chart-1"];
  // 横线用很粗、很短的竖线画，粗细就是它的宽度，要知道一格有多宽。
  const width = signal(0);
  const wide = () => Math.min(56, (width() / Math.max(1, props.data.length)) * 0.55);
  /** 在某个数值上画一条横线。 */
  const across = (at: (box: Box) => number, thick: number, share: number, line: string) => {
    const [low, high] = domainOf(ticks());
    const half = () => ((high - low) / 400) * thick;
    return (
      <Rule base={(box: Box) => at(box) - half()} value={(box: Box) => at(box) + half()} class={line} style={{ strokeWidth: wide() * share }} />
    );
  };
  return (
    <ChartPlot
      chart={props}
      data={boxes()}
      xScale={{ type: "band", paddingInner: 0.45, paddingOuter: 0.225, maxBandWidth: 56 }}
      yScale={{ type: "linear", domain: domainOf(ticks()) }}
      crossLine="h-full w-full bg-foreground/5"
      tip={(box) => ({
        label: box.name,
        items: [
          { label: "上限", value: value(box.high) },
          { label: "上四分位", value: value(box.q3) },
          { label: "中位数", value: value(box.median) },
          { label: "下四分位", value: value(box.q1) },
          { label: "下限", value: value(box.low) },
          ...(box.outliers.length ? [{ label: "离群", value: box.outliers.map(value).join("、") }] : []),
        ],
      })}
      room={{ bottom: roomBottom(), left: roomLeft(ticks().map(value)) }}
      onSize={(size) => width.set(size.width)}
    >
      <ValueAxis ticks={ticks()} format={value} />
      <Rule base="low" value="q1" class={color().line} />
      <Rule base="q3" value="high" class={color().line} />
      <Bar base="q1" value="q3" cornerRadii={3} class={color().wash} />
      {across((box) => box.median, 1.4, 1, color().line)}
      {across((box) => box.low, 0.7, 0.5, color().line)}
      {across((box) => box.high, 0.7, 0.5, color().line)}
      <Each of={Array.from({ length: Math.max(0, ...boxes().map((box) => box.outliers.length)) }, (_, i) => i)}>
        {(i) => <Dot value={(box: Box) => box.outliers[i()] ?? Number.NaN} r={2.5} hoverDotClass="hidden" class={`fill-transparent ${color().line}`} />}
      </Each>
      <NameAxis count={boxes().length} name={(i) => boxes()[i].name} />
    </ChartPlot>
  );
}
