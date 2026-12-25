import { fontScale, signal } from "nsh";
import { Area, Line, PlotLabel } from "nsh/base/plot";
import { Cartesian, type CartesianChartProps, type Place, type Series } from "../lib/cartesian";
import { type ChartColor, type ChartItem, numberAt, paint, percent, seriesOf, sum, textWidth, valueAt, write } from "../lib/chart";
import { type Moment, time } from "../lib/time";

/** 连线的方式：平滑、直线、台阶。 */
export type ChartCurve = "natural" | "linear" | "step";
export const curveOf = (curve?: ChartCurve) => (curve === "step" ? "stepAfter" : (curve ?? "natural"));

/** 横轴上的一段，涂上浅色，例如周末、活动期间。 */
export interface ChartHighlight {
  /** 从哪到哪，写横轴字段的值。 */
  from: Moment;
  to: Moment;
  label?: string;
  /** 默认是浅灰色。 */
  color?: ChartColor;
}

/** 一段数值用什么颜色。 */
export interface ChartZone {
  /** 到多少为止，最后一段不写。 */
  to?: number;
  color: ChartColor;
  /** 写在图例里的名字。 */
  label?: string;
}

/** 折线图和面积图都有的属性。 */
export interface TrendChartProps<T> extends CartesianChartProps<T> {
  /** 连线的方式，默认 `natural`。 */
  curve?: ChartCurve;
  /** 横轴按时间的远近排，间隔不一样的数据用它。横轴字段写 `Date`、`"2026-01-05"` 或毫秒数。 */
  timeAxis?: boolean;
  /** 涂浅色的几段。 */
  highlights?: ChartHighlight[];
  /** 标出最高点和最低点，只看第一个系列。 */
  extremes?: boolean;
  /** 在每条线的末尾写名字，不用图例。线不多时比图例好认。 */
  endLabels?: boolean;
}

export interface LineChartProps<T> extends TrendChartProps<T> {
  /** 每个数据点画一个圆点，默认不画。 */
  dots?: boolean;
  /** 纵轴贴着数据，不从 0 开始。变化小、离 0 远时用。 */
  fit?: boolean;
  /** 纵轴用对数，相差几百倍的数放在一起时用。数值要大于 0。 */
  log?: boolean;
  /** 上下限，画成一条浅色的带子，例如置信区间、一天里的最低和最高。 */
  range?: { low: Extract<keyof T, string>; high: Extract<keyof T, string>; label: string; color?: ChartColor };
  /** 按数值分段换颜色，从小到大写，例如空气质量。只有一个系列时用。 */
  zones?: ChartZone[];
}

/** 名字之间至少隔这么高，挤在一起的往下推。`list` 从高到低排。 */
function spread(list: { at: number }[], gap: number, bottom: number) {
  for (let i = 1; i < list.length; i++) list[i].at = Math.min(list[i].at, list[i - 1].at - gap);
  // 推出底边的再往上顶回来。
  for (let i = list.length - 1; i >= 0; i--) list[i].at = Math.max(list[i].at, i === list.length - 1 ? bottom : list[i + 1].at + gap);
}

