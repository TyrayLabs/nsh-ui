import { Area } from "nsh/base/plot";
import { type ChartConfig, ChartPlot, type ChartProps, NameAxis, numberAt, paint, roomBottom, seriesOf, sum, write } from "../lib/chart";

export interface StreamChartProps<T> extends ChartProps {
  /** 数据，一行一个时间点。 */
  data: T[];
  /** 系列的名字和颜色，从上到下叠。 */
  config: ChartConfig;
  /** 横轴用哪个字段。 */
  xKey: Extract<keyof T, string>;
  formatX?: (row: T) => string;
  /** 横轴最多显示几个文字，默认 8。 */
  ticks?: number;
  legend?: boolean;
}

/** 主题河流图：几样东西的热度此消彼长。以中线对称，只看得出粗细，所以没有纵轴；要读准数值用叠加的面积图。 */
export function StreamChart<T>(props: StreamChartProps<T>) {
  const series = () => seriesOf(props.config);
  const upTo = (row: T, end: number) => sum(series().slice(0, end).map((s) => numberAt(row, s.key)));
  const half = (row: T) => upTo(row, series().length) / 2;
  const most = () => Math.max(1, ...props.data.map(half)) * 1.04;
  const name = (index: number) => props.formatX?.(props.data[index]) ?? String(props.data[index][props.xKey]);
  return (
    <ChartPlot
      chart={props}
      data={props.data}
      xScale={{ type: "point" }}
      yScale={{ type: "linear", domain: [-most(), most()] }}
      crossLine="h-full w-px bg-foreground/40"
      tip={(row, index) => ({
        label: name(index),
        items: series().map((s) => ({ ...s, value: write(props, numberAt(row, s.key)) })),
      })}
      room={{ bottom: roomBottom() }}
      legend={(props.legend ?? true) ? series() : undefined}
    >
      {series().map((s, i) => (
        <Area
          y1={(row: T) => half(row) - upTo(row, i)}
          y0={(row: T) => half(row) - upTo(row, i + 1)}
          hoverDotClass="hidden"
          class={`stroke-background ${paint[s.color].fill}`}
        />
      ))}
      <NameAxis count={props.data.length} name={name} ticks={props.ticks ?? 8} />
    </ChartPlot>
  );
}
