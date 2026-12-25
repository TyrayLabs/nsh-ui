import { computed, token } from "nsh";
import { Treemap } from "nsh/base/plot";
import { type ChartColor, ChartPlot, type ChartProps, colorAt, ink, percent, sum, write } from "../lib/chart";
import { flatten, type TreeNode, type TreeRow } from "../lib/tree";

/** 矩形树图的一块。 */
export interface TreemapNode extends TreeNode {
  /** 涨跌或增减。写了 `changeColors` 时按它上色。 */
  change?: number;
  children?: TreemapNode[];
}

export interface TreemapChartProps extends ChartProps {
  /** 数据，可以分组：有 `children` 的是一组。 */
  data: TreemapNode[];
  /** 按 `change` 上色：负的、正的各用什么颜色，0 是灰色。适合看行情。默认按最外层的分组上色。 */
  changeColors?: [negative: ChartColor | "destructive", positive: ChartColor | "destructive"];
  /** `change` 到多少颜色最深，默认取数据里最大的。 */
  maxChange?: number;
  /** `change` 怎么写，默认 `+1.2%` 这样。 */
  formatChange?: (change: number) => string;
}

/** 矩形树图：面积代表大小，适合一次看很多项的占比。 */
export function TreemapChart(props: TreemapChartProps) {
  const rows = computed(() => flatten(props.data).map((row, id) => ({ ...row, id: String(id), under: row.parent < 0 ? "" : String(row.parent), change: (row.node as TreemapNode).change ?? 0 })));
  type Row = TreeRow & { id: string; under: string; change: number };
  const grouped = () => props.data.some((node) => node.children?.length);
  const all = () => sum(rows().filter((row) => row.parent < 0).map((row) => row.value)) || 1;
  const hue = (color: ChartColor | "destructive") => (color === "destructive" ? token("destructive") : ink(color));
  const change = (value: number) => props.formatChange?.(value) ?? `${value > 0 ? "+" : ""}${value}%`;
  const scale = () => {
    if (!props.changeColors) return { type: "ordinal" as const, domain: props.data.map((_, i) => String(i)), range: props.data.map((node, i) => ink(node.color ?? colorAt(i))) };
    const far = props.maxChange ?? Math.max(0.01, ...rows().map((row) => Math.abs(row.change)));
    const [down, up] = props.changeColors;
    return { type: "diverging" as const, domain: [-far, far] as [number, number], range: [hue(down), ink("muted"), hue(up)] };
  };
  return (
    <ChartPlot
      chart={props}
      data={rows()}
      colorScale={scale()}
      tip={(row) => ({
        label: rows()[row.parent]?.node.name,
        items: [
          { label: row.node.name, value: write(props, row.value) },
          { label: "占比", value: percent(row.value / all()) },
          ...(props.changeColors && !row.node.children ? [{ label: "变化", value: change(row.change) }] : []),
        ],
      })}
    >
      <Treemap
        id="id"
        parent="under"
        value={(row: Row) => row.value}
        paddingInner={grouped() ? [6, 1.5] : 2}
        paddingTop={grouped() ? [22, 0] : 0}
        cornerRadii={3}
        color={props.changeColors ? undefined : (row: Row) => String(row.top)}
        colorValue={props.changeColors ? "change" : undefined}
        label={(row: Row) => row.node.name}
        valueLabel={(row: Row, value) => (props.changeColors ? change(row.change) : write(props, value))}
        labelClass="px-2 py-1.5 text-xs font-medium text-black data-dark:text-white"
        valueLabelClass="font-normal tabular-nums opacity-80"
        labelPlacement={props.changeColors ? "center" : "start"}
        groupClass="fill-transparent"
        groupLabel={(row: Row) => row.node.name}
        groupLabelClass="pt-0.5 text-xs font-medium text-foreground"
        inactiveOpacity={0.55}
        hoverClass="rounded-sm outline-2 outline-foreground"
        stagger={0.4}
      />
    </ChartPlot>
  );
}
