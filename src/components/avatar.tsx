import { context, split, View } from "nsh";
import {
  Avatar as BaseAvatar,
  AvatarGroup as BaseAvatarGroup,
  type AvatarGroupProps as BaseAvatarGroupProps,
  type AvatarProps as BaseAvatarProps,
} from "nsh/base";
import { liveContext } from "../lib/live-context";
import type { PartProps } from "../lib/part";
import { withText } from "../lib/text";
import { IconStyle } from "./icon";

export type AvatarSize = "default" | "sm" | "lg";

export interface AvatarProps extends BaseAvatarProps {
  /** 大小，默认 `default`。 */
  size?: AvatarSize;
}

const Size = liveContext<AvatarSize>("default");
const InGroup = context(false);
const boxes: Record<AvatarSize, string> = { sm: "size-6", default: "size-8", lg: "size-10" };

/** 头像。没有图片或加载失败时，显示名字的首字。 */
export function Avatar(props: AvatarProps) {
  const [own, rest] = split(props, ["size", "class", "imageClass", "fallbackClass", "children"]);
  const size = () => own.size ?? Size();
  return (
    <BaseAvatar
      {...rest}
      class={`shrink-0 rounded-full select-none ${boxes[size()]} ${InGroup() ? "ring-2 ring-background" : ""} ${own.class ?? ""}`}
      imageClass={`size-full rounded-full object-cover ${own.imageClass ?? ""}`}
      fallbackClass={`size-full items-center justify-center rounded-full bg-muted text-muted-foreground ${
        size() === "sm" ? "text-xs" : "text-sm"
      } ${own.fallbackClass ?? ""}`}
    >
      <Size.Provider value={size()}>{() => own.children}</Size.Provider>
    </BaseAvatar>
  );
}

/** 头像右下角的小圆点或小图标，放在 `Avatar` 里。 */
export function AvatarBadge(props: PartProps) {
  const box = () => ({ sm: "size-2", default: "size-2.5", lg: "size-3" })[Size()];
  return (
    <View
      testID={props.testID}
      class={`absolute right-0 bottom-0 items-center justify-center rounded-full bg-primary ring-2 ring-background ${box()} ${props.class ?? ""}`}
    >
      <IconStyle.Provider value="size-2 tint-primary-foreground">{() => props.children}</IconStyle.Provider>
    </View>
  );
}

export interface AvatarGroupProps extends BaseAvatarGroupProps {
  /** 里面所有头像的大小，默认 `default`。 */
  size?: AvatarSize;
}

/** 叠在一起的一排头像。`limit` 之外的用 `overflow` 表示，例如 `+3`。 */
export function AvatarGroup(props: AvatarGroupProps) {
  const [own, rest] = split(props, ["size", "class", "overflow", "overflowClass", "children"]);
  const size = () => own.size ?? "default";
  return (
    <BaseAvatarGroup
      {...rest}
      class={`flex-row -space-x-2 ${own.class ?? ""}`}
      overflow={withText(own.overflow)}
      overflowClass={`shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground ring-2 ring-background ${
        boxes[size()]
      } ${size() === "sm" ? "text-xs" : "text-sm"} ${own.overflowClass ?? ""}`}
    >
      <Size.Provider value={size()}>
        <InGroup.Provider value={true}>{() => own.children}</InGroup.Provider>
      </Size.Provider>
    </BaseAvatarGroup>
  );
}
