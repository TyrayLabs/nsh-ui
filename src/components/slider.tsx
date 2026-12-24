import { split, View } from "nsh";
import { Slider as BaseSlider, type SliderProps as BaseSliderProps } from "nsh/base";
import { joinField } from "../lib/field-scope";

export type SliderProps = Omit<
  BaseSliderProps,
  | "children"
  | "trackClass"
  | "trackStyle"
  | "indicatorClass"
  | "indicatorStyle"
  | "rangeClass"
  | "rangeStyle"
  | "thumbClass"
  | "thumbStyle"
>;

/** 滑块。值是一个数，或 `[开始, 结束]` 两个数的范围；没给 `value` 时自己保存。竖向时高度跟随外层，至少 160。 */
export function Slider(props: SliderProps) {
  const [own, rest] = split(props, ["disabled", "accessibilityLabel", "accessibilityDescribedBy", "class"]);
  const field = joinField(own);
  // axis 只在创建时读取，nsh/base 也是这样。
  const vertical = props.axis === "vertical";
  return (
    <View class={`${vertical ? "h-full min-h-40 items-center self-start" : "w-full min-w-0 shrink justify-center"} ${own.class ?? ""}`}>
      {/* 轨道的底铺满全长，滑块停在两端时边缘与它对齐。 */}
      <View class={`absolute rounded-full bg-muted ${vertical ? "inset-y-0 w-1" : "inset-x-0 h-1"} ${field.disabled() ? "opacity-50" : ""}`} />
      <BaseSlider
        {...rest}
        disabled={field.disabled()}
        accessibilityLabel={field.label()}
        accessibilityDescribedBy={field.describedBy()}
        class={`disabled:opacity-50 ${vertical ? "flex-1" : ""}`}
        trackClass={
          vertical
            ? "w-3 flex-1 items-center py-1.5 pointer-coarse:w-8"
            : "h-3 justify-center px-1.5 pointer-coarse:h-8"
        }
        indicatorClass={vertical ? "w-1 flex-1" : "h-1"}
        rangeClass={`rounded-full bg-primary ${vertical ? "-mb-1.5" : "-ms-1.5"}`}
        thumbClass="size-3 rounded-full border border-ring bg-background ring-ring/50 outline-none transition-shadow motion-reduce:transition-none hover:ring-3 focus-visible:ring-3 active:ring-3 dark:bg-foreground"
      />
    </View>
  );
}
