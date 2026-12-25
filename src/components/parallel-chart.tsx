import { token } from "nsh";
import { type ChartConfig, type ChartProps, domainOf, ink, numberAt, scaleTicks, seriesOf, textAt } from "../lib/chart";
import { Figure, font, type Point, type Size, trace } from "../lib/figure";

/** 平行坐标的一条轴。 */
export interface ParallelAxis<T> {
  key: Extract<keyof T, string>;
  label: string;
  /** 从多少到多少，默认按数据取整。 */
  domain?: [low: number, high: number];
  format?: (value: number) => string;
}

export interface ParallelChartProps<T> extends Omit<ChartProps, "formatValue"> {
  /** 数据，一行一条线。 */
  data: T[];
  /** 从左到右有哪些轴，每条轴有自己的单位。 */
  axes: ParallelAxis<T>[];
  nameKey?: Extract<keyof T, string>;
  /** 颜色按哪个字段分，它的值对应 `config` 的键。 */
  groupKey?: Extract<keyof T, string>;
  config?: ChartConfig;
  legend?: boolean;
}

/** 点到线段有多远。 */
function distance([x, y]: Point, [ax, ay]: Point, [bx, by]: Point) {
  const length = (bx - ax) ** 2 + (by - ay) ** 2 || 1;
  const t = Math.min(1, Math.max(0, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / length));
  return Math.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay));
}

/** 平行坐标：一次比较很多个指标，一条线是一样东西。线靠在一起的，各方面都差不多。 */
export function ParallelChart<T>(props: ParallelChartProps<T>) {
  const scales = () => props.axes.map((axis) => axis.domain ?? domainOf(scaleTicks(props.data.map((row) => numberAt(row, axis.key)), true)));
  const text = (axis: ParallelAxis<T>, value: number) => axis.format?.(value) ?? value.toLocaleString();
  const groups = () => (props.groupKey && props.config ? seriesOf(props.config) : []);
  const color = (row: T) => groups().find((group) => group.key === textAt(row, props.groupKey!))?.color ?? "chart-1";
  const frame = ({ width, height }: Size) => ({
    x: (index: number) => 32 + ((width - 64) * index) / Math.max(1, props.axes.length - 1),
    top: 44,
    bottom: height - 8,
  });
  const lines = (size: Size) => {
    const { x, top, bottom } = frame(size);
    const all = scales();
    return props.data.map((row) =>
      props.axes.map((axis, i): Point => {
        const [low, high] = all[i];
        return [x(i), bottom - ((numberAt(row, axis.key) - low) / (high - low || 1)) * (bottom - top)];
      }),
    );
  };
  return (
    <Figure
      chart={props}
      enter="wipe"
      data={props.data}
      tip={(row) => ({
        label: [props.nameKey && textAt(row, props.nameKey), groups().find((group) => group.key === textAt(row, props.groupKey!))?.label].filter(Boolean).join(" · ") || undefined,
        items: props.axes.map((axis) => ({ label: axis.label, value: text(axis, numberAt(row, axis.key)) })),
      })}
      legend={(props.legend ?? true) ? groups() : undefined}
      at={(index, size) => lines(size)[index][0]}
      hit={(point, size) => {
        let best: number | null = null;
        let near = 10;
        lines(size).forEach((line, i) => {
          for (let at = 1; at < line.length; at++) {
            const far = distance(point, line[at - 1], line[at]);
            if (far < near) [best, near] = [i, far];
          }
        });
        return best;
      }}
      draw={(pen, size, hovered) => {
        const { x, top, bottom } = frame(size);
        const all = lines(size);
        pen.lineJoin = "round";
        const draw = (index: number) => {
          pen.strokeStyle = ink(color(props.data[index]));
          pen.lineWidth = index === hovered ? 3 : 1.5;
          pen.globalAlpha = hovered === null ? 0.6 : index === hovered ? 1 : 0.12;
          trace(pen, all[index]);
          pen.stroke();
        };
        all.forEach((_, i) => i !== hovered && draw(i));
        if (hovered !== null) draw(hovered);
        pen.globalAlpha = 1;
        props.axes.forEach((axis, i) => {
          const [low, high] = scales()[i];
          pen.fillStyle = token("muted-foreground");
          pen.globalAlpha = 0.5;
          pen.fillRect(x(i) - 0.5, top, 1, bottom - top);
          pen.globalAlpha = 1;
          pen.textAlign = "center";
          pen.textBaseline = "top";
          // 在轴的正上方居中；最左、最右的放不下时往里收。
          const above = (words: string, y: number) => {
            const half = pen.measureText(words).width / 2;
            pen.fillText(words, Math.min(size.width - half, Math.max(half, x(i))), y);
          };
          pen.font = font(500);
          pen.fillStyle = token("foreground");
          above(axis.label, 0);
          pen.font = font(400, 11);
          pen.fillStyle = token("muted-foreground");
          above(text(axis, high), 20);
          pen.textAlign = i === props.axes.length - 1 ? "right" : "left";
          pen.textBaseline = "bottom";
          pen.fillText(text(axis, low), x(i) + (i === props.axes.length - 1 ? -5 : 5), bottom);
        });
      }}
    />
  );
}
