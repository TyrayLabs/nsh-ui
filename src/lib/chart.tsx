// 各种图表共用的部分：颜色、提示、图例、刻度和外框。
import type { JSX } from "nsh";
import { context, effect, fontScale, keymap, signal, Text, token, untracked, View } from "nsh";
import { Grid, Plot, PlotAxis, PlotLabel, type PlotMotion, type PlotProps } from "nsh/base/plot";
import { mix } from "./color";
import { focusRing } from "./look";

/** 图表颜色，来自主题。`muted` 是灰色，给“其他”这类不需要强调的。 */
export type ChartColor = "chart-1" | "chart-2" | "chart-3" | "chart-4" | "chart-5" | "muted";

/** 每个系列（饼图是每一块）的名字和颜色，键是数据里的字段名。颜色不写就按顺序取。 */
export type ChartConfig = Record<
  string,
  {
    label: string;
    color?: ChartColor;
    /** 只对柱状图有用：写了一样名字的系列叠成一摞，不同的并排站。 */
    stack?: string;
    /** 只对折线图有用：画成虚线，例如预测、去年同期。 */
    dashed?: boolean;
  }
>;

interface Paint {
  box: string;
  dash: string;
  fill: string;
  soft: string;
  wash: string;
  faint: string;
  ribbon: string;
  fade: string;
  glow: string;
  line: string;
  tint: string;
}
export const paint: Record<ChartColor, Paint> = {
  "chart-1": { box: "bg-chart-1", dash: "border-chart-1", fill: "fill-chart-1", soft: "fill-chart-1/70", wash: "fill-chart-1/40", faint: "fill-chart-1/15", ribbon: "fill-chart-1/30", fade: "from-chart-1/25 to-chart-1", glow: "from-chart-1/70 to-chart-1/5", line: "stroke-chart-1", tint: "tint-chart-1" },
  "chart-2": { box: "bg-chart-2", dash: "border-chart-2", fill: "fill-chart-2", soft: "fill-chart-2/70", wash: "fill-chart-2/40", faint: "fill-chart-2/15", ribbon: "fill-chart-2/30", fade: "from-chart-2/25 to-chart-2", glow: "from-chart-2/70 to-chart-2/5", line: "stroke-chart-2", tint: "tint-chart-2" },
  "chart-3": { box: "bg-chart-3", dash: "border-chart-3", fill: "fill-chart-3", soft: "fill-chart-3/70", wash: "fill-chart-3/40", faint: "fill-chart-3/15", ribbon: "fill-chart-3/30", fade: "from-chart-3/25 to-chart-3", glow: "from-chart-3/70 to-chart-3/5", line: "stroke-chart-3", tint: "tint-chart-3" },
  "chart-4": { box: "bg-chart-4", dash: "border-chart-4", fill: "fill-chart-4", soft: "fill-chart-4/70", wash: "fill-chart-4/40", faint: "fill-chart-4/15", ribbon: "fill-chart-4/30", fade: "from-chart-4/25 to-chart-4", glow: "from-chart-4/70 to-chart-4/5", line: "stroke-chart-4", tint: "tint-chart-4" },
  "chart-5": { box: "bg-chart-5", dash: "border-chart-5", fill: "fill-chart-5", soft: "fill-chart-5/70", wash: "fill-chart-5/40", faint: "fill-chart-5/15", ribbon: "fill-chart-5/30", fade: "from-chart-5/25 to-chart-5", glow: "from-chart-5/70 to-chart-5/5", line: "stroke-chart-5", tint: "tint-chart-5" },
  muted: {
    box: "bg-muted-foreground/50",
    dash: "border-muted-foreground/50",
    fill: "fill-muted-foreground/50",
    soft: "fill-muted-foreground/40",
    wash: "fill-muted-foreground/25",
    faint: "fill-muted-foreground/10",
    ribbon: "fill-muted-foreground/20",
    fade: "from-muted-foreground/15 to-muted-foreground/50",
    glow: "from-muted-foreground/40 to-muted-foreground/5",
    line: "stroke-muted-foreground/50",
    tint: "tint-muted-foreground",
  },
};
export const colorAt = (index: number) => `chart-${(index % 5) + 1}` as ChartColor;

/** 画在 Canvas 上时用的颜色。 */
export const ink = (color: ChartColor) => (color === "muted" ? mix(token("muted-foreground"), token("background"), 0.5) : token(color));