/** 折线图和面积图共用：高亮的区间、最高最低点、线尾的名字。 */
function useTrend<T>(props: TrendChartProps<T>) {
  const height = signal(0);
  /** 上面要写字：区间的名字、最高点的数值。 */
  const headroom = () => !!props.extremes || !!props.highlights?.some((part) => part.label);
  const pinned = (series: Series[], place: Place<T>, top: (row: T, index: number) => number) => {
    const [low, high] = place.domain;
    /** 横轴上的值在哪：时间轴直接算，其余找是第几行。 */
    const where = (value: Moment) => (props.timeAxis ? time(value) : place.rows.findIndex((row) => String(row[props.xKey]) === String(value)));
    const last = place.rows.length - 1;
    const clamp = (value: number) => Math.min(place.x(last), Math.max(place.x(0), value));
    const parts = (props.highlights ?? []).flatMap((part) => {
      const [from, to] = [where(part.from), where(part.to)];
      if (!props.timeAxis && (from < 0 || to < 0)) return [];
      return clamp(from) < clamp(to) ? [{ ...part, from: clamp(from), to: clamp(to) }] : [];
    });
    const points = props.extremes
      ? (() => {
          const values = place.rows.map((row) => valueAt(row, series[0].key));
          const real = values.filter((value) => !Number.isNaN(value));
          return [Math.max(...real), Math.min(...real)].map((value, i) => {
            const at = values.indexOf(value);
            return { value, share: at / Math.max(1, last), x: place.x(at), y: place.y(value), text: `${i ? "最低" : "最高"} ${write(props, value)}`, below: i === 1 };
          });
        })()
      : [];
    const names = props.endLabels
      ? series
          .flatMap((s, i) => {
            const end = place.rows.reduce((found, row, at) => (Number.isNaN(valueAt(row, s.key)) ? found : at), -1);
            return end < 0 ? [] : [{ ...s, x: place.x(end), at: place.y(top(place.rows[end], i)) }];
          })
          .sort((a, b) => b.at - a.at)
      : [];
    spread(names, ((high - low) * 17 * fontScale()) / (height() || 240), low);
    return { parts, points, names, low, high };
  };
  type Pinned = ReturnType<typeof pinned>;
  return {
    height,
    headroom,
    pinned,
    room: () => (props.endLabels ? 14 + seriesOf(props.config).reduce((most, s) => Math.max(most, textWidth(s.label)), 0) : undefined),
    legend: () => (props.endLabels ? [] : undefined),
    under: ({ parts, low, high }: Pinned) => (
      <>
        {parts.map((part) => (
          <Area
            data={[{ x: part.from }, { x: part.to }]}
            x="x"
            y0={() => low}
            y1={() => high}
            curve="linear"
            hoverDotClass="hidden"
            class={part.color ? paint[part.color].faint : "fill-foreground/5"}
          />
        ))}
      </>
    ),
    over: ({ parts, points, names, high }: Pinned, color: (value: number) => ChartColor) => (
      <>
        {points.map((point) => (
          <Line
            data={[point]}
            x="x"
            y="y"
            dot
            dotClass={`size-2.5 rounded-full border-2 border-background ${paint[color(point.value)].box}`}
            hoverDotClass="hidden"
            class="stroke-transparent"
          />
        ))}
        <PlotLabel
          class="text-xs text-foreground"
          texts={[
            ...parts.filter((part) => part.label).map((part) => ({ text: part.label!, x: (part.from + part.to) / 2, y: high, align: "center" as const, class: "pt-1 text-muted-foreground" })),
            ...points.map((point) => ({
              text: point.text,
              x: point.x,
              y: point.y,
              // 靠着两头时往里写，不会出界，也不压着线尾的名字。
              align: point.share < 0.08 ? ("left" as const) : point.share > 0.92 ? ("right" as const) : ("center" as const),
              class: `font-medium tabular-nums ${point.below ? "pt-1.5" : "-translate-y-full pb-1.5"}`,
            })),
            ...names.map((one) => ({ text: one.label, x: one.x, y: one.at, class: `ml-2 -translate-y-1/2 border-l-2 pl-1 ${paint[one.color].dash}` })),
          ]}
        />
      </>
    ),
  };
}

