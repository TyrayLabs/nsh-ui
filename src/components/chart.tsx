import type { JSX } from "nsh";
import { fontScale, signal, Text, View } from "nsh";
import { Area, Bar, Grid, Line, Pie, Plot, PlotAxis, type PlotMotion, type Scale } from "nsh/base/plot";
import { focusRing } from "../lib/look";

/** 图表颜色，来自主题。 */
export type ChartColor = "chart-1" | "chart-2" | "chart-3" | "chart-4" | "chart-5";

/** 每个系列（饼图是每一块）的名字和颜色，键是数据里的字段名。颜色不写就按顺序取。 */
export type ChartConfig = Record<string, { label: string; color?: ChartColor }>;

const paint: Record<ChartColor, { box: string; dash: string; fill: string; wash: string; line: string }> = {
  "chart-1": { box: "bg-chart-1", dash: "border-chart-1", fill: "fill-chart-1", wash: "fill-chart-1/40", line: "stroke-chart-1" },
  "chart-2": { box: "bg-chart-2", dash: "border-chart-2", fill: "fill-chart-2", wash: "fill-chart-2/40", line: "stroke-chart-2" },
  "chart-3": { box: "bg-chart-3", dash: "border-chart-3", fill: "fill-chart-3", wash: "fill-chart-3/40", line: "stroke-chart-3" },
  "chart-4": { box: "bg-chart-4", dash: "border-chart-4", fill: "fill-chart-4", wash: "fill-chart-4/40", line: "stroke-chart-4" },
  "chart-5": { box: "bg-chart-5", dash: "border-chart-5", fill: "fill-chart-5", wash: "fill-chart-5/40", line: "stroke-chart-5" },
};
const colorAt = (index: number) => `chart-${(index % 5) + 1}` as ChartColor;

export interface ChartItem {
  /** 名字。 */
  label: string;
  color: ChartColor;
}

export interface ChartTooltipContentProps {
  /** 标题，例如月份。不写就没有。 */
  label?: string;
  /** 每个系列的名字、颜色和写好的数值。 */
  items: (ChartItem & { value: string })[];
  /** 颜色标记的样子，默认 `dot`。 */
  indicator?: "dot" | "line" | "dashed";
}

/** 悬停提示。下面几种图表已经带了；自己用 nsh/base/plot 画图时放进 `tooltipContent`。 */
export function ChartTooltipContent(props: ChartTooltipContentProps) {
  const mark = (color: ChartColor) =>
    props.indicator === "line"
      ? `w-1 self-stretch rounded-xs ${paint[color].box}`
      : props.indicator === "dashed"
        ? `w-0 self-stretch border-l-2 border-dashed ${paint[color].dash}`
        : `size-2.5 rounded-xs ${paint[color].box}`;
  return (
    <View class="min-w-32 gap-1.5 rounded-lg border border-border/50 bg-background px-2.5 py-1.5 text-xs text-foreground shadow-xl">
      <If when={props.label}>
        <Text class="font-medium">{props.label}</Text>
      </If>
      <Each of={props.items} key={(item) => item.label}>
        {(item) => (
          <View class="flex-row items-center gap-2">
            <View class={`shrink-0 ${mark(item().color)}`} />
            <Text class="flex-1 text-muted-foreground">{item().label}</Text>
            <Text class="font-mono font-medium tabular-nums">{item().value}</Text>
          </View>
        )}
      </Each>
    </View>
  );
}

/** 图例：颜色和名字。 */
export function ChartLegendContent(props: { items: ChartItem[]; class?: string }) {
  return (
    <View class={`flex-row flex-wrap items-center justify-center gap-x-4 gap-y-1 pt-3 ${props.class ?? ""}`}>
      <Each of={props.items} key={(item) => item.label}>
        {(item) => (
          <View class="flex-row items-center gap-1.5">
            <View class={`size-2 rounded-xs ${paint[item().color].box}`} />
            <Text class="text-xs text-foreground">{item().label}</Text>
          </View>
        )}
      </Each>
    </View>
  );
}

