import { type JSX, View } from "nsh";
import { Bar, Pie } from "nsh/base/plot";
import { Cartesian, type CartesianChartProps, type CommonProps, type Series } from "../lib/cartesian";
import { type ChartColor, ChartPlot, ink, named, numberAt, paint, seriesOf, sum, textWidth, write } from "../lib/chart";

export {
  type ChartColor,
  type ChartConfig,
  type ChartItem,
  ChartLegendContent,
  type ChartProps,
  type ChartReference,
  ChartTooltipContent,
  type ChartTooltipContentProps,
  type ChartTooltipItem,
} from "../lib/chart";
export type { CartesianChartProps } from "../lib/cartesian";

export interface BarChartProps<T> extends CartesianChartProps<T> {
  /** 各系列叠在一起，默认并排。只想叠其中几个，在 `config` 里给它们写一样的 `stack`。 */
  stacked?: boolean;
  /** 叠在一起，并且每一行都换算成占比，加起来是 100%。 */
  percent?: boolean;
  /** 横过来画，类别在左边。名字长或类别多时用。 */
  horizontal?: boolean;
  /** 在柱子的一头写出数值（叠在一起时写合计；一摞里有正有负时不写），默认不写。手机没有悬停，数值重要时打开。 */
  showValues?: boolean;
  /** 柱子后面画一条浅色的底，看得出离最高还差多少。有负数时不画。 */
  track?: boolean;
  /** 从浅到深的渐变，默认是实色。 */
  gradient?: boolean;
  /** 单独给某几根换颜色，返回空就用系列的颜色。只有一个系列时用。 */
  barColor?: (row: T, index: number) => ChartColor | undefined;
  /** 点一根柱子，或用方向键走到它再按回车。用来下钻、筛选。 */
  onSelect?: (row: T, index: number) => void;
}

const colors: ChartColor[] = ["chart-1", "chart-2", "chart-3", "chart-4", "chart-5", "muted"];

/** 柱状图；`horizontal` 时是条形图。 */
export function BarChart<T>(props: BarChartProps<T>) {
  /** 哪几个系列在一摞里。 */
  const piles = (series: Series[]) => {
    const all = new Map<string, Series[]>();
    for (const s of series) {
      const pile = props.stacked || props.percent ? "all" : (props.config[s.key].stack ?? s.key);
      all.set(pile, [...(all.get(pile) ?? []), s]);
    }
    return [...all.entries()];
  };
  const below = (row: T, pile: Series[]) => sum(pile.map((s) => Math.min(0, numberAt(row, s.key))));
  const above = (row: T, pile: Series[]) => sum(pile.map((s) => Math.max(0, numberAt(row, s.key))));
  const corners = (start: number, end: number) =>
    props.horizontal
      ? { topLeft: start, bottomLeft: start, topRight: end, bottomRight: end }
      : { topLeft: end, topRight: end, bottomLeft: start, bottomRight: start };
  const look = (color: ChartColor) =>
    props.gradient ? { backgroundClass: `${props.horizontal ? "bg-linear-to-r" : "bg-linear-to-t"} ${paint[color].fade}` } : { class: paint[color].fill };
  return (
    <Cartesian
      chart={props}
      extent={(row) => piles(seriesOf(props.config)).flatMap(([, pile]) => [below(row, pile), above(row, pile)])}
      share={props.percent}
      across={props.horizontal}
      scale={{ type: "band", paddingInner: 0.2, paddingOuter: 0.1, groupPadding: 0.08, maxBandWidth: props.horizontal ? 40 : 96 }}
      colorScale={props.barColor ? { type: "ordinal", domain: colors, range: colors.map(ink) } : undefined}
      room={
        props.horizontal && props.showValues && !props.percent
          ? 8 + props.data.reduce((most, row) => Math.max(most, ...piles(seriesOf(props.config)).map(([, pile]) => textWidth(write(props, above(row, pile))))), 0)
          : undefined
      }
      crossLine="h-full w-full bg-foreground/5"
      onSelect={props.onSelect}
      marks={(series, { domain: [, top] }) =>
        piles(series).map(([name, pile]) => {
          const mixed = props.data.some((row) => below(row, pile) < 0);
          // 有正有负时，从最低处往上叠：先是负的（倒着排，靠近 0 的在上），再是正的。
          const parts =
            mixed && pile.length > 1
              ? [
                  ...[...pile].reverse().filter((s) => props.data.some((row) => numberAt(row, s.key) < 0)).map((s) => ({ s, sign: -1 })),
                  ...pile.filter((s) => props.data.some((row) => numberAt(row, s.key) > 0)).map((s) => ({ s, sign: 1 })),
                ]
              : pile.map((s) => ({ s, sign: 0 }));
          const track = props.track && !mixed && !props.percent;
          return (
            <>
              {parts.map(({ s, sign }, i) => {
                const last = i === parts.length - 1;
                return (
                  <Bar
                    base={i === 0 && sign ? (row: T) => below(row, pile) : 0}
                    value={(row: T) => {
                      const value = numberAt(row, s.key);
                      if (props.percent) return value / (above(row, pile) || 1);
                      return sign ? Math.max(0, value * sign) : value;
                    }}
                    stack={parts.length > 1 || track ? name : undefined}
                    cornerRadii={parts.length > 1 || track ? corners(i === 0 ? 4 : 0, last && !track ? 4 : 0) : 4}
                    label={
                      props.showValues && !props.percent && !sign && last
                        ? (row: T) => write(props, pile.length > 1 ? above(row, pile) : numberAt(row, s.key))
                        : undefined
                    }
                    labelClass={`${props.horizontal ? "px-1.5" : "py-1"} text-xs text-foreground tabular-nums`}
                    color={props.barColor ? (row: T, at: number) => props.barColor?.(row, at) ?? s.color : undefined}
                    {...(props.barColor ? {} : look(s.color))}
                  />
                );
              })}
              {track ? <Bar stack={name} value={(row: T) => Math.max(0, top - above(row, pile))} cornerRadii={corners(0, 4)} class="fill-foreground/6" /> : null}
            </>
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
  const item = (row: T, index: number) => ({
    ...named(props.config, String(row[props.nameKey]), index),
    value: write(props, numberAt(row, props.valueKey)),
  });
  return (
    <ChartPlot
      chart={props}
      data={props.data}
      tip={(row, index) => ({ items: [item(row, index)] })}
      indicator={props.indicator}
      legend={(props.legend ?? true) ? props.data.map(item) : undefined}
    >
      <Pie
        value={(row: T) => numberAt(row, props.valueKey)}
        innerRadius={props.donut ? "60%" : 0}
        outerRadius={props.showValues ? "80%" : "95%"}
        padAngle={0.02}
        hoverLift={4}
        sliceClass={(row: T, i: number) => paint[item(row, i).color].fill}
        label={props.showValues ? (row: T, i: number) => item(row, i).value : undefined}
        labelClass="px-1 text-xs text-foreground tabular-nums"
        labelLineClass="stroke-border"
      />
      <If when={props.donut}>
        <View class="pointer-events-none absolute inset-0 items-center justify-center">{props.children}</View>
      </If>
    </ChartPlot>
  );
}
