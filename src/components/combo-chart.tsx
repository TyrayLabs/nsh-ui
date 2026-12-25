import { Bar, Line } from "nsh/base/plot";
import {
  ChartPlot,
  domainOf,
  NameAxis,
  numberAt,
  paint,
  References,
  roomBottom,
  roomLeft,
  scaleTicks,
  seriesOf,
  ValueAxis,
  write,
} from "../lib/chart";
import type { CartesianChartProps } from "../lib/cartesian";
import { type ChartCurve, curveOf } from "./line-chart";

export interface ComboChartProps<T> extends CartesianChartProps<T> {
  /** `config` 里哪些系列画成折线，其余画成柱子。 */
  lines: Extract<keyof T, string>[];
  /** 连线的方式，默认 `natural`。 */
  curve?: ChartCurve;
}

/** 柱子加折线，例如每月销量和目标。两种图共用一条纵轴，所以单位要一样；单位不同时画成两张图。 */
export function ComboChart<T>(props: ComboChartProps<T>) {
  const series = () => seriesOf(props.config);
  const line = (key: string) => (props.lines as string[]).includes(key);
  const ticks = () =>
    scaleTicks([
      ...props.data.flatMap((row) => series().map((s) => numberAt(row, s.key))),
      ...(props.references ?? []).map((one) => one.value),
    ]);
  const name = (index: number) => props.formatX?.(props.data[index]) ?? String(props.data[index][props.xKey]);
  const value = (number: number) => write(props, number);
  return (
    <ChartPlot
      chart={props}
      data={props.data}
      xScale={{ type: "band", paddingInner: 0.3, paddingOuter: 0.15, groupPadding: 0.08, maxBandWidth: 72 }}
      yScale={{ type: "linear", domain: domainOf(ticks()) }}
      crossLine="h-full w-full bg-foreground/5"
      indicator={props.indicator}
      tip={(row, index) => ({ label: name(index), items: series().map((s) => ({ ...s, value: value(numberAt(row, s.key)) })) })}
      room={{ bottom: roomBottom(), left: props.yAxis === false ? 0 : roomLeft(ticks().map(value)) }}
      legend={(props.legend ?? true) ? series() : undefined}
    >
      <ValueAxis ticks={ticks()} format={value} labels={props.yAxis !== false} />
      {series()
        .filter((s) => !line(s.key))
        .map((s) => (
          <Bar value={(row: T) => numberAt(row, s.key)} cornerRadii={4} class={paint[s.color].fill} />
        ))}
      {series()
        .filter((s) => line(s.key))
        .map((s) => (
          <Line
            y={(row: T) => numberAt(row, s.key)}
            curve={curveOf(props.curve)}
            dot
            dotClass={`size-2 rounded-full border-2 border-background ${paint[s.color].box}`}
            hoverDotClass={`size-2.5 rounded-full border-2 border-background ${paint[s.color].box}`}
            class={`stroke-2 ${paint[s.color].line}`}
          />
        ))}
      <References lines={props.references} end={props.data.length - 1} />
      <NameAxis count={props.data.length} name={name} ticks={props.ticks} />
    </ChartPlot>
  );
}
