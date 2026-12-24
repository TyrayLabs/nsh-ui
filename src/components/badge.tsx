import type { JSX } from "nsh";
import { View } from "nsh";
import { Button as BaseButton } from "nsh/base";
import { focusRing } from "../lib/look";
import type { PartProps } from "../lib/part";
import { withText } from "../lib/text";
import { IconStyle } from "./icon";

export type BadgeVariant = "default" | "secondary" | "destructive" | "outline" | "ghost" | "link";

export interface BadgeProps extends PartProps {
  /** 种类，默认 `default`。 */
  variant?: BadgeVariant;
  /** 文字前的图标。 */
  iconStart?: JSX.Element;
  /** 文字后的图标。 */
  iconEnd?: JSX.Element;
  /** 给了就能点击。 */
  onPress?: () => void;
}

const variants: Record<BadgeVariant, string> = {
  default: "bg-primary text-primary-foreground",
  secondary: "bg-secondary text-secondary-foreground",
  destructive: "bg-destructive/10 text-destructive dark:bg-destructive/20",
  outline: "border-border text-foreground",
  ghost: "text-foreground",
  link: "text-primary underline-offset-4",
};

const hovers: Record<BadgeVariant, string> = {
  default: "hover:bg-primary/80",
  secondary: "hover:bg-secondary/80",
  destructive: "hover:bg-destructive/20",
  outline: "hover:bg-muted",
  ghost: "hover:bg-muted dark:hover:bg-muted/50",
  link: "hover:underline",
};

const tints: Record<BadgeVariant, string> = {
  default: "tint-primary-foreground",
  secondary: "tint-secondary-foreground",
  destructive: "tint-destructive",
  outline: "tint-foreground",
  ghost: "tint-foreground",
  link: "tint-primary",
};

/** 徽章：很短的状态、数量或分类。 */
export function Badge(props: BadgeProps) {
  const variant = () => props.variant ?? "default";
  const look = () =>
    [
      "min-h-5 shrink-0 flex-row items-center justify-center gap-1 w-fit rounded-4xl border border-transparent px-2 text-xs font-medium whitespace-nowrap transition-all motion-reduce:transition-none",
      variants[variant()],
      props.iconStart ? "pl-1.5" : "",
      props.iconEnd ? "pr-1.5" : "",
      props.onPress ? `${hovers[variant()]} ${focusRing}` : "",
      props.class ?? "",
    ].join(" ");
  const content = () => (
    <IconStyle.Provider value={`size-3 ${tints[variant()]}`}>
      {props.iconStart}
      {withText(props.children)}
      {props.iconEnd}
    </IconStyle.Provider>
  );
  return (
    <If
      when={props.onPress}
      else={
        <View testID={props.testID} class={look()}>
          {content()}
        </View>
      }
    >
      <BaseButton testID={props.testID} onPress={props.onPress} class={look()}>
        {content()}
      </BaseButton>
    </If>
  );
}