interface CommonProps<T> {
  /** 数据，一行一个点（饼图是一块）。 */
  data: T[];
  /** 系列的名字和颜色。 */
  config: ChartConfig;
  /** 读屏软件念的内容：图表画的是什么，结论是什么。 */
  accessibilityLabel: string;
  /** 显示图例，默认有多个系列时显示。 */
  legend?: boolean;
  /** 数值怎么写，默认按当前语言加千位分隔。 */
  formatValue?: (value: number) => string;
  /** 悬停提示里颜色标记的样子，默认 `dot`。 */
  indicator?: "dot" | "line" | "dashed";
  /** 追加的 class。默认宽高比 16:9，可以写 `aspect-auto h-64`。 */
  class?: string;
  testID?: string;
}

export interface CartesianChartProps<T> extends CommonProps<T> {
  /** 横轴用哪个字段。 */
  xKey: Extract<keyof T, string>;
  /** 横轴文字怎么写，默认原样显示。 */
  formatX?: (row: T) => string;
  /** 横轴最多显示几个文字，默认 12。 */
  ticks?: number;
  /** 显示纵轴的数值，默认显示。 */
  yAxis?: boolean;
}

const motion: PlotMotion = {
  appear: { duration: 600, easing: "easeOut" },
  enter: { duration: 100 },
  exit: { duration: 100 },
  pointer: { stiffness: 380, damping: 34 },
};
const box = (extra?: string) => `aspect-video w-full ${extra ?? ""}`;
const numberAt = (row: unknown, key: string) => Number((row as Record<string, unknown>)[key] ?? 0);
const write = (props: { formatValue?: (value: number) => string }, value: number) => props.formatValue?.(value) ?? value.toLocaleString();

/** 纵轴的刻度：从 0 开始（有负数时从最小值开始），约 4 格，每格是 1、2、5 的整数倍。 */
function scaleTicks(values: number[]): number[] {
  const low = values.reduce((a, b) => Math.min(a, b), 0);
  const high = values.reduce((a, b) => Math.max(a, b), 0);
  const rough = (high - low) / 4 || 1;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = power * ([1, 2, 5].find((n) => n * power >= rough) ?? 10);
  const first = Math.floor(low / step);
  const last = Math.max(first + 1, Math.ceil(high / step));
  return Array.from({ length: last - first + 1 }, (_, i) => Number(((first + i) * step).toPrecision(12)));
}

interface Series extends ChartItem {
  key: string;
}

/** 柱状、折线、面积图共用的外框：坐标轴、网格线、提示和图例。 */
function Cartesian<T>(props: {
  chart: CartesianChartProps<T>;
  stacked?: boolean;
  xScale: Scale;
  crossLine: string;
  marks: (series: Series[]) => JSX.Element;
}) {
  const chart = props.chart;
  const series = () =>
    Object.entries(chart.config).map(([key, item], i): Series => ({ key, label: item.label, color: item.color ?? colorAt(i) }));
  const ticks = () =>
    scaleTicks(
      chart.data.flatMap((row) => {
        const values = series().map((s) => numberAt(row, s.key));
        return props.stacked ? [values.reduce((a, b) => a + b, 0)] : values;
      }),
    );
  const xText = (row: T) => chart.formatX?.(row) ?? String(row[chart.xKey]);
  const yText = (value: number) => write(chart, value);
  // 指针移开后提示还在淡出，内容留着最后一行。
  const hovered = signal<number | null>(null);
  const last = signal<number | null>(null);
  const row = (): T | undefined => chart.data[last() ?? -1];
  const items = () => {
    const shown = row();
    return shown ? series().map((s) => ({ ...s, value: yText(numberAt(shown, s.key)) })) : [];
  };
  const title = () => {
    const shown = row();
    return shown && xText(shown);
  };
  const spoken = () =>
    hovered() === null || !row() ? undefined : [title(), ...items().map((item) => `${item.label} ${item.value}`)].join("，");
  return (
    <View testID={chart.testID} class={box(chart.class)}>
      <Plot
        data={chart.data}
        xScale={props.xScale}
        yScale={{ type: "linear", domain: [ticks()[0], ticks()[ticks().length - 1]] }}
        accessibilityLabel={chart.accessibilityLabel}
        accessibilityValue={{ text: spoken() }}
        appearGeneration={1}
        motion={motion}
        onHoverChange={({ index }) => {
          hovered.set(index);
          if (index !== null) last.set(index);
        }}
        crossLineClass={props.crossLine}
        tooltipPlacement="pointer"
        tooltipOffset={12}
        tooltipContent={
          <ChartTooltipContent label={title()} items={items()} indicator={chart.indicator} />
        }
        class={`flex-1 rounded-sm border border-transparent ${focusRing}`}
        // 坐标轴的文字在图外面，按文字多少留地方。
        style={{
          marginBottom: 8 + 16 * fontScale(),
          marginLeft: chart.yAxis === false ? 0 : 12 + 7 * fontScale() * Math.max(...ticks().map((t) => yText(t).length)),
        }}
      >
        <Grid y={ticks()} class="stroke-border/50" />
        {props.marks(series())}
        <PlotAxis
          ticks={Math.min(chart.ticks ?? 12, chart.data.length)}
          format={(i) => (chart.data[i] ? xText(chart.data[i]) : "")}
          labelClass="pt-2 text-xs text-muted-foreground"
        />
        <If when={chart.yAxis !== false}>
          <PlotAxis
            placement="left"
            tickValues={ticks()}
            format={yText}
            labelClass="pr-2 text-xs text-muted-foreground tabular-nums"
          />
        </If>
      </Plot>
      <If when={chart.legend ?? series().length > 1}>
        <ChartLegendContent items={series()} />
      </If>
    </View>
  );
}

