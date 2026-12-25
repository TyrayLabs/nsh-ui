import { Text, View } from "nsh";
import { RadialGrid, RadialLine } from "nsh/base/plot";
import { axisText, type ChartConfig, type ChartIndicator, ChartPlot, type ChartProps, numberAt, paint, seriesOf, textAt, write } from "../lib/chart";

export interface RadarChartProps<T> extends ChartProps {
  /** 数据，一行一个方向，至少三行。 */
  data: T[];
  /** 每个方向的名字用哪个字段。 */
  nameKey: Extract<keyof T, string>;
  /** 系列的名字和颜色。最多放三个，再多就看不清了。 */
  config: ChartConfig;
  /** 最外圈是多少，默认取数据里最大的。各个方向共用一把尺子。 */
  max?: number;
  /** 分几圈，默认 4。 */
  rings?: number;
  /** 圈画成圆的，默认是多边形。 */
  circular?: boolean;
  /** 每个点画一个圆点，默认不画。 */
  dots?: boolean;
  legend?: boolean;
  indicator?: ChartIndicator;
}

/** 雷达图：几个方向上的强弱，形状越满越全面。 */
export function RadarChart<T>(props: RadarChartProps<T>) {
  const series = () => seriesOf(props.config);
  const max = () => props.max ?? Math.max(1, ...props.data.flatMap((row) => series().map((s) => numberAt(row, s.key))));
  const rings = () => Array.from({ length: props.rings ?? 4 }, (_, i) => (max() * (i + 1)) / (props.rings ?? 4));
  const reach = "76%";
  const single = () => series().length === 1;
  return (
    <ChartPlot
      chart={props}
      shape="aspect-square"
      data={props.data}
      yScale={{ type: "linear", domain: [0, max()] }}
      indicator={props.indicator}
      tip={(row) => ({ label: textAt(row, props.nameKey), items: series().map((s) => ({ ...s, value: write(props, numberAt(row, s.key)) })) })}
      legend={(props.legend ?? !single()) ? series() : undefined}
    >
      <RadialGrid rings={rings()} spokes circular={props.circular} outerRadius={reach} class="stroke-border" />
      {series().map((s) => (
        <RadialLine
          radius={(row: T) => numberAt(row, s.key)}
          closed
          outerRadius={reach}
          dot={props.dots}
          dotClass={`size-1.5 rounded-full ${paint[s.color].box}`}
          hoverDotClass={`size-2.5 rounded-full border-2 border-background ${paint[s.color].box}`}
          class={`stroke-2 ${paint[s.color].line} ${single() ? paint[s.color].wash : paint[s.color].faint}`}
        />
      ))}
      <Each of={props.data} key={(row) => textAt(row, props.nameKey)}>
        {(row, i) => {
          const angle = () => (Math.PI * 2 * i()) / props.data.length;
          const [x, y] = [() => Math.sin(angle()), () => -Math.cos(angle())];
          const away = (v: number) => (v > 0.01 ? "flex-start" : v < -0.01 ? "flex-end" : "center");
          return (
            // 没有大小的框放在圈外，文字从那里往外长。用百分比定位，图不是正方形时外面再套一个正方形。
            <View class="pointer-events-none absolute inset-0 items-center justify-center">
              <View class="aspect-square h-full max-w-full">
                <View
                  class="absolute size-0"
                  style={{ left: `${50 + 41 * x()}%`, top: `${50 + 41 * y()}%`, alignItems: away(x()), justifyContent: away(y()) }}
                >
                  <Text class={`whitespace-nowrap ${axisText}`}>{textAt(row(), props.nameKey)}</Text>
                </View>
              </View>
            </View>
          );
        }}
      </Each>
    </ChartPlot>
  );
}
