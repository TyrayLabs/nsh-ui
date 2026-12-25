import { computed } from "nsh";
import { Bar } from "nsh/base/plot";
import { type ChartColor, ChartPlot, type ChartProps, domainOf, ink, NameAxis, numberAt, roomBottom, roomLeft, scaleTicks, textAt, ValueAxis, write } from "../lib/chart";

export interface WaterfallChartProps<T> extends ChartProps {
  /** 数据，一行一根柱子，按发生的顺序排。 */
  data: T[];
  /** 名字、增减的数量各用哪个字段。 */
  nameKey: Extract<keyof T, string>;
  valueKey: Extract<keyof T, string>;
  /** 哪几行是小计或总计：从 0 画起，高度是到这里为止的累计，不看这一行的数值。 */
  total?: (row: T, index: number) => boolean;
  /** 增加、减少和合计的颜色，默认 `["chart-2", "chart-1", "muted"]`。 */
  colors?: [up: ChartColor, down: ChartColor, total: ChartColor];
  /** 图例的名字，默认“增加、减少、合计”。 */
  labels?: [up: string, down: string, total: string];
  /** 在柱子上写出数值，默认写。 */
  showValues?: boolean;
  legend?: boolean;
}

interface Step {
  name: string;
  from: number;
  to: number;
  change: number;
  kind: 0 | 1 | 2;
}

/** 瀑布图：一个数是怎么一步步变成另一个数的。 */
export function WaterfallChart<T>(props: WaterfallChartProps<T>) {
  const steps = computed(() => {
    let level = 0;
    return props.data.map((row, i): Step => {
      const name = textAt(row, props.nameKey);
      if (props.total?.(row, i)) return { name, from: 0, to: level, change: level, kind: 2 };
      const change = numberAt(row, props.valueKey);
      const from = level;
      level += change;
      return { name, from, to: level, change, kind: change < 0 ? 1 : 0 };
    });
  });
  const kinds = () => {
    const colors = props.colors ?? ["chart-2", "chart-1", "muted"];
    return (props.labels ?? ["增加", "减少", "合计"]).map((label, i) => ({ label, color: colors[i] }));
  };
  const signed = (step: Step) => (step.kind === 0 ? `+${write(props, step.change)}` : write(props, step.change));
  // 数值写在柱子外面，上面多留一格。
  const ticks = () => scaleTicks(steps().flatMap((step) => [step.from * 1.05, step.to * 1.05]));
  return (
    <ChartPlot
      chart={props}
      data={steps()}
      xScale={{ type: "band", paddingInner: 0.35, paddingOuter: 0.175, maxBandWidth: 72 }}
      yScale={{ type: "linear", domain: domainOf(ticks()) }}
      colorScale={{ type: "ordinal", domain: ["0", "1", "2"], range: kinds().map((kind) => ink(kind.color)) }}
      crossLine="h-full w-full bg-foreground/5"
      tip={(step) => ({
        label: step.name,
        items: [
          { ...kinds()[step.kind], value: signed(step) },
          ...(step.kind === 2 ? [] : [{ label: "累计", value: write(props, step.to) }]),
        ],
      })}
      room={{ bottom: roomBottom(), left: roomLeft(ticks().map((tick) => write(props, tick))) }}
      legend={(props.legend ?? true) ? kinds().filter((_, i) => i < 2 || props.total) : undefined}
    >
      <ValueAxis ticks={ticks()} format={(tick) => write(props, tick)} />
      <Bar
        base="from"
        value="to"
        color={(step: Step) => String(step.kind)}
        cornerRadii={3}
        stagger={0.5}
        label={props.showValues === false ? undefined : signed}
        labelClass="py-1 text-xs text-foreground tabular-nums"
      />
      <NameAxis count={steps().length} name={(i) => steps()[i].name} />
    </ChartPlot>
  );
}
