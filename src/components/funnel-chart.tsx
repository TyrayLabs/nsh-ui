import { fontScale, Text, View } from "nsh";
import { type ChartConfig, type ChartProps, ink, named, numberAt, percent, textAt, write } from "../lib/chart";
import { inkOn } from "../lib/color";
import { Figure, font, inside, type Point, type Size, trace } from "../lib/figure";

export interface FunnelChartProps<T> extends ChartProps {
  /** 数据，一行一步，从上到下越来越少。 */
  data: T[];
  nameKey: Extract<keyof T, string>;
  valueKey: Extract<keyof T, string>;
  config?: ChartConfig;
}

/** 漏斗图：一步步走下来还剩多少，哪一步掉得最多。左边是名字，右边是比上一步留下的比例。 */
export function FunnelChart<T>(props: FunnelChartProps<T>) {
  const value = (row: T) => Math.max(0, numberAt(row, props.valueKey));
  const item = (row: T, index: number) => named(props.config, textAt(row, props.nameKey), index);
  const first = () => value(props.data[0]) || 1;
  /** 比上一步留下多少。 */
  const kept = (index: number) => (index ? value(props.data[index]) / (value(props.data[index - 1]) || 1) : 1);
  const outline = (index: number, { width, height }: Size): Point[] => {
    const tall = height / props.data.length;
    const half = (row: T | undefined, own: T) => ((row === undefined ? value(own) * 0.8 : value(row)) / first()) * (width / 2);
    const row = props.data[index];
    const [top, bottom] = [half(row, row), Math.min(half(row, row), half(props.data[index + 1], row))];
    const [y0, y1] = [tall * index + 1, tall * (index + 1) - 1];
    return [
      [width / 2 - top, y0],
      [width / 2 + top, y0],
      [width / 2 + bottom, y1],
      [width / 2 - bottom, y1],
    ];
  };
  const column = (align: string, content: (row: T, index: number) => string, class_: string) => (
    <View class="justify-around" accessibilityElementsHidden>
      <Each of={props.data} key={(row) => textAt(row, props.nameKey)}>
        {(row, i) => (
          <View class="flex-1 justify-center">
            <Text class={`text-sm ${align} ${class_}`}>{content(row(), i())}</Text>
          </View>
        )}
      </Each>
    </View>
  );
  return (
    <View testID={props.testID} class={`w-full flex-row gap-4 ${props.class ?? ""}`} style={{ minHeight: props.data.length * 44 * fontScale() }}>
      {column("text-right", (row, i) => item(row, i).label, "text-foreground")}
      <Figure
        chart={{ accessibilityLabel: props.accessibilityLabel }}
        shape="flex-1"
        enter="grow"
        data={props.data}
        tip={(row, index) => ({
          items: [
            { ...item(row, index), value: write(props, value(row)) },
            { label: "占第一步", value: percent(value(row) / first()) },
            ...(index ? [{ label: "比上一步留下", value: percent(kept(index)) }] : []),
          ],
        })}
        at={(index, { width, height }) => [width / 2, (height / props.data.length) * (index + 0.5)]}
        hit={(point, size) => {
          const index = props.data.findIndex((_, i) => inside(outline(i, size), point));
          return index < 0 ? null : index;
        }}
        draw={(pen, size, hovered) => {
          pen.font = font(600);
          pen.textAlign = "center";
          pen.textBaseline = "middle";
          props.data.forEach((row, i) => {
            const color = ink(item(row, i).color);
            const shape = outline(i, size);
            pen.globalAlpha = hovered === null || hovered === i ? 1 : 0.4;
            pen.fillStyle = color;
            trace(pen, shape, true);
            pen.fill();
            const text = write(props, value(row));
            // 太窄写不下时不写，提示里有。
            if (pen.measureText(text).width > shape[2][0] - shape[3][0] - 4) return;
            pen.fillStyle = inkOn(color);
            pen.fillText(text, size.width / 2, (shape[0][1] + shape[2][1]) / 2);
          });
          pen.globalAlpha = 1;
        }}
      />
      {column("text-left tabular-nums", (_, i) => (i ? percent(kept(i)) : "100%"), "text-muted-foreground")}
    </View>
  );
}
