import type { JSX } from "nsh";
import { split } from "nsh";
import { Button as BaseButton, type ButtonProps as BaseButtonProps } from "nsh/base";
import { withText } from "../lib/text";
import { IconStyle } from "./icon";
import { Spinner } from "./spinner";

export type ButtonVariant = "default" | "outline" | "secondary" | "ghost" | "destructive" | "link";
export type ButtonSize = "default" | "xs" | "sm" | "lg" | "icon" | "icon-xs" | "icon-sm" | "icon-lg";

export interface ButtonProps extends BaseButtonProps {
  /** 种类，默认 `default`（主要操作）。 */
  variant?: ButtonVariant;
  /** 大小，默认 `default`。`icon*` 是只放图标的正方形，要写 `accessibilityLabel`。 */
  size?: ButtonSize;
  /** 文字前的图标。 */
  iconStart?: JSX.Element;
  /** 文字后的图标。 */
  iconEnd?: JSX.Element;
  /** 正在执行：显示加载图标并禁用。 */
  loading?: boolean;
}

const base =
  "flex-row shrink-0 items-center justify-center border border-transparent font-medium whitespace-nowrap select-none outline-none transition-all motion-reduce:transition-none " +
  "focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50 " +
  "aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40";

const variants: Record<ButtonVariant, string> = {
  default: "bg-primary text-primary-foreground hover:bg-primary/80",
  outline:
    "border-border bg-background text-foreground hover:bg-muted aria-expanded:bg-muted dark:border-input dark:bg-input/30 dark:hover:bg-input/50",
  secondary:
    "bg-secondary text-secondary-foreground hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)] aria-expanded:bg-secondary",
  ghost: "text-foreground hover:bg-muted aria-expanded:bg-muted dark:hover:bg-muted/50",
  destructive:
    "bg-destructive/10 text-destructive hover:bg-destructive/20 focus-visible:border-destructive/40 focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:hover:bg-destructive/30 dark:focus-visible:ring-destructive/40",
  link: "text-primary underline-offset-4 hover:underline",
};

const tints: Record<ButtonVariant, string> = {
  default: "tint-primary-foreground",
  outline: "tint-foreground",
  secondary: "tint-secondary-foreground",
  ghost: "tint-foreground",
  destructive: "tint-destructive",
  link: "tint-primary",
};

const sizes: Record<ButtonSize, string> = {
  default: "min-h-8 gap-1.5 rounded-lg px-2.5 text-sm",
  xs: "min-h-6 gap-1 rounded-md px-2 text-xs",
  sm: "min-h-7 gap-1 rounded-md px-2.5 text-xs",
  lg: "min-h-9 gap-1.5 rounded-lg px-2.5 text-sm",
  icon: "size-8 rounded-lg",
  "icon-xs": "size-6 rounded-md",
  "icon-sm": "size-7 rounded-md",
  "icon-lg": "size-9 rounded-lg",
};

/** 有图标的那一侧，内边距小一档，看起来才居中。 */
const tighter = {
  start: { default: "pl-2", xs: "pl-1.5", sm: "pl-1.5", lg: "pl-2" } as Partial<Record<ButtonSize, string>>,
  end: { default: "pr-2", xs: "pr-1.5", sm: "pr-1.5", lg: "pr-2" } as Partial<Record<ButtonSize, string>>,
};

const iconSizes: Record<ButtonSize, string> = {
  default: "size-4",
  xs: "size-3",
  sm: "size-3.5",
  lg: "size-4",
  icon: "size-4",
  "icon-xs": "size-3",
  "icon-sm": "size-4",
  "icon-lg": "size-4",
};

/** 按钮。行为来自 nsh/base 的 `Button`，其余属性原样传给它。 */
export function Button(props: ButtonProps) {
  const [own, rest] = split(props, ["variant", "size", "iconStart", "iconEnd", "loading", "disabled", "busy", "class", "children"]);
  const variant = () => own.variant ?? "default";
  const size = () => own.size ?? "default";
  const look = () =>
    [
      base,
      variants[variant()],
      sizes[size()],
      own.loading || own.iconStart ? tighter.start[size()] : "",
      own.iconEnd ? tighter.end[size()] : "",
      // 打开弹层的按钮按下时不移动，弹层才不会跟着跳。
      props.hasPopup ? "" : "active:translate-y-px",
      own.class ?? "",
    ].join(" ");
  return (
    <BaseButton {...rest} disabled={own.disabled || own.loading} busy={own.busy || own.loading} class={look()}>
      <IconStyle.Provider value={`${iconSizes[size()]} ${tints[variant()]}`}>
        <If when={own.loading} else={own.iconStart}>
          <Spinner />
        </If>
        {withText(own.children)}
        {own.iconEnd}
      </IconStyle.Provider>
    </BaseButton>
  );
}
