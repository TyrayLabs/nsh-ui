import type { JSX } from "nsh";
import { split } from "nsh";
import { Toggle as BaseToggle, type ToggleProps as BaseToggleProps } from "nsh/base";
import { ownValue } from "../lib/value";
import { focusRing, invalidRing } from "../lib/look";
import { withText } from "../lib/text";
import { IconStyle } from "./icon";

export type ToggleVariant = "default" | "outline";
export type ToggleSize = "default" | "sm" | "lg";

export interface ToggleProps extends BaseToggleProps {
  /** 种类：`default`（无边框，默认）或 `outline`（描边）。 */
  variant?: ToggleVariant;
  /** 大小，默认 `default`。 */
  size?: ToggleSize;
  /** 没有 `pressed` 时，一开始是不是按下，默认否。 */
  defaultPressed?: boolean;
  /** 文字前的图标。 */
  iconStart?: JSX.Element;
}

const base =
  "shrink-0 flex-row items-center justify-center border font-medium whitespace-nowrap text-foreground select-none transition-all motion-reduce:transition-none " +
  `hover:bg-muted aria-pressed:bg-muted disabled:opacity-50 ${focusRing} ${invalidRing}`;

const variants: Record<ToggleVariant, string> = {
  default: "border-transparent bg-transparent",
  outline: "border-input bg-transparent",
};

const sizes: Record<ToggleSize, string> = {
  default: "min-h-8 min-w-8 gap-1 rounded-lg px-2.5 text-sm",
  sm: "min-h-7 min-w-7 gap-1 rounded-md px-2.5 text-xs",
  lg: "min-h-9 min-w-9 gap-1 rounded-lg px-2.5 text-sm",
};

/** 开关按钮：按一下打开，再按一下关闭。只放图标时要写 `accessibilityLabel`。 */
export function Toggle(props: ToggleProps) {
  const [own, rest] = split(props, [
    "variant",
    "size",
    "pressed",
    "defaultPressed",
    "iconStart",
    "onChange",
    "class",
    "children",
  ]);
  const [pressed, hold] = ownValue(() => own.pressed, own.defaultPressed ?? false);
  const size = () => own.size ?? "default";
  return (
    <BaseToggle
      {...rest}
      pressed={pressed()}
      onChange={(e) => {
        hold(e.pressed);
        own.onChange?.(e);
      }}
      class={`${base} ${variants[own.variant ?? "default"]} ${sizes[size()]} ${
        own.iconStart ? (size() === "sm" ? "pl-1.5" : "pl-2") : ""
      } ${own.class ?? ""}`}
    >
      <IconStyle.Provider value={`${size() === "sm" ? "size-3.5" : "size-4"} tint-foreground`}>
        {own.iconStart}
        {withText(own.children)}
      </IconStyle.Provider>
    </BaseToggle>
  );
}
