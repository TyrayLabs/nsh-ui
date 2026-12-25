import { token } from "nsh";
import { type ChartConfig, type ChartProps, ink, named, numberAt, percent, sum, textAt, textWidth, write } from "../lib/chart";
import { around, Figure, font, type Point, polar, sector, type Size } from "../lib/figure";

export interface RoseChartProps<T> extends ChartProps {
  /** 数据，一行一瓣，最好从大到小排。 */
  data: T[];
  nameKey: Extract<keyof T, string>;
  valueKey: Extract<keyof T, string>;
  config?: ChartConfig;
  /** 中间空心的大小，占半径的份数，默认 0.18。 */
  hole?: number;
  /** 在花瓣外面写出名字，默认写，这时不显示图例。 */
  showNames?: boolean;
  legend?: boolean;
}

/** 南丁格尔玫瑰图：每一瓣角度一样，面积和数值成正比。几项差距不大时比饼图好认。 */
export function RoseChart<T>(props: RoseChartProps<T>) {
  const item = (row: T, index: number) => named(props.config, textAt(row, props.nameKey), index);
  const value = (row: T) => Math.max(0, numberAt(row, props.valueKey));
  const names = () => props.showNames !== false;
  const petals = ({ width, height }: Size) => {
    const half = Math.min(width, height) / 2 - 4;
    const reach = names() ? Math.max(half / 2, half - 14 - Math.max(0, ...props.data.map((row, i) => textWidth(item(row, i).label)))) : half;
    const hole = reach * (props.hole ?? 0.18);
    const most = Math.max(1, ...props.data.map(value));
    const turn = (Math.PI * 2) / Math.max(1, props.data.length);
    return {
      center: [width / 2, height / 2] as Point,
      hole,
      turn,
      // 面积成正比，所以半径按平方根走，把空心也算进去。
      reach: (row: T) => Math.sqrt(hole ** 2 + (reach ** 2 - hole ** 2) * (value(row) / most)),
    };
  };
  return (
    <Figure
      chart={props}
      shape="aspect-square"
      enter="grow"
      data={props.data}
      tip={(row, index) => ({
        items: [
          { ...item(row, index), value: write(props, value(row)) },
          { label: "占比", value: percent(value(row) / (sum(props.data.map(value)) || 1)) },
        ],
      })}
      legend={(props.legend ?? !names()) ? props.data.map(item) : undefined}
      at={(index, size) => {
        const { center, turn, reach } = petals(size);
        return polar(center, reach(props.data[index]) * 0.7, turn * (index + 0.5));
      }}
      hit={(point, size) => {
        const { center, hole, turn, reach } = petals(size);
        const { radius, angle } = around(center, point);
        const index = Math.min(props.data.length - 1, Math.floor(angle / turn));
        return index >= 0 && radius >= hole && radius <= reach(props.data[index]) ? index : null;
      }}
      draw={(pen, size, hovered) => {
        const { center, hole, turn, reach } = petals(size);
        pen.font = font();
        pen.textBaseline = "middle";
        props.data.forEach((row, i) => {
          const { label, color } = item(row, i);
          const outer = reach(row) + (hovered === i ? 4 : 0);
          pen.globalAlpha = hovered === null || hovered === i ? 1 : 0.4;
          pen.fillStyle = ink(color);
          sector(pen, center, hole, outer, turn * i, turn * (i + 1), 2);
          pen.fill();
          if (!names()) return;
          const angle = turn * (i + 0.5);
          const side = Math.sin(angle);
          pen.fillStyle = token("foreground");
          pen.textAlign = side > 0.2 ? "left" : side < -0.2 ? "right" : "center";
          pen.fillText(label, ...polar(center, outer + 12, angle));
        });
        pen.globalAlpha = 1;
      }}
    />
  );
}
