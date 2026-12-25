import { Text } from "nsh";
import { Dot, Grid, Line, PlotAxis } from "nsh/base/plot";
import {
  axisText,
  type ChartConfig,
  ChartPlot,
  type ChartProps,
  domainOf,
  numberAt,
  paint,
  roomBottom,
  roomLeft,
  scaleTicks,
  seriesOf,
  sum,
  textAt,
} from "../lib/chart";

export interface ScatterChartProps<T> extends Omit<ChartProps, "formatValue"> {
  /** 数据，一行一个点。 */
  data: T[];
  /** 横轴、纵轴用哪个数字字段。 */
  xKey: Extract<keyof T, string>;
  yKey: Extract<keyof T, string>;
  /** 两条轴的名字，写在轴的一头，也写在提示里。 */
  xLabel: string;
  yLabel: string;
  /** 点的大小用哪个字段，写了就是气泡图：面积和数值成正比。 */
  sizeKey?: Extract<keyof T, string>;
  /** 大小代表什么，写在提示里。 */
  sizeLabel?: string;
  /** 气泡最小和最大的半径，默认 `[4, 28]`。 */
  sizes?: [min: number, max: number];
  /** 分组用哪个字段，它的值对应 `config` 的键，一组一种颜色。 */
  groupKey?: Extract<keyof T, string>;
  config?: ChartConfig;
  /** 每个点的名字用哪个字段，写在提示的标题里。 */
  nameKey?: Extract<keyof T, string>;
  /** 画一条趋势线（线性回归），默认不画。 */
  trend?: boolean;
  /** 数值怎么写，默认加千位分隔。 */
  formatX?: (value: number) => string;
  formatY?: (value: number) => string;
  formatSize?: (value: number) => string;
  legend?: boolean;
}

/** 散点图；写了 `sizeKey` 时是气泡图。看两个数量之间有没有关系。 */
export function ScatterChart<T>(props: ScatterChartProps<T>) {
  const at = (key: "xKey" | "yKey") => props.data.map((row) => numberAt(row, props[key]));
  // 气泡会超出最边上的刻度，多留一点。
  const ticks = (values: number[], count: number) => {
    if (!props.sizeKey) return scaleTicks(values, true, count);
    const [low, high] = [Math.min(...values), Math.max(...values)];
    const room = (high - low) * 0.08;
    return scaleTicks([low >= 0 ? Math.max(0, low - room) : low - room, high + room], true, count);
  };
  const xTicks = () => ticks(at("xKey"), 8);
  const yTicks = () => ticks(at("yKey"), 4);
  const x = (value: number) => props.formatX?.(value) ?? value.toLocaleString();
  const y = (value: number) => props.formatY?.(value) ?? value.toLocaleString();
  const groups = () => (props.groupKey && props.config ? seriesOf(props.config) : [{ key: "", label: "", color: "chart-1" as const }]);
  const groupOf = (row: T) => (props.groupKey ? textAt(row, props.groupKey) : "");
  /** 最小二乘法求出的直线的两头。 */
  const trend = () => {
    const [xs, ys] = [at("xKey"), at("yKey")];
    const [mx, my] = [sum(xs) / xs.length, sum(ys) / ys.length];
    const spread = sum(xs.map((v) => (v - mx) ** 2)) || 1;
    const slope = sum(xs.map((v, i) => (v - mx) * (ys[i] - my))) / spread;
    return [Math.min(...xs), Math.max(...xs)].map((v) => ({ x: v, y: my + slope * (v - mx) }));
  };
  return (
    <ChartPlot
      chart={props}
      data={props.data}
      x={(row: T) => numberAt(row, props.xKey)}
      xScale={{ type: "linear", domain: domainOf(xTicks()) }}
      yScale={{ type: "linear", domain: domainOf(yTicks()) }}
      tip={(row) => {
        const group = groups().find((one) => one.key === groupOf(row));
        const name = props.nameKey && textAt(row, props.nameKey);
        return {
          label: [name, group?.label].filter(Boolean).join(" · ") || undefined,
          items: [
            { label: props.xLabel, value: x(numberAt(row, props.xKey)) },
            { label: props.yLabel, value: y(numberAt(row, props.yKey)) },
            ...(props.sizeKey
              ? [{ label: props.sizeLabel ?? props.sizeKey, value: (props.formatSize ?? ((v: number) => v.toLocaleString()))(numberAt(row, props.sizeKey)) }]
              : []),
          ],
        };
      }}
      room={{ bottom: roomBottom(), left: roomLeft(yTicks().map(y)) }}
      above={<Text class={`pb-3 ${axisText}`}>{props.yLabel}</Text>}
      below={<Text class={`pt-1 text-right ${axisText}`}>{props.xLabel}</Text>}
      legend={props.groupKey && (props.legend ?? true) ? groups() : undefined}
    >
      <Grid x={xTicks()} y={yTicks()} class="stroke-border/50" />
      <If when={props.trend}>
        <Line data={trend()} x="x" y="y" curve="linear" hoverDotClass="hidden" class="stroke-muted-foreground" style={{ strokeDasharray: "5 4" }} />
      </If>
      {groups().map((group) => (
        <Dot
          value={(row: T) => (groupOf(row) === group.key ? numberAt(row, props.yKey) : Number.NaN)}
          r={props.sizeKey ? (row: T) => numberAt(row, props.sizeKey!) : 4.5}
          rScale={
            props.sizeKey
              ? { type: "sqrt", domain: [0, Math.max(...props.data.map((row) => numberAt(row, props.sizeKey!)))], range: props.sizes ?? [4, 28] }
              : undefined
          }
          inactiveOpacity={0.35}
          hoverDotClass="rounded-full outline-2 outline-offset-1 outline-foreground"
          class={`stroke-background ${paint[group.color].soft}`}
        />
      ))}
      <PlotAxis tickValues={xTicks()} format={x} labelClass={`pt-2 tabular-nums ${axisText}`} />
      <PlotAxis placement="left" tickValues={yTicks()} format={y} labelClass={`pr-2 tabular-nums ${axisText}`} />
    </ChartPlot>
  );
}