export interface BarChartProps<T> extends CartesianChartProps<T> {
  /** 各系列叠在一起，默认并排。 */
  stacked?: boolean;
  /** 在柱子上方写出数值（叠在一起时写合计），默认不写。手机没有悬停，数值重要时打开。 */
  showValues?: boolean;
}

/** 柱状图。 */
export function BarChart<T>(props: BarChartProps<T>) {
  return (
    <Cartesian
      chart={props}
      stacked={props.stacked}
      xScale={{ type: "band", paddingInner: 0.2, paddingOuter: 0.1, groupPadding: 0.08, maxBandWidth: 96 }}
      crossLine="h-full w-full bg-foreground/5"
      marks={(series) =>
        series.map((s, i) => {
          const top = i === series.length - 1;
          const total = (row: T) => series.reduce((sum, one) => sum + numberAt(row, one.key), 0);
          return (
            <Bar
              value={(row: T) => numberAt(row, s.key)}
              stack={props.stacked ? "all" : undefined}
              cornerRadii={
                props.stacked && series.length > 1
                  ? { topLeft: top ? 4 : 0, topRight: top ? 4 : 0, bottomLeft: i === 0 ? 4 : 0, bottomRight: i === 0 ? 4 : 0 }
                  : 4
              }
              label={
                props.showValues && (top || !props.stacked)
                  ? (row: T) => write(props, props.stacked ? total(row) : numberAt(row, s.key))
                  : undefined
              }
              labelClass="pb-1 text-xs text-foreground tabular-nums"
              class={paint[s.color].fill}
            />
          );
        })
      }
    />
  );
}

/** 连线的方式：平滑、直线、台阶。 */
export type ChartCurve = "natural" | "linear" | "step";
const curveOf = (curve?: ChartCurve) => (curve === "step" ? "stepAfter" : (curve ?? "natural"));

export interface LineChartProps<T> extends CartesianChartProps<T> {
  /** 连线的方式，默认 `natural`。 */
  curve?: ChartCurve;
  /** 每个数据点画一个圆点，默认不画。 */
  dots?: boolean;
}

/** 折线图。 */
export function LineChart<T>(props: LineChartProps<T>) {
  return (
    <Cartesian
      chart={props}
      xScale={{ type: "point" }}
      crossLine="h-full w-px bg-border"
      marks={(series) =>
        series.map((s) => (
          <Line
            y={(row: T) => numberAt(row, s.key)}
            curve={curveOf(props.curve)}
            dot={props.dots}
            dotClass={`size-1.5 rounded-full ${paint[s.color].box}`}
            hoverDotClass={`size-2 rounded-full ${paint[s.color].box}`}
            class={`stroke-2 ${paint[s.color].line}`}
          />
        ))
      }
    />
  );
}

