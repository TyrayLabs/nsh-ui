// 柱状、折线、面积图共用的外框：坐标轴、网格线、标记线、提示、缩放和图例。
import { type JSX, linkedSignal, View } from "nsh";
import { Grid, PlotAxis, type ColorScale, type Scale } from "nsh/base/plot";
import { Slider } from "../components/slider";
import {
  axisText,
  type ChartColor,
  type ChartConfig,
  type ChartIndicator,
  type ChartItem,
  ChartPlot,
  type ChartProps,
  type ChartReference,
  type ChartTooltipItem,
  domainOf,
  NameAxis,
  percent,
  References,
  roomBottom,
  roomLeft,
  scaleTicks,
  seriesOf,
  sum,
  ValueAxis,
  valueAt,
  write,
} from "./chart";
import { time, timeText, timeTicks } from "./time";

export interface CommonProps<T> extends ChartProps {
  /** 数据，一行一个点（饼图是一块）。 */
  data: T[];
  /** 系列的名字和颜色。 */
  config: ChartConfig;
  /** 显示图例，默认有多个系列时显示。 */
  legend?: boolean;
  /** 悬停提示里颜色标记的样子，默认 `dot`。 */
  indicator?: ChartIndicator;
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
  /** 标记线：平均值、目标、警戒线，画成虚线。 */
  references?: ChartReference[];
  /** 图下面放一条两头能拖的滑块，数据多时只看一段。写 `[从第几行, 到第几行]` 是一开始看哪一段。 */
  zoom?: boolean | [from: number, to: number];
  /** 换了一批数据时改一下它，会重新播放进场动画，例如下钻到下一层。 */
  appearKey?: string | number;
}

export interface Series extends ChartItem {
  key: string;
}

/** 画线、画柱子时要知道的位置。 */
export interface Place<T> {
  rows: T[];
  /** 数值轴的两头。 */
  domain: [number, number];
  /** 数值在纵轴上的位置：普通轴就是它自己，对数轴是它的对数。 */
  y: (value: number) => number;
  /** 第几行在横轴上的位置：普通轴就是第几行，时间轴是毫秒。 */
  x: (index: number) => number;
}

/** 这几行里最小和最大的数落在哪几个 10 的几次方之间。 */
function powers(values: number[]) {
  const all = values.filter(Number.isFinite);
  const low = Math.floor(Math.min(...all));
  const high = Math.max(low + 1, Math.ceil(Math.max(...all)));
  const step = Math.ceil((high - low) / 6);
  return Array.from({ length: Math.floor((high - low) / step) + 1 }, (_, i) => low + i * step);
}

