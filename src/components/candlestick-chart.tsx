import { Bar, Line, Rule } from "nsh/base/plot";
import {
  type ChartColor,
  ChartPlot,
  type ChartProps,
  domainOf,
  NameAxis,
  paint,
  percent,
  roomBottom,
  roomLeft,
  scaleTicks,
  sum,
  ValueAxis,
  write,
} from "../lib/chart";

/** 一根 K 线：开盘、收盘、最低、最高。 */
export interface Candle {
  open: number;
  close: number;
  low: number;
  high: number;
}

export interface CandlestickChartProps<T extends Candle> extends ChartProps {
  /** 数据，一行一根，字段名固定是 `open`、`close`、`low`、`high`。 */
  data: T[];
  /** 日期用哪个字段。 */
  xKey: Extract<keyof T, string>;
  formatX?: (row: T) => string;
  /** 横轴最多显示几个日期，默认 6。 */
  ticks?: number;
  /** 上涨用什么颜色，默认 `red`（红涨绿跌）；`green` 是绿涨红跌。 */
  rise?: "red" | "green";
  /** 均线，写天数，例如 `[5, 10]`，最多 3 条。 */
  averages?: number[];
}

const red = { fill: "fill-destructive", line: "stroke-destructive" };
const green = { fill: "fill-chart-2", line: "stroke-chart-2" };
const averageColors: ChartColor[] = ["chart-4", "chart-3", "muted"];

/** K 线图。涨还是跌，提示和读屏里也会写出来，不只靠颜色。 */
export function CandlestickChart<T extends Candle>(props: CandlestickChartProps<T>) {
  const ticks = () => scaleTicks(props.data.flatMap((row) => [row.low, row.high]), true);
  const name = (index: number) => props.formatX?.(props.data[index]) ?? String(props.data[index][props.xKey]);
  const value = (number: number) => write(props, number);
  const averages = () => (props.averages ?? []).slice(0, 3).map((days, i) => ({ days, label: `MA${days}`, color: averageColors[i] }));
  const average = (days: number, index: number) =>
    index < days - 1 ? Number.NaN : sum(props.data.slice(index - days + 1, index + 1).map((row) => row.close)) / days;
  const looks = () => {
    const [up, down] = props.rise === "green" ? [green, red] : [red, green];
    return [
      { look: up, is: (row: T) => row.close >= row.open },
      { look: down, is: (row: T) => row.close < row.open },
    ];
  };
  return (
    <ChartPlot
      chart={props}
      data={props.data}
      xScale={{ type: "band", paddingInner: 0.35, paddingOuter: 0.175, maxBandWidth: 24 }}
      yScale={{ type: "linear", domain: domainOf(ticks()) }}
      crossLine="h-full w-px bg-muted-foreground/50"
      tip={(row, index) => {
        const change = (row.close - row.open) / row.open;
        return {
          label: name(index),
          items: [
            { label: "开盘", value: value(row.open) },
            { label: "收盘", value: value(row.close) },
            { label: "最低", value: value(row.low) },
            { label: "最高", value: value(row.high) },
            { label: change < 0 ? "下跌" : "上涨", value: percent(Math.abs(change)) },
            ...averages()
              .filter((one) => index >= one.days - 1)
              .map((one) => ({ ...one, value: value(Number(average(one.days, index).toFixed(2))) })),
          ],
        };
      }}
      room={{ bottom: roomBottom(), left: roomLeft(ticks().map(value)) }}
      legend={averages().length ? averages() : undefined}
    >
      <ValueAxis ticks={ticks()} format={value} />
      {looks().map(({ look, is }) => (
        <Rule base={(row: T) => (is(row) ? row.low : Number.NaN)} value={(row: T) => row.high} class={look.line} />
      ))}
      {/* 叠在一起才不会并排站；叠加时写的是高度，每行只有一种有数。 */}
      {looks().map(({ look, is }) => (
        <Bar stack="body" base={(row: T) => row.open} value={(row: T) => (is(row) ? row.close - row.open : 0)} cornerRadii={1} class={look.fill} />
      ))}
      {averages().map((one) => (
        <Line y={(_: T, i: number) => average(one.days, i)} hoverDotClass="hidden" class={`stroke-2 ${paint[one.color].line}`} />
      ))}
      <NameAxis count={props.data.length} name={name} ticks={props.ticks ?? 6} />
    </ChartPlot>
  );
}
