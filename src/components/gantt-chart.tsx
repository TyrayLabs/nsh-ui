import { computed, signal } from "nsh";
import { Bar, Grid, PlotAxis } from "nsh/base/plot";
import {
  axisText,
  type ChartConfig,
  ChartPlot,
  type ChartProps,
  ink,
  named,
  NameAxis,
  roomBottom,
  roomLeft,
  scaleTicks,
  seriesOf,
  textAt,
} from "../lib/chart";
import { type Moment, time, timeText, timeTicks } from "../lib/time";

export interface GanttChartProps<T> extends Omit<ChartProps, "formatValue"> {
  /** 数据，一行一个任务，从上到下排。 */
  data: T[];
  nameKey: Extract<keyof T, string>;
  /** 开始和结束用哪个字段：`Date`、`"2026-01-05"` 这样的日期，或者普通数字（毫秒数、进度等）。 */
  startKey: Extract<keyof T, string>;
  endKey: Extract<keyof T, string>;
  /** 颜色按哪个字段分，它的值对应 `config` 的键。 */
  groupKey?: Extract<keyof T, string>;
  config?: ChartConfig;
  /** 画一条“现在”的竖线。 */
  now?: Moment;
  /** 时间怎么写，默认日期写成“3/12”，数字加千位分隔。 */
  formatX?: (value: number) => string;
  legend?: boolean;
}

/** 甘特图：每件事从什么时候到什么时候。 */
export function GanttChart<T>(props: GanttChartProps<T>) {
  const tasks = computed(() =>
    props.data.map((row) => ({
      name: textAt(row, props.nameKey),
      start: time(row[props.startKey]),
      end: time(row[props.endKey]),
      group: props.groupKey ? textAt(row, props.groupKey) : "all",
    })));
  const width = signal(0);
  const dated = () => props.data.some((row) => typeof row[props.startKey] !== "number");
  const range = () => {
    const all = tasks().flatMap((task) => [task.start, task.end]);
    return [Math.min(...all), Math.max(...all)] as [number, number];
  };
  const ticks = () => {
    const [low, high] = range();
    if (!dated()) return scaleTicks([low, high], true);
    // 一格大约要 50 宽，窄的时候隔得更开。
    const most = Math.min(7, Math.max(2, Math.floor((width() || 700) / 50)));
    return timeTicks([low, high], most);
  };
  const text = (value: number) => {
    if (props.formatX) return props.formatX(value);
    if (!dated()) return value.toLocaleString();
    return timeText(value, range(), ticks()[1] - ticks()[0]);
  };
  const groups = () => (props.groupKey && props.config ? seriesOf(props.config) : [{ key: "all", label: "", color: "chart-1" as const }]);
  return (
    <ChartPlot
      chart={props}
      data={tasks()}
      xScale={{ type: "linear", domain: [Math.min(range()[0], ticks()[0]), Math.max(range()[1], ticks()[ticks().length - 1])] }}
      yScale={{ type: "band", paddingInner: 0.35, paddingOuter: 0.175, maxBandWidth: 28 }}
      colorScale={{ type: "ordinal", domain: groups().map((group) => group.key), range: groups().map((group) => ink(group.color)) }}
      crossLine="h-full w-full bg-foreground/5"
      tip={(task) => {
        const group = props.groupKey ? named(props.config, task.group, 0) : undefined;
        return {
          label: task.name,
          items: [
            ...(group ? [{ label: "类型", value: group.label }] : []),
            { label: "开始", value: text(task.start) },
            { label: "结束", value: text(task.end) },
          ],
        };
      }}
      room={{ bottom: roomBottom(), left: roomLeft(tasks().map((task) => task.name)) }}
      onSize={(size) => width.set(size.width)}
      legend={props.groupKey && (props.legend ?? true) ? groups() : undefined}
    >
      <Grid x={ticks()} y={[]} class="stroke-border/50" />
      <Bar base="start" value="end" color="group" cornerRadii={4} stagger={0.5} />
      <If when={props.now}>{(now) => <Grid x={[time(now())]} y={[]} class="stroke-foreground" style={{ strokeDasharray: "4 4" }} />}</If>
      <PlotAxis tickValues={ticks()} format={text} labelClass={`pt-2 tabular-nums ${axisText}`} />
      <NameAxis down count={tasks().length} ticks={tasks().length} name={(i) => tasks()[i].name} />
    </ChartPlot>
  );
}
