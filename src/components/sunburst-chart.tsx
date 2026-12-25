import { computed, type JSX, token, View } from "nsh";
import { type ChartProps, colorAt, ink, percent, sum, write } from "../lib/chart";
import { inkOn, mix } from "../lib/color";
import { around, Figure, fit, font, type Point, polar, sector, type Size } from "../lib/figure";
import { flatten, pathTo, type TreeNode, type TreeRow } from "../lib/tree";

export interface SunburstChartProps extends ChartProps {
  /** 数据，最外层的节点在最里面一圈，往外是它们的下级。 */
  data: TreeNode[];
  /** 中间空心的大小，占半径的份数，默认 0.28。 */
  hole?: number;
  /** 空心里的内容，例如合计。 */
  children?: JSX.Element;
}

/** 旭日图：一圈是一层，看得出每一层各占多少、属于谁。 */
export function SunburstChart(props: SunburstChartProps) {
  const rows = computed(() => flatten(props.data));
  const all = () => sum(rows().filter((row) => row.parent < 0).map((row) => row.value)) || 1;
  /** 每一块从哪个角度到哪个角度，和 `rows` 一一对应。 */
  const spans = computed(() => {
    const list = rows();
    const next = new Map<number, number>();
    const result: [start: number, end: number][] = [];
    list.forEach((row, i) => {
      const start = next.get(row.parent) ?? (row.parent < 0 ? 0 : result[row.parent][0]);
      const end = start + (row.value / all()) * Math.PI * 2;
      next.set(row.parent, end);
      result[i] = [start, end];
    });
    return result;
  });
  const rings = ({ width, height }: Size) => {
    const reach = Math.min(width, height) / 2 - 2;
    const hole = reach * (props.hole ?? 0.28);
    const thick = (reach - hole) / (1 + Math.max(0, ...rows().map((row) => row.depth)));
    return { center: [width / 2, height / 2] as Point, hole, thick };
  };
  /** 越往外越浅，还是同一个色。 */
  const color = (row: TreeRow) => mix(ink(props.data[row.top].color ?? colorAt(row.top)), token("background"), Math.min(0.72, row.depth * 0.28));
  return (
    <Figure
      chart={props}
      shape="aspect-square"
      enter="grow"
      data={rows()}
      tip={(row, index) => ({
        label: row.depth ? pathTo(rows(), index).slice(0, -1).map((at) => rows()[at].node.name).join(" / ") : undefined,
        items: [
          { label: row.node.name, value: write(props, row.value) },
          { label: "占比", value: percent(row.value / all()) },
        ],
      })}
      at={(index, size) => {
        const { center, hole, thick } = rings(size);
        const [start, end] = spans()[index];
        return polar(center, hole + thick * (rows()[index].depth + 0.5), (start + end) / 2);
      }}
      hit={(point, size) => {
        const { center, hole, thick } = rings(size);
        const { radius, angle } = around(center, point);
        const depth = Math.floor((radius - hole) / thick);
        const where = spans();
        const index = rows().findIndex((row, i) => row.depth === depth && angle >= where[i][0] && angle < where[i][1]);
        return index < 0 ? null : index;
      }}
      draw={(pen, size, hovered) => {
        const { center, hole, thick } = rings(size);
        const where = spans();
        const list = rows();
        // 指着一块时，它和它的上级都亮着，其余变淡。
        const lit = hovered === null ? null : new Set(pathTo(list, hovered));
        pen.font = font(500, 11);
        pen.textAlign = "center";
        pen.textBaseline = "middle";
        list.forEach((row, i) => {
          const [start, end] = where[i];
          const inner = hole + thick * row.depth;
          const fill = color(row);
          pen.globalAlpha = !lit || lit.has(i) ? 1 : 0.35;
          pen.fillStyle = fill;
          sector(pen, center, inner + 1, inner + thick - 1, start, end, 2);
          pen.fill();
          const middle = (start + end) / 2;
          const radius = inner + thick / 2;
          // 字顺着半径写，左半边翻过来，免得倒着。
          if ((end - start) * radius < 14) return;
          const left = middle > Math.PI;
          pen.save();
          pen.translate(...polar(center, radius, middle));
          pen.rotate(middle + (left ? Math.PI / 2 : -Math.PI / 2));
          pen.fillStyle = inkOn(fill);
          pen.fillText(fit(pen, row.node.name, thick - 10), 0, 0);
          pen.restore();
        });
        pen.globalAlpha = 1;
      }}
    >
      <View class="pointer-events-none absolute inset-0 items-center justify-center">{props.children}</View>
    </Figure>
  );
}
