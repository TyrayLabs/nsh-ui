import { token } from "nsh";
import { type ChartConfig, type ChartProps, ink, named, numberAt, percent, textAt, write } from "../lib/chart";
import { around, Figure, fit, font, type Point, polar, type Size } from "../lib/figure";

export interface RadialBarChartProps<T> extends ChartProps {
  /** 数据，一行一圈，从外到里排。最多六圈左右。 */
  data: T[];
  nameKey: Extract<keyof T, string>;
  valueKey: Extract<keyof T, string>;
  /** 名字的显示写法和颜色，键是名字字段的值。 */
  config?: ChartConfig;
  /** 走满一圈是多少，默认取最大的那个。写 100 就是百分比进度环。 */
  max?: number;
  /** 每圈能转多少度，默认 270，空出来的四分之一写名字；360 时不写名字，用图例。 */
  sweep?: number;
  legend?: boolean;
}

/** 环形条形图：一圈一条，也能当几个目标的进度环。 */
export function RadialBarChart<T>(props: RadialBarChartProps<T>) {
  const sweep = () => (Math.min(360, props.sweep ?? 270) * Math.PI) / 180;
  const full = () => sweep() >= Math.PI * 2 - 0.01;
  const max = () => props.max ?? Math.max(1, ...props.data.map((row) => numberAt(row, props.valueKey)));
  const item = (row: T, index: number) => named(props.config, textAt(row, props.nameKey), index);
  const rings = ({ width, height }: Size) => {
    const reach = Math.min(width, height) / 2;
    const step = (reach * 0.72) / Math.max(1, props.data.length);
    return { center: [width / 2, height / 2] as Point, thick: step * 0.68, at: (index: number) => reach - step * (index + 0.5) };
  };
  const share = (row: T) => Math.min(1, Math.max(0, numberAt(row, props.valueKey) / max()));
  return (
    <Figure
      chart={props}
      shape="aspect-square"
      enter="grow"
      data={props.data}
      tip={(row, index) => {
        const { label, color } = item(row, index);
        const value = write(props, numberAt(row, props.valueKey));
        return { items: [{ label, color, value: props.max === undefined ? value : `${value}（${percent(numberAt(row, props.valueKey) / max())}）` }] };
      }}
      legend={(props.legend ?? full()) ? props.data.map(item) : undefined}
      at={(index, size) => polar(rings(size).center, rings(size).at(index), (share(props.data[index]) * sweep()) / 2)}
      hit={(point, size) => {
        const { center, thick, at } = rings(size);
        const { radius, angle } = around(center, point);
        if (angle > sweep()) return null;
        const index = props.data.findIndex((_, i) => Math.abs(radius - at(i)) <= thick / 0.68 / 2);
        return index < 0 ? null : index;
      }}
      draw={(pen, size, hovered) => {
        const { center, thick, at } = rings(size);
        pen.lineCap = "round";
        pen.lineWidth = thick;
        // 圆头会伸出去半个粗细，两头各收一点。
        const inset = (radius: number) => (full() ? 0 : thick / 2 / radius);
        props.data.forEach((row, i) => {
          const radius = at(i);
          const start = inset(radius) - Math.PI / 2;
          const length = sweep() - inset(radius) * 2;
          pen.globalAlpha = 0.08;
          pen.strokeStyle = token("foreground");
          pen.beginPath();
          pen.arc(...center, radius, start, start + length);
          pen.stroke();
          pen.globalAlpha = hovered === null || hovered === i ? 1 : 0.35;
          pen.strokeStyle = ink(item(row, i).color);
          pen.beginPath();
          pen.arc(...center, radius, start, start + Math.max(0.001, length * share(row)));
          pen.stroke();
          pen.globalAlpha = 1;
          if (sweep() > Math.PI * 1.51) return;
          pen.font = font();
          pen.textAlign = "right";
          pen.textBaseline = "middle";
          pen.fillStyle = token("foreground");
          pen.fillText(fit(pen, item(row, i).label, size.width / 2 - 12), center[0] - 10, center[1] - radius);
        });
      }}
    />
  );
}
