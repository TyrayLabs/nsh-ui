import { View } from "nsh";
import { Button as BaseButton } from "nsh/base";
import { liveContext } from "../lib/live-context";
import { MessageAlign } from "../lib/align";
import { focusRing } from "../lib/look";
import { type PartProps, viewPart } from "../lib/part";
import { withText } from "../lib/text";
import { IconStyle } from "./icon";

export type BubbleVariant = "default" | "secondary" | "muted" | "tinted" | "outline" | "ghost" | "destructive";

export interface BubbleProps extends PartProps {
  /** 种类，默认 `default`（主色底）。`ghost` 没有外框，适合长回复。 */
  variant?: BubbleVariant;
  /** 靠哪一边，默认跟随所在的 `Message`，不在消息里就是 `start`。 */
  align?: "start" | "end";
}

const Variant = liveContext<BubbleVariant>("default");

const looks: Record<BubbleVariant, string> = {
  default: "bg-primary text-primary-foreground",
  secondary: "bg-secondary text-secondary-foreground",
  muted: "bg-muted text-foreground",
  tinted: "bg-primary/10 text-foreground dark:bg-primary/20",
  outline: "border-border bg-background text-foreground",
  ghost: "text-foreground",
  destructive: "bg-destructive/10 text-destructive dark:bg-destructive/20",
};

const hovers: Record<BubbleVariant, string> = {
  default: "hover:bg-primary/80",
  secondary: "hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)]",
  muted: "hover:bg-[color-mix(in_oklch,var(--muted),var(--foreground)_5%)]",
  tinted: "hover:bg-primary/15 dark:hover:bg-primary/25",
  outline: "hover:bg-muted dark:hover:bg-input/30",
  ghost: "hover:bg-muted dark:hover:bg-muted/50",
  destructive: "hover:bg-destructive/20 dark:hover:bg-destructive/30",
};

const tints: Record<BubbleVariant, string> = {
  default: "tint-primary-foreground",
  secondary: "tint-secondary-foreground",
  muted: "tint-foreground",
  tinted: "tint-foreground",
  outline: "tint-foreground",
  ghost: "tint-foreground",
  destructive: "tint-destructive",
};

/** 对话气泡，里面放 `BubbleContent` 和 `BubbleReactions`。最宽占八成。 */
export function Bubble(props: BubbleProps) {
  const variant = () => props.variant ?? "default";
  return (
    <View
      testID={props.testID}
      class={`gap-1 ${(props.align ?? MessageAlign()) === "end" ? "items-end self-end" : "items-start self-start"} ${
        variant() === "ghost" ? "max-w-full" : "max-w-4/5"
      } ${props.class ?? ""}`}
    >
      <Variant.Provider value={variant()}>{() => props.children}</Variant.Provider>
    </View>
  );
}

export interface BubbleContentProps extends PartProps {
  /** 给了就整个气泡能点击。 */
  onPress?: () => void;
}

/** 气泡的内容。 */
export function BubbleContent(props: BubbleContentProps) {
  const look = () =>
    [
      "max-w-full border border-transparent text-sm leading-relaxed",
      Variant() === "ghost" ? "" : "overflow-hidden rounded-xl px-3 py-2",
      looks[Variant()],
      props.onPress ? `transition-colors motion-reduce:transition-none ${hovers[Variant()]} ${focusRing}` : "",
      props.class ?? "",
    ].join(" ");
  const content = () => <IconStyle.Provider value={`size-4 ${tints[Variant()]}`}>{() => withText(props.children)}</IconStyle.Provider>;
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

export interface BubbleReactionsProps extends PartProps {
  /** 贴在气泡的上边还是下边，默认 `bottom`。 */
  side?: "top" | "bottom";
  /** 靠哪一边，默认 `end`。 */
  align?: "start" | "end";
  /** 读屏软件念的内容，例如“2 个赞”。 */
  label: string;
}

/** 压在气泡边缘上的表情回应。 */
export function BubbleReactions(props: BubbleReactionsProps) {
  return (
    <View
      testID={props.testID}
      role="image"
      accessibilityLabel={props.label}
      class={`absolute z-10 flex-row items-center justify-center gap-1 rounded-full bg-muted px-1.5 py-0.5 text-sm text-foreground ring-3 ring-background ${
        props.side === "top" ? "top-0 -translate-y-3/4" : "bottom-0 translate-y-3/4"
      } ${props.align === "start" ? "left-3" : "right-3"} ${props.class ?? ""}`}
    >
      {withText(props.children)}
    </View>
  );
}

/** 同一个人连着发的几个气泡。 */
export const BubbleGroup = viewPart("w-full gap-2");
