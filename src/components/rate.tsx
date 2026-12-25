import type { ViewRef } from "nsh";
import { effect, keymap, signal, View } from "nsh";
import { Radio, RadioGroup } from "nsh/base";
import type { IconName } from "../icons";
import { joinField } from "../lib/field-scope";
import { ownValue } from "../lib/value";
import { Icon } from "./icon";
import { Tooltip } from "./tooltip";

export type RateSize = "sm" | "default" | "lg";

export interface RateProps {
  /** 当前的分数，0 表示没评。不写时组件自己保存。 */
  value?: number;
  /** 没给 `value` 时，一开始的分数，默认 0。 */
  defaultValue?: number;
  /** 用户打了分，或再点一次清空（`value` 是 0）。 */
  onChange?: (event: { value: number }) => void;
  /** 指针停在某一档上，离开时是 0。 */
  onHoverChange?: (event: { value: number }) => void;
  /** 一共几颗，默认 5。 */
  count?: number;
  /** 能选半颗，默认 `false`。 */
  half?: boolean;
  /** 再点一次当前的分数就清空，默认 `true`。键盘按 Backspace。 */
  clearable?: boolean;
  /** 大小，默认 `default`。 */
  size?: RateSize;
  /** 用别的图标，默认星星。 */
  icon?: IconName;
  /** 点亮的颜色，默认 `tint-primary`。 */
  fillClass?: string;
  /** 每一颗的说明，指针停上去时显示，读屏软件也会念。 */
  tooltips?: string[];
  /** 只显示，不能改。可以显示 4.3 这样的平均分。 */
  readonly?: boolean;
  /** 禁用。 */
  disabled?: boolean;
  /** 出错：没点亮的变成危险色，旁边要有文字说明。 */
  invalid?: boolean;
  /** 读屏软件念的名字，在 `Field` 里时用它的标签。 */
  accessibilityLabel?: string;
  accessibilityDescribedBy?: ViewRef | null;
  /** 追加的 class。 */
  class?: string;
  testID?: string;
}

const sizes: Record<RateSize, { star: string; half: string; shift: string }> = {
  sm: { star: "size-4", half: "h-4 w-2", shift: "-ml-2" },
  default: { star: "size-5", half: "h-5 w-2.5", shift: "-ml-2.5" },
  lg: { star: "size-6", half: "h-6 w-3", shift: "-ml-3" },
};
const ring = "rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50";
const motion = "transition-transform duration-150 motion-reduce:transition-none";

/** 评分。点第几颗就是几分，方向键也能改；`half` 可以选半颗。 */
export function Rate(props: RateProps) {
  const [value, setValue] = ownValue(() => props.value, props.defaultValue ?? 0);
  const field = joinField(props);
  const hovered = signal(0);
  const inside = signal(false);
  const count = () => props.count ?? 5;
  const look = () => sizes[props.size ?? "default"];
  const icon = () => props.icon ?? "star";
  const fill = () => props.fillClass ?? "tint-primary";
  const clearable = () => props.clearable !== false;
  const shown = () => hovered() || value();

  const change = (next: number) => {
    setValue(next);
    props.onChange?.({ value: next });
  };
  const hover = (next: number) => {
    if (field.disabled() || hovered() === next) return;
    hovered.set(next);
    props.onHoverChange?.({ value: next });
  };
  effect(() => {
    if (inside() && clearable() && value() > 0) keymap.bind("backspace", () => change(0), { when: "notEditing" });
  });

  const numbers = () => Array.from({ length: count() }, (_, i) => i + 1);
  const empty = () => (field.invalid() ? "tint-destructive/40" : "tint-foreground/15");
  const glyph = (on: () => boolean, extra: () => string = () => "") => (
    <Icon name={icon()} filled class={`${look().star} ${on() ? fill() : empty()} ${extra()}`} />
  );

  /** 一档：一颗，或半颗。`side` 是半颗的哪一边。 */
  const step = (amount: number, side?: "left" | "right") => {
    const checked = () => value() === amount;
    const word = () => props.tooltips?.[Math.ceil(amount) - 1];
    return (
      <Radio
        checked={checked()}
        disabled={field.disabled()}
        onChange={() => change(amount)}
        onMouseEnter={() => hover(amount)}
        accessibilityLabel={word() ? `${amount} 分，${word()}` : `${amount} 分`}
        class={`relative ${ring} ${side ? `overflow-hidden ${look().half}` : look().star}`}
      >
        {glyph(
          () => shown() >= amount,
          () => (side === "right" ? look().shift : ""),
        )}
        {/* 已选中的单选不再响应按下，盖一层接收“再点一次清空”。 */}
        <If when={checked() && clearable() && !field.disabled()}>
          <View
            testID={props.testID && `${props.testID}-clear`}
            focusable={false}
            accessibilityElementsHidden
            class="absolute inset-0"
            onPress={() => change(0)}
          />
        </If>
      </Radio>
    );
  };

  const star = (n: number) => (
    <View
      tooltip={props.tooltips?.[n - 1] ? <Tooltip>{props.tooltips[n - 1]}</Tooltip> : undefined}
      class={`flex-row ${motion} ${field.disabled() ? "" : "hover:scale-110"}`}
    >
      {props.half ? [step(n - 0.5, "left"), step(n, "right")] : step(n)}
    </View>
  );

  return (
    <If
      when={props.readonly}
      else={
        <View testID={props.testID} class={`self-start ${props.class ?? ""}`} onMouseLeave={() => hover(0)}>
          <RadioGroup
            invalid={field.invalid()}
            accessibilityLabel={field.label() ?? "评分"}
            accessibilityDescribedBy={field.describedBy()}
            onFocusIn={() => inside.set(true)}
            onFocusOut={() => inside.set(false)}
            class={`flex-row gap-1 ${field.disabled() ? "opacity-50" : ""}`}
          >
            <Each of={numbers()}>{(n) => star(n())}</Each>
          </RadioGroup>
        </View>
      }
    >
      <View
        testID={props.testID}
        role="image"
        accessible
        accessibilityLabel={`${field.label() ?? "评分"}：${value()} 分，满分 ${count()} 分`}
        class={`flex-row gap-1 self-start ${props.class ?? ""}`}
      >
        <Each of={numbers()}>
          {(n) => (
            <View class={`relative ${look().star}`}>
              {glyph(() => false)}
              <View
                class="absolute inset-y-0 left-0 overflow-hidden"
                style={{ width: `${Math.min(1, Math.max(0, value() - n() + 1)) * 100}%` }}
              >
                {glyph(() => true)}
              </View>
            </View>
          )}
        </Each>
      </View>
    </If>
  );
}