export function Cartesian<T>(props: {
  chart: CartesianChartProps<T>;
  /** 这一行最高、最低画到哪，用来定纵轴。默认是每个系列各自的数值。 */
  extent?: (row: T) => number[];
  /** 每一行按合计换算成占比。 */
  share?: boolean;
  /** 横过来：类别在左边，数值在下面。 */
  across?: boolean;
  /** 纵轴用对数。 */
  log?: boolean;
  /** 最高处上面留一点地方写字。 */
  headroom?: boolean;
  /** 纵轴贴着数据，不从 0 开始。 */
  fit?: boolean;
  /** 横轴按时间的远近排，不是一行一格。 */
  timed?: boolean;
  /** 类别轴怎么排。不写就是一行一个点，从最左到最右。 */
  scale?: Scale;
  colorScale?: ColorScale;
  /** 右边给写在图外面的文字留的地方。 */
  room?: number;
  crossLine: string;
  legend?: ChartItem[];
  /** 提示里的颜色跟着数值变，不用系列的颜色。 */
  tint?: (value: number) => ChartColor;
  /** 提示里多加的几行。 */
  extra?: (row: T) => ChartTooltipItem[];
  onSelect?: (row: T, index: number) => void;
  onSize?: (size: { width: number; height: number }) => void;
  /** 画在网格线上面、系列下面的东西。 */
  marks: (series: Series[], place: Place<T>) => JSX.Element;
}) {
  const chart = props.chart;
  const series = () => seriesOf(chart.config);
  // 缩放时只画选中的这一段。
  const count = () => chart.data.length;
  const picked = linkedSignal<[number, number]>(() => {
    const [from, to] = chart.zoom && chart.zoom !== true ? chart.zoom : [0, count() - 1];
    return [Math.max(0, from), Math.min(count() - 1, to)];
  });
  const rows = () => (chart.zoom ? chart.data.slice(picked()[0], picked()[1] + 1) : chart.data);

  const y = (value: number) => (props.log ? (value > 0 ? Math.log10(value) : Number.NaN) : value);
  const ticks = () => {
    if (props.share) return [0, 0.25, 0.5, 0.75, 1];
    const values = [
      ...rows().flatMap((row) => props.extent?.(row) ?? series().map((s) => valueAt(row, s.key))),
      ...(chart.references ?? []).map((line) => line.value),
    ]
      .map(y)
      .filter(Number.isFinite);
    if (props.log) return powers(values);
    if (props.headroom) values.push(Math.max(...values) + (Math.max(...values) - Math.min(props.fit ? Infinity : 0, ...values)) * 0.1);
    return scaleTicks(values, props.fit);
  };
  const number = (value: number) => (props.share ? percent(value) : write(chart, value));
  const tickText = (tick: number) => number(props.log ? 10 ** tick : tick);
  const values = (): Scale => ({ type: "linear", domain: domainOf(ticks()) });

  const moment = (row: T) => time(row[chart.xKey]);
  const span = (): [number, number] => [moment(rows()[0]), moment(rows()[rows().length - 1])];
  const x = (index: number) => (props.timed ? moment(rows()[index]) : index);
  /** 点从最左排到最右。用数字轴，区间、最高点这些自带位置的图形才对得上。 */
  const line = (): Scale => ({ type: "linear", domain: props.timed ? span() : rows().length > 1 ? [0, rows().length - 1] : [-1, 1] });
  const dates = () => timeTicks(span(), Math.min(chart.ticks ?? 7, 7)).filter((tick) => tick >= span()[0] && tick <= span()[1]);
  const nameOf = (row: T) =>
    chart.formatX?.(row) ?? (props.timed ? timeText(moment(row), span(), dates()[1] - dates()[0]) : String(row[chart.xKey]));
  const name = (index: number) => nameOf(rows()[index]);
  return (
    <ChartPlot
      chart={chart}
      data={rows()}
      x={props.scale ? undefined : (_: T, index: number) => x(index)}
      xScale={props.across ? values() : (props.scale ?? line())}
      yScale={props.across && props.scale ? props.scale : values()}
      colorScale={props.colorScale}
      crossLine={props.crossLine}
      indicator={chart.indicator}
      generation={chart.appearKey}
      onSize={props.onSize}
      onSelect={props.onSelect ? (index) => props.onSelect?.(rows()[index], index + (chart.zoom ? picked()[0] : 0)) : undefined}
      tip={(row, index) => {
        const all = series().flatMap((s) => {
          const value = valueAt(row, s.key);
          return Number.isNaN(value) ? [] : [{ ...s, number: value }];
        });
        const total = sum(all.map((s) => s.number)) || 1;
        return {
          label: name(index),
          items: [
            ...all.map((s) => ({ ...s, color: props.tint?.(s.number) ?? s.color, value: props.share ? `${write(chart, s.number)}（${percent(s.number / total)}）` : write(chart, s.number) })),
            ...(props.extra?.(row) ?? []),
          ],
        };
      }}
      room={{
        bottom: roomBottom(),
        right: props.room,
        left: props.across ? roomLeft(rows().map(nameOf)) : chart.yAxis === false ? 0 : roomLeft(ticks().map(tickText)),
      }}
      below={
        <If when={chart.zoom}>
          <View class="pt-2">
            <Slider
              accessibilityLabel="显示哪一段"
              max={count() - 1}
              value={picked()}
              onChange={({ value: next }) => picked.set(next as [number, number])}
            />
          </View>
        </If>
      }
      legend={props.legend ?? ((chart.legend ?? series().length > 1) ? series() : undefined)}
    >
      <ValueAxis ticks={ticks()} format={tickText} across={props.across} labels={props.across || chart.yAxis !== false} />
      <If when={props.timed}>
        <Grid x={dates()} y={[]} class="stroke-border/50" />
      </If>
      {props.marks(series(), { rows: rows(), domain: domainOf(ticks()), x, y })}
      <References lines={chart.references} end={x(rows().length - 1)} across={props.across} place={y} />
      <If
        when={props.timed}
        else={<NameAxis count={rows().length} name={name} ticks={props.across ? rows().length : chart.ticks} down={props.across} />}
      >
        <PlotAxis tickValues={dates()} format={(tick) => timeText(tick, span(), dates()[1] - dates()[0])} labelClass={`pt-2 ${axisText}`} />
      </If>
    </ChartPlot>
  );
}
