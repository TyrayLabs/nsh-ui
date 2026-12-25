import { signal } from "nsh";
import { Line, PlotLabel } from "nsh/base/plot";
import { type ChartConfig, ChartPlot, type ChartProps, axisText, ink, paint, roomBottom, roomFor, seriesOf, textWidth, valueAt, write } from "../lib/chart";
import { inkOn } from "../lib/color";

export interface BumpChartProps<T> extends ChartProps {
  /** 数据，一行一个时间点。 */
  data: T[];
  /** 比较哪些，最多八个左右。只想突出几个时，其余写 `muted`。 */
  config: ChartConfig;
  /** 横轴用哪个字段。 */
  xKey: Extract<keyof T, string>;
  formatX?: (row: T) => string;
  /** 数据里写的已经是名次。默认写的是数量，名次由组件排，数量大的在前。 */
  ranked?: boolean;
}

/** 名次变化图（凹凸图）：谁升谁降。只看名次，差多少要看折线图。 */
export function BumpChart<T>(props: BumpChartProps<T>) {
  const series = () => seriesOf(props.config);
  const rank = (row: T, key: string) => {
    const own = valueAt(row, key);
    if (props.ranked || Number.isNaN(own)) return own;
    // 一样多时按写在 config 里的先后。
    const keys = series().map((s) => s.key);
    return 1 + keys.filter((other, i) => valueAt(row, other) > own || (valueAt(row, other) === own && i < keys.indexOf(key))).length;
  };
  const name = (index: number) => props.formatX?.(props.data[index]) ?? String(props.data[index][props.xKey]);
  const room = () => 24 + series().reduce((most, s) => Math.max(most, textWidth(s.label)), 0);
  const width = signal(0);
  /** 放不下时隔几个写一个。 */
  const every = () => Math.ceil(props.data.length / roomFor(width(), props.data.map((_, i) => name(i))));
  /** 灰的先画，突出的几条在上面。 */
  const layers = () => [...series()].sort((a, b) => Number(b.color === "muted") - Number(a.color === "muted"));
  const end = (side: "left" | "right") =>
    series().flatMap((s) => {
      const at = side === "left" ? 0 : props.data.length - 1;
      const place = rank(props.data[at], s.key);
      return Number.isNaN(place) ? [] : [{ text: s.label, x: at, y: place, align: side === "left" ? ("right" as const) : ("left" as const), class: `-translate-y-1/2 ${side === "left" ? "pr-4" : "ml-4"}` }];
    });
  return (
    <ChartPlot
      chart={props}
      data={props.data}
      xScale={{ type: "point" }}
      yScale={{ type: "linear", domain: [0.5, series().length + 0.5], reverse: true }}
      crossLine="h-full w-px bg-border"
      tip={(row, index) => ({
        label: name(index),
        items: series()
          .map((s) => ({ ...s, rank: rank(row, s.key) }))
          .filter((s) => !Number.isNaN(s.rank))
          .sort((a, b) => a.rank - b.rank)
          .map((s) => ({ ...s, value: `第 ${s.rank} 名${props.ranked ? "" : `（${write(props, valueAt(row, s.key))}）`}` })),
      })}
      onSize={(size) => width.set(size.width)}
      room={{ left: room(), right: room(), bottom: roomBottom() }}
    >
      {layers().map((s) => (
        <Line
          y={(row: T) => rank(row, s.key)}
          curve="linear"
          dot
          dotClass={`size-5 rounded-full ${s.color === "muted" ? "bg-muted" : paint[s.color].box}`}
          hoverDotClass="hidden"
          class={`${s.color === "muted" ? "stroke-2" : "stroke-3"} ${paint[s.color].line}`}
        />
      ))}
      {series().map((s) => (
        <PlotLabel
          class="text-xs font-medium tabular-nums"
          texts={props.data.flatMap((row, x) => {
            const place = rank(row, s.key);
            return Number.isNaN(place)
              ? []
              : [{ text: String(place), x, y: place, align: "center", class: `-translate-y-1/2 ${s.color === "muted" ? "text-muted-foreground" : ""}`, style: s.color === "muted" ? undefined : { color: inkOn(ink(s.color)) } }];
          })}
        />
      ))}
      <PlotLabel class="text-xs text-foreground" texts={[...end("left"), ...end("right")]} />
      {/* 两边有地方，名字可以在点的正下方居中，不用像坐标轴那样往里收。 */}
      <PlotLabel
        class={`pt-2 ${axisText}`}
        texts={props.data.flatMap((_, x) => (x % every() ? [] : [{ text: name(x), x, y: series().length + 0.5, align: "center" as const }]))}
      />
    </ChartPlot>
  );
}