export interface AreaChartProps<T> extends CartesianChartProps<T> {
  /** 连线的方式，默认 `natural`。 */
  curve?: ChartCurve;
  /** 各系列叠在一起，默认各画各的。 */
  stacked?: boolean;
}

/** 面积图。 */
export function AreaChart<T>(props: AreaChartProps<T>) {
  return (
    <Cartesian
      chart={props}
      stacked={props.stacked}
      xScale={{ type: "point" }}
      crossLine="h-full w-px bg-border"
      marks={(series) =>
        series.map((s, i) => {
          const upTo = (row: T, end: number) =>
            series.slice(props.stacked ? 0 : i, end).reduce((sum, one) => sum + numberAt(row, one.key), 0);
          return (
            <Area
              y0={(row: T) => (props.stacked ? upTo(row, i) : 0)}
              y1={(row: T) => upTo(row, i + 1)}
              curve={curveOf(props.curve)}
              hoverDotClass={`size-2 rounded-full ${paint[s.color].box}`}
              class={`stroke-1 ${paint[s.color].line} ${paint[s.color].wash}`}
            />
          );
        })
      }
    />
  );
}

export interface PieChartProps<T> extends CommonProps<T> {
  /** 每一块的名字用哪个字段，它的值对应 `config` 的键。 */
  nameKey: Extract<keyof T, string>;
  /** 每一块的大小用哪个字段。 */
  valueKey: Extract<keyof T, string>;
  /** 中间留空，画成环形，默认否。 */
  donut?: boolean;
  /** 在每一块外面写出数值，默认不写。手机没有悬停，数值重要时打开。 */
  showValues?: boolean;
  /** 环形中间的内容，例如合计。 */
  children?: JSX.Element;
}

/** 饼图；`donut` 时是环形图。 */
export function PieChart<T>(props: PieChartProps<T>) {
  const items = () =>
    props.data.map((row, i) => {
      const name = String(row[props.nameKey]);
      return {
        label: props.config[name]?.label ?? name,
        color: props.config[name]?.color ?? colorAt(i),
        value: write(props, numberAt(row, props.valueKey)),
      };
    });
  const hovered = signal<number | null>(null);
  const last = signal<number | null>(null);
  const item = () => items()[last() ?? -1];
  return (
    <View testID={props.testID} class={box(props.class)}>
      <Plot
        data={props.data}
        accessibilityLabel={props.accessibilityLabel}
        accessibilityValue={{ text: hovered() === null || !item() ? undefined : `${item().label} ${item().value}` }}
        appearGeneration={1}
        motion={motion}
        onHoverChange={({ index }) => {
          hovered.set(index);
          if (index !== null) last.set(index);
        }}
        tooltipPlacement="pointer"
        tooltipOffset={12}
        tooltipContent={<ChartTooltipContent items={item() ? [item()] : []} indicator={props.indicator} />}
        class={`flex-1 rounded-sm border border-transparent ${focusRing}`}
      >
        <Pie
          value={(row: T) => numberAt(row, props.valueKey)}
          innerRadius={props.donut ? "60%" : 0}
          outerRadius={props.showValues ? "80%" : "95%"}
          padAngle={0.02}
          hoverLift={4}
          sliceClass={(_: T, i: number) => paint[items()[i]?.color ?? "chart-1"].fill}
          label={props.showValues ? (_: T, i: number) => items()[i]?.value ?? "" : undefined}
          labelClass="px-1 text-xs text-foreground tabular-nums"
          labelLineClass="stroke-border"
        />
        <If when={props.donut}>
          <View class="pointer-events-none absolute inset-0 items-center justify-center">{props.children}</View>
        </If>
      </Plot>
      <If when={props.legend ?? true}>
        <ChartLegendContent items={items()} />
      </If>
    </View>
  );
}