export interface ChartItem {
  /** 名字。 */
  label: string;
  color: ChartColor;
  /** 画成一小段虚线，和图里的虚线对上。 */
  dashed?: boolean;
}

/** 提示里的一行。没有颜色时不画标记。 */
export interface ChartTooltipItem {
  label: string;
  value: string;
  color?: ChartColor;
}

/** 提示的内容。 */
export interface ChartTip {
  label?: string;
  items: ChartTooltipItem[];
}

export type ChartIndicator = "dot" | "line" | "dashed";

export interface ChartTooltipContentProps {
  /** 标题，例如月份。不写就没有。 */
  label?: string;
  /** 每一行的名字、颜色和写好的数值。 */
  items: ChartTooltipItem[];
  /** 颜色标记的样子，默认 `dot`。 */
  indicator?: ChartIndicator;
}

/** 悬停提示。所有图表都带了；自己用 nsh/base/plot 画图时放进 `tooltipContent`。 */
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
            <If when={item().color}>{(color) => <View class={`shrink-0 ${mark(color())}`} />}</If>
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
            <View class={item().dashed ? `w-3.5 border-t-2 border-dashed ${paint[item().color].dash}` : `size-2 rounded-xs ${paint[item().color].box}`} />
            <Text class="text-xs text-foreground">{item().label}</Text>
          </View>
        )}
      </Each>
    </View>
  );
}

/** 所有图表都有的属性。 */
export interface ChartProps {
  /** 读屏软件念的内容：图表画的是什么，结论是什么。 */
  accessibilityLabel: string;
  /** 数值怎么写，默认按当前语言加千位分隔。 */
  formatValue?: (value: number) => string;
  /** 追加的 class，用来定大小，例如 `aspect-auto h-64`。 */
  class?: string;
  testID?: string;
}

export const motion: PlotMotion = {
  appear: { duration: 600, easing: "easeOut" },
  update: { duration: 400, easing: "easeInOut" },
  enter: { duration: 100 },
  exit: { duration: 100 },
  pointer: { stiffness: 380, damping: 34 },
};
export const numberAt = (row: unknown, key: string) => Number((row as Record<string, unknown>)[key] ?? 0);
/** 没有数值时是 NaN，折线到这里断开。 */
export const valueAt = (row: unknown, key: string) => {
  const value = (row as Record<string, unknown>)[key];
  return value === undefined || value === null || value === "" ? Number.NaN : Number(value);
};
export const textAt = (row: unknown, key: string) => String((row as Record<string, unknown>)[key] ?? "");
export const write = (props: { formatValue?: (value: number) => string }, value: number) => props.formatValue?.(value) ?? value.toLocaleString();
export const percent = (share: number) => `${Number((share * 100).toFixed(1))}%`;
export const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);

/** `config` 里的系列，按顺序配好颜色。 */
export const seriesOf = (config: ChartConfig) =>
  Object.entries(config).map(([key, item], i) => ({ key, label: item.label, color: item.color ?? colorAt(i), dashed: item.dashed }));
/** 数据里第 `index` 个名字对应的显示名和颜色。 */
export const named = (config: ChartConfig | undefined, name: string, index: number): ChartItem => ({
  label: config?.[name]?.label ?? name,
  color: config?.[name]?.color ?? colorAt(index),
});

/** 刻度：约 `count` 格，每格是 1、2、5 的整数倍。默认从 0 开始（有负数时从最小值开始）；`fit` 时贴着数据，不管 0。 */
export function scaleTicks(values: number[], fit = false, count = 4): number[] {
  const low = fit ? values.reduce((a, b) => Math.min(a, b), Infinity) : values.reduce((a, b) => Math.min(a, b), 0);
  const high = fit ? values.reduce((a, b) => Math.max(a, b), -Infinity) : values.reduce((a, b) => Math.max(a, b), 0);
  if (!Number.isFinite(low) || !Number.isFinite(high)) return [0, 1];
  const rough = (high - low) / count || 1;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = power * ([1, 2, 5].find((n) => n * power >= rough) ?? 10);
  const first = Math.floor(low / step);
  const last = Math.max(first + 1, Math.ceil(high / step));
  return Array.from({ length: last - first + 1 }, (_, i) => Number(((first + i) * step).toPrecision(12)));
}
export const domainOf = (ticks: number[]): [number, number] => [ticks[0], ticks[ticks.length - 1]];

