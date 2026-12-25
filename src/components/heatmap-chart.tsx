import { Text, token, View } from "nsh";
import { Cell, PlotAxis } from "nsh/base/plot";
import { axisText, type ChartColor, ChartPlot, type ChartProps, ink, NameAxis, numberAt, roomBottom, roomLeft, textAt, write } from "../lib/chart";
import { mix } from "../lib/color";

export interface HeatmapChartProps<T> extends ChartProps {
  /** 数据，一行一格。 */
  data: T[];
  xKey: Extract<keyof T, string>;
  yKey: Extract<keyof T, string>;
  valueKey: Extract<keyof T, string>;
  /** 横着、竖着各有哪些，按顺序写。不写就按数据里出现的顺序。 */
  xNames?: string[];
  yNames?: string[];
  /** 数值代表什么，写在提示里，默认“数值”。 */
  valueLabel?: string;
  /** 数值最大时的颜色，默认 `chart-1`。 */
  color?: ChartColor;
  /** 数值有正有负时，写负数那头的颜色，0 是中间的灰色。 */
  negativeColor?: ChartColor;
  /** 两头颜色对应的数值，默认按数据的最小和最大。 */
  domain?: [low: number, high: number];
  /** 在格子里写出数值，默认不写。格子太小时自动不写。 */
  showValues?: boolean;
  /** 显示颜色对照条，默认显示。 */
  legend?: boolean;
}

/** 从浅到深的颜色。最浅的一头也比底色深一点，看得出有格子。 */
export const ramp = (color: ChartColor, negative?: ChartColor) => {
  const base = mix(token("muted"), token("foreground"), 0.03);
  return negative ? [ink(negative), base, ink(color)] : [base, ink(color)];
};

/** 颜色对照条：哪头大、哪头小。 */
export function RampLegend(props: { colors: string[]; low: string; high: string }) {
  return (
    <View class="flex-row items-center justify-center gap-2 pt-3">
      <Text class={`tabular-nums ${axisText}`}>{props.low}</Text>
      <View class="flex-row overflow-hidden rounded-xs">
        {Array.from({ length: 9 }, (_, i) => {
          const at = (i / 8) * (props.colors.length - 1);
          const from = Math.min(Math.floor(at), props.colors.length - 2);
          return <View class="h-2 w-4" style={{ backgroundColor: mix(props.colors[from], props.colors[from + 1], at - from) }} />;
        })}
      </View>
      <Text class={`tabular-nums ${axisText}`}>{props.high}</Text>
    </View>
  );
}

/** 热力图：两种分类交叉起来，哪一格最突出。 */
export function HeatmapChart<T>(props: HeatmapChartProps<T>) {
  const names = (own: string[] | undefined, key: string) => own ?? [...new Set(props.data.map((row) => textAt(row, key)))];
  const xNames = () => names(props.xNames, props.xKey);
  const yNames = () => names(props.yNames, props.yKey);
  const colors = () => ramp(props.color ?? "chart-1", props.negativeColor);
  const domain = (): [number, number] => {
    if (props.domain) return props.domain;
    const values = props.data.map((row) => numberAt(row, props.valueKey));
    const [low, high] = [Math.min(...values), Math.max(...values)];
    if (!props.negativeColor) return [low, high];
    const far = Math.max(Math.abs(low), Math.abs(high));
    return [-far, far];
  };
  return (
    <ChartPlot
      chart={props}
      data={props.data}
      xScale={{ type: "band", domain: xNames(), paddingInner: 0.06 }}
      yScale={{ type: "band", domain: yNames(), paddingInner: 0.06 }}
      colorScale={{ type: props.negativeColor ? "diverging" : "sequential", domain: domain(), range: colors() }}
      tip={(row) => ({
        label: `${textAt(row, props.yKey)} · ${textAt(row, props.xKey)}`,
        items: [{ label: props.valueLabel ?? "数值", value: write(props, numberAt(row, props.valueKey)) }],
      })}
      room={{ bottom: roomBottom(), left: roomLeft(yNames()) }}
      below={
        <If when={props.legend !== false}>
          <RampLegend colors={colors()} low={write(props, domain()[0])} high={write(props, domain()[1])} />
        </If>
      }
    >
      <Cell
        x={(row: T) => textAt(row, props.xKey)}
        y={(row: T) => textAt(row, props.yKey)}
        value={(row: T) => numberAt(row, props.valueKey)}
        cornerRadii={3}
        stagger={0.4}
        label={props.showValues ? (row: T) => write(props, numberAt(row, props.valueKey)) : undefined}
        labelClass="text-xs text-black tabular-nums data-dark:text-white"
        hoverCellClass="rounded-sm outline-2 outline-offset-1 outline-foreground"
      />
      <NameAxis count={xNames().length} name={(i) => xNames()[i]} />
      <PlotAxis placement="left" labelClass={`pr-2 ${axisText}`} />
    </ChartPlot>
  );
}
