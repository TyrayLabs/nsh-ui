import { Text, View } from "nsh";
import { Button as BaseButton } from "nsh/base";
import { liveContext } from "../lib/live-context";
import { focusRing } from "../lib/look";
import { type PartProps, viewPart } from "../lib/part";
import { withText } from "../lib/text";
import { Separator } from "./separator";

export type ItemSize = "default" | "sm" | "xs";

export interface ItemProps extends PartProps {
  /** 外观，默认 `default`（没有边框和底色）。 */
  variant?: "default" | "outline" | "muted";
  /** 大小，默认 `default`。 */
  size?: ItemSize;
  /** 给了就整条能点击。 */
  onPress?: () => void;
}

const Size = liveContext<ItemSize>("default");

const variants = {
  default: "border-transparent",
  outline: "border-border",
  muted: "border-transparent bg-muted/50",
};

/** 一条内容：左边图标或图片，中间标题和说明，右边操作。 */
export function Item(props: ItemProps) {
  const size = () => props.size ?? "default";
  const look = () =>
    [
      "w-full flex-row flex-wrap items-center rounded-lg border text-sm transition-colors motion-reduce:transition-none",
      size() === "xs" ? "gap-2 px-2.5 py-2" : "gap-2.5 px-3 py-2.5",
      variants[props.variant ?? "default"],
      props.onPress ? `hover:bg-muted ${focusRing}` : "",
      props.class ?? "",
    ].join(" ");
  const content = () => <Size.Provider value={size()}>{() => props.children}</Size.Provider>;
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

/** 一组 `Item`。 */
export function ItemGroup(props: PartProps) {
  return (
    <View testID={props.testID} role="list" class={`w-full gap-4 ${props.class ?? ""}`}>
      {props.children}
    </View>
  );
}

/** `Item` 之间的分隔线。 */
export function ItemSeparator() {
  return <Separator class="my-2" />;
}

export interface ItemMediaProps extends PartProps {
  /** `image` 把图片裁成小圆角方块，其余只排版。默认 `default`。 */
  variant?: "default" | "icon" | "image";
}

/** 左边的图标、头像或图片。 */
export function ItemMedia(props: ItemMediaProps) {
  const image = () => `overflow-hidden rounded-sm ${{ default: "size-10", sm: "size-8", xs: "size-6" }[Size()]}`;
  return (
    <View
      testID={props.testID}
      class={`shrink-0 flex-row items-center justify-center gap-2 ${props.variant === "image" ? image() : ""} ${props.class ?? ""}`}
    >
      {props.children}
    </View>
  );
}

/** 中间的标题和说明。 */
export const ItemContent = viewPart("flex-1 gap-1");

/** 标题，一行放不下时省略。 */
export function ItemTitle(props: PartProps) {
  return (
    <Text testID={props.testID} class={`text-sm leading-snug font-medium text-foreground line-clamp-1 ${props.class ?? ""}`}>
      {props.children}
    </Text>
  );
}

/** 说明，最多两行。 */
export function ItemDescription(props: PartProps) {
  return (
    <Text
      testID={props.testID}
      class={`leading-normal text-muted-foreground line-clamp-2 ${Size() === "xs" ? "text-xs" : "text-sm"} ${props.class ?? ""}`}
    >
      {props.children}
    </Text>
  );
}

/** 右边的操作。 */
export const ItemActions = viewPart("flex-row items-center gap-2");

/** 占一整行的顶部或底部。 */
export const ItemHeader = viewPart("basis-full flex-row items-center justify-between gap-2");
export const ItemFooter = viewPart("basis-full flex-row items-center justify-between gap-2");