/** 小号字大约占多宽：汉字按全宽算，其他按大半个字算。 */
export const textWidth = (text: string) => sum([...text].map((letter) => (letter > "⺀" ? 12 : 7))) * fontScale();
/** 坐标轴的文字在图外面，这是要留出的地方。 */
export const roomLeft = (texts: string[]) => 12 + texts.reduce((most, text) => Math.max(most, textWidth(text)), 0);
export const roomBottom = () => 8 + 16 * fontScale();

/** 当前指着哪一条，以及它的提示。指针移开后提示还在淡出，内容留着最后一条。 */
export function hovering<T>(data: () => T[], tip: (row: T, index: number) => ChartTip | undefined) {
  const hovered = signal<number | null>(null);
  const last = signal<number | null>(null);
  const shown = () => {
    const index = last();
    const row = index === null ? undefined : data()[index];
    return row === undefined ? undefined : tip(row, index!);
  };
  return {
    hovered,
    hover: (index: number | null) => {
      hovered.set(index);
      if (index !== null) last.set(index);
    },
    shown,
    /** 读屏软件念的那一条。 */
    spoken: () => {
      const content = hovered() === null ? undefined : shown();
      return content && [content.label, ...content.items.map((item) => `${item.label} ${item.value}`)].filter(Boolean).join("，");
    },
  };
}

export interface ChartPlotProps<T> extends Pick<PlotProps<T>, "x" | "xScale" | "yScale" | "colorScale" | "tooltipPlacement"> {
  chart: ChartProps;
  data: T[];
  /** 指着某一条时提示什么。 */
  tip: (row: T, index: number) => ChartTip | undefined;
  indicator?: ChartIndicator;
  crossLine?: string;
  /** 给图外面的文字留的地方。 */
  room?: { left?: number; bottom?: number; top?: number; right?: number };
  /** 默认的宽高比，`class` 能盖过它。 */
  shape?: string;
  /** 图自己（不算外面的文字）的宽高比，不写就占满剩下的地方。 */
  ratio?: number;
  legend?: ChartItem[];
  /** 图上面、图下面的内容，例如坐标轴的名字。 */
  above?: JSX.Element;
  below?: JSX.Element;
  /** 点一下，或按回车时，是哪一格。只用于类别轴。 */
  onSelect?: (index: number) => void;
  /** 变了就重新播放进场动画。 */
  generation?: string | number;
  /** 图有多大，换算粗细和位置时用。 */
  onSize?: (size: { width: number; height: number }) => void;
  children?: JSX.Element;
}

/** 图有多宽，横轴按它决定写几个字。0 是还不知道。 */
const PlotWidth = context<() => number>(() => 0);
/** 这么宽的地方，这些文字不重叠最多写几个。 */
export const roomFor = (width: number, names: string[]) =>
  width ? Math.max(2, Math.floor(width / (10 + names.reduce((most, name) => Math.max(most, textWidth(name)), 0)))) : Infinity;