/** 折线图。某一行没有数值时线到前一行为止，可以用来画“预测”接在“实际”后面。 */
export function LineChart<T>(props: LineChartProps<T>) {
  const trend = useTrend(props);
  const bounds = (row: T) => (props.range ? [valueAt(row, props.range.low), valueAt(row, props.range.high)] : []);
  const zoneLegend = (): ChartItem[] | undefined => {
    const named = (props.zones ?? []).filter((zone) => zone.label);
    return named.length ? named.map((zone) => ({ label: zone.label!, color: zone.color })) : undefined;
  };
  /** 这个数值落在哪一段，用那一段的颜色。 */
  const zoneColor = (value: number) => props.zones?.find((zone) => zone.to === undefined || value <= zone.to)?.color;
  /** 只露出这一段数值的高度，其余裁掉。纵轴有数字时，图的上下各让出半行字。 */
  const slice = (from: number, to: number, { domain: [low, high] }: Place<T>) => {
    const inset = props.yAxis === false ? 0 : 8 * fontScale();
    const at = (value: number) => (value === Infinity ? 0 : value === -Infinity ? trend.height() : inset + ((high - value) / (high - low)) * (trend.height() - inset * 2));
    return `inset(${at(to).toFixed(1)}px 0 ${(trend.height() - at(from)).toFixed(1)}px 0)`;
  };
  return (
    <Cartesian
      chart={props}
      log={props.log}
      fit={props.fit}
      timed={props.timeAxis}
      extent={(row) => [...seriesOf(props.config).map((s) => valueAt(row, s.key)), ...bounds(row)]}
      headroom={trend.headroom()}
      crossLine="h-full w-px bg-border"
      room={trend.room()}
      legend={trend.legend() ?? zoneLegend()}
      // 画线的地方不含上下各 1 的边框。
      onSize={(size) => trend.height.set(size.height - 2)}
      tint={props.zones ? (value) => zoneColor(value) ?? "muted" : undefined}
      extra={(row) => {
        const [low, high] = bounds(row);
        return props.range && low <= high ? [{ label: props.range.label, value: `${write(props, low)} – ${write(props, high)}` }] : [];
      }}
      marks={(series, place) => {
        const pinned = trend.pinned(series, place, (row, i) => valueAt(row, series[i].key));
        const line = (s: Series, color: ChartColor, clip?: string) => (
          <Line
            y={(row: T) => place.y(valueAt(row, s.key))}
            curve={curveOf(props.curve)}
            dot={props.dots}
            dotClass={`size-1.5 rounded-full ${paint[color].box}`}
            hoverDotClass={clip ? "hidden" : `size-2 rounded-full ${paint[color].box}`}
            class={`stroke-2 ${paint[color].line}`}
            style={{ strokeDasharray: props.config[s.key].dashed ? "5 4" : undefined, clipPath: clip }}
          />
        );
        const zones = props.zones ?? [];
        return (
          <>
            {trend.under(pinned)}
            {props.range ? (
              <Area
                y0={(row: T) => place.y(valueAt(row, props.range!.low))}
                y1={(row: T) => place.y(valueAt(row, props.range!.high))}
                curve={curveOf(props.curve)}
                hoverDotClass="hidden"
                class={paint[props.range.color ?? series[0].color].faint}
              />
            ) : null}
            {zones.length
              ? zones.map((zone, i) => line(series[0], zone.color, slice(i ? place.y(zones[i - 1].to ?? 0) : -Infinity, zone.to === undefined ? Infinity : place.y(zone.to), place)))
              : series.map((s) => line(s, s.color))}
            {trend.over(pinned, (value) => zoneColor(value) ?? series[0].color)}
          </>
        );
      }}
    />
  );
}

export interface AreaChartProps<T> extends TrendChartProps<T> {
  /** 各系列叠在一起，默认各画各的。 */
  stacked?: boolean;
  /** 叠在一起，并且每一行都换算成占比，加起来是 100%。 */
  percent?: boolean;
  /** 往下渐渐变淡，默认是均匀的浅色。 */
  gradient?: boolean;
}

/** 面积图。 */
export function AreaChart<T>(props: AreaChartProps<T>) {
  const trend = useTrend(props);
  const stacked = () => props.stacked || props.percent;
  return (
    <Cartesian
      chart={props}
      share={props.percent}
      timed={props.timeAxis}
      extent={stacked() ? (row) => [sum(seriesOf(props.config).map((s) => numberAt(row, s.key)))] : undefined}
      headroom={trend.headroom()}
      crossLine="h-full w-px bg-border"
      room={trend.room()}
      legend={trend.legend()}
      // 画线的地方不含上下各 1 的边框。
      onSize={(size) => trend.height.set(size.height - 2)}
      marks={(series, place) => {
        const upTo = (row: T, end: number, from = 0) => {
          const height = sum(series.slice(from, end).map((s) => numberAt(row, s.key)));
          return props.percent ? height / (sum(series.map((s) => numberAt(row, s.key))) || 1) : height;
        };
        const top = (row: T, i: number) => (stacked() ? upTo(row, i + 1) : valueAt(row, series[i].key));
        const pinned = trend.pinned(series, place, top);
        return (
          <>
            {trend.under(pinned)}
            {series.map((s, i) => (
              <Area
                y0={(row: T) => (stacked() ? upTo(row, i) : 0)}
                y1={(row: T) => top(row, i)}
                curve={curveOf(props.curve)}
                hoverDotClass={`size-2 rounded-full ${paint[s.color].box}`}
                backgroundClass={props.gradient ? `bg-linear-to-b ${paint[s.color].glow}` : undefined}
                class={`${props.gradient ? "stroke-2" : "stroke-1"} ${paint[s.color].line} ${props.gradient ? "" : paint[s.color].wash}`}
              />
            ))}
            {trend.over(pinned, () => series[0].color)}
          </>
        );
      }}
    />
  );
}
