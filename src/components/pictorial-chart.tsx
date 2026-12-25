import { Text, View } from "nsh";
import type { IconName } from "../icons";
import { type ChartColor, type ChartConfig, type ChartProps, named, numberAt, paint, textAt, write } from "../lib/chart";
import { Icon } from "./icon";

export interface PictorialChartProps<T> extends ChartProps {
  /** 数据，一行一排图标。 */
  data: T[];
  nameKey: Extract<keyof T, string>;
  valueKey: Extract<keyof T, string>;
  /** 用什么图标；写成函数时每行可以不一样。 */
  icon: IconName | ((row: T, index: number) => IconName);
  /** 一个图标代表多少。 */
  unit: number;
  /** 一排几个图标，默认按最大的那行算。超出数值的画成浅色。 */
  count?: number;
  /** 图标填满里面，默认填满。 */
  filled?: boolean;
  config?: ChartConfig;
  /** 每行都用这个颜色，默认 `chart-1`。要每行不同就在 `config` 里写。 */
  color?: ChartColor;
  /** 图标的大小，默认 `size-6`。 */
  iconClass?: string;
}

/** 象形图：用一排图标表示数量，不满一个的画一部分。 */
export function PictorialChart<T>(props: PictorialChartProps<T>) {
  const value = (row: T) => numberAt(row, props.valueKey);
  const count = () => props.count ?? Math.max(1, ...props.data.map((row) => Math.ceil(value(row) / props.unit)));
  const label = (row: T, index: number) => named(props.config, textAt(row, props.nameKey), index).label;
  return (
    <View
      testID={props.testID}
      accessible
      role="image"
      accessibilityLabel={`${props.accessibilityLabel}。${props.data.map((row, i) => `${label(row, i)} ${write(props, value(row))}`).join("，")}`}
      class={`w-full gap-4 ${props.class ?? ""}`}
    >
      <Each of={props.data} key={(row) => textAt(row, props.nameKey)}>
        {(row, i) => {
          const color = () => props.config?.[textAt(row(), props.nameKey)]?.color ?? props.color ?? "chart-1";
          const icon = () => (typeof props.icon === "function" ? props.icon(row(), i()) : props.icon);
          return (
            <View class="gap-1.5">
              <View class="flex-row items-baseline gap-2">
                <Text class="flex-1 text-sm text-foreground">{label(row(), i())}</Text>
                <Text class="text-sm font-medium text-foreground tabular-nums">{write(props, value(row()))}</Text>
              </View>
              {/* 每个图标自己裁：上面一层只露出该有的那一部分，换行时也对得上。 */}
              <View class="flex-row flex-wrap gap-1">
                {Array.from({ length: count() }, (_, at) => {
                  const share = () => Math.min(1, Math.max(0, value(row()) / props.unit - at));
                  return (
                    <View class="relative">
                      <Icon name={icon()} filled={props.filled !== false} class={`tint-muted-foreground/20 ${props.iconClass ?? "size-6"}`} />
                      <View class="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${share() * 100}%` }}>
                        <Icon name={icon()} filled={props.filled !== false} class={`${paint[color()].tint} ${props.iconClass ?? "size-6"}`} />
                      </View>
                    </View>
                  );
                })}
              </View>
            </View>
          );
        }}
      </Each>
    </View>
  );
}