/** 用 `Plot` 画的图表的外框：大小、提示、读屏、键盘焦点和图例。 */
export function ChartPlot<T>(props: ChartPlotProps<T>) {
  const hover = hovering(
    () => props.data,
    (row, index) => props.tip(row, index),
  );
  const width = signal(0);
  let bounds = { x: 0, y: 0, width: 0, height: 0 };
  const choose = (index: number | null) => index !== null && index >= 0 && index < props.data.length && props.onSelect?.(index);
  /** 点在哪一格。每一格一样宽，不用等悬停，手机上点一下就行。 */
  const at = ({ x, y }: { x: number; y: number }) => {
    const down = props.yScale?.type === "band";
    const share = down ? (y - bounds.y) / bounds.height : (x - bounds.x) / bounds.width;
    return share < 0 || share > 1 ? null : Math.min(props.data.length - 1, Math.floor(share * props.data.length));
  };
  // 用键盘走到一条后，回车就是选它。Plot 不把回车往外传，所以绑成快捷键，焦点在图上时才有效。
  const inside = signal(false);
  effect(() => {
    if (!props.onSelect || !inside() || hover.hovered() === null) return;
    keymap.bind("enter", () => choose(untracked(hover.hovered)), { forFocus: true, repeat: false });
  });
  return (
    <View
      testID={props.chart.testID}
      focusable={false}
      onFocusIn={() => inside.set(true)}
      onFocusOut={() => inside.set(false)}
      onPress={props.onSelect ? (event) => choose(event.clickCount ? at(event.position) : hover.hovered()) : undefined}
      class={`w-full ${props.shape ?? "aspect-video"} ${props.chart.class ?? ""}`}
    >
      {props.above}
      <Plot
        data={props.data}
        x={props.x}
        xScale={props.xScale}
        yScale={props.yScale}
        colorScale={props.colorScale}
        accessibilityLabel={props.chart.accessibilityLabel}
        accessibilityValue={{ text: hover.spoken() }}
        appearGeneration={props.generation ?? 1}
        motion={motion}
        onHoverChange={({ index }) => hover.hover(index)}
        crossLineClass={props.crossLine}
        tooltipPlacement={props.tooltipPlacement ?? "pointer"}
        tooltipOffset={12}
        onLayout={({ bounds: { origin, size } }) => {
          bounds = { ...origin, ...size };
          width.set(size.width);
          props.onSize?.(size);
        }}
        tooltipContent={
          <If when={hover.shown()}>
            {(tip) => <ChartTooltipContent label={tip().label} items={tip().items} indicator={props.indicator} />}
          </If>
        }
        class={`${props.ratio ? "" : "flex-1"} rounded-sm border border-transparent ${focusRing}`}
        style={{
          aspectRatio: props.ratio,
          marginLeft: props.room?.left ?? 0,
          marginBottom: props.room?.bottom ?? 0,
          marginTop: props.room?.top ?? 0,
          marginRight: props.room?.right ?? 0,
        }}
      >
        <PlotWidth.Provider value={width}>{props.children}</PlotWidth.Provider>
      </Plot>
      {props.below}
      <If when={props.legend?.length}>
        <ChartLegendContent items={props.legend ?? []} />
      </If>
    </View>
  );
}

export const axisText = "text-xs text-muted-foreground";

/** 一条轴：数值轴带网格线，类别轴写每一行的名字。 */
export function ValueAxis(props: { ticks: number[]; format: (value: number) => string; across?: boolean; labels?: boolean }) {
  return (
    <>
      <Grid x={props.across ? props.ticks : []} y={props.across ? [] : props.ticks} class="stroke-border/50" />
      <If when={props.labels !== false}>
        <PlotAxis
          placement={props.across ? "bottom" : "left"}
          tickValues={props.ticks}
          format={props.format}
          labelClass={`${props.across ? "pt-2" : "pr-2"} tabular-nums ${axisText}`}
        />
      </If>
    </>
  );
}

/** 横着时放不下就隔几个写一个。 */
export function NameAxis(props: { count: number; name: (index: number) => string; ticks?: number; down?: boolean }) {
  const width = PlotWidth();
  const most = () => (props.down ? Infinity : roomFor(width(), Array.from({ length: props.count }, (_, i) => props.name(i))));
  /** 从第一个到最后一个均匀地挑。 */
  const picked = () => {
    const many = Math.max(1, Math.floor(Math.min(props.ticks ?? 12, props.count, most())));
    return Array.from({ length: many }, (_, i) => (many === 1 ? 0 : Math.round((i * (props.count - 1)) / (many - 1))));
  };
  return (
    <PlotAxis
      placement={props.down ? "left" : "bottom"}
      tickValues={picked()}
      format={(i) => (i < props.count ? props.name(i) : "")}
      labelClass={`${props.down ? "pr-2" : "pt-2"} ${axisText}`}
    />
  );
}

/** 标记线：平均值、目标、警戒线。 */
export interface ChartReference {
  value: number;
  label: string;
}

export function References(props: { lines?: ChartReference[]; /** 写在横轴的哪里，一般是最右边。 */ end: number; across?: boolean; place?: (value: number) => number }) {
  const lines = () => (props.lines ?? []).map((line) => ({ ...line, value: props.place?.(line.value) ?? line.value }));
  return (
    <If when={lines().length > 0}>
      <Grid
        x={props.across ? lines().map((line) => line.value) : []}
        y={props.across ? [] : lines().map((line) => line.value)}
        class="stroke-foreground/60"
        style={{ strokeDasharray: "4 4" }}
      />
      <If when={!props.across}>
        <PlotLabel
          class="text-xs text-foreground"
          texts={lines().map((line) => ({ text: line.label, x: props.end, y: line.value, align: "right", class: "-translate-y-full -mt-0.5 rounded-xs bg-background/75 px-1" }))}
        />
      </If>
    </If>
  );
}
