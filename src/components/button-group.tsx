import type { JSX } from "nsh";
import { split, View } from "nsh";
import { createJoined, Joined, useJoined } from "../lib/joined";
import { withText } from "../lib/text";
import { Button, type ButtonProps } from "./button";
import { IconStyle } from "./icon";
import { Separator, type SeparatorProps } from "./separator";

export interface ButtonGroupProps {
  /** 排列方向，默认横向。 */
  orientation?: "horizontal" | "vertical";
  /** 读屏软件念的组名。 */
  accessibilityLabel?: string;
  /** 组里的控件。也可以放几个 `ButtonGroup`，这时用 `class="gap-2"` 隔开它们。 */
  children?: JSX.Element;
  /** 追加的 class。 */
  class?: string;
  testID?: string;
}

/** 按钮组：把相关的按钮拼成一整条。 */
export function ButtonGroup(props: ButtonGroupProps) {
  const vertical = () => props.orientation === "vertical";
  const joined = createJoined(() => props.orientation ?? "horizontal");
  return (
    <Joined.Provider value={joined}>
      <View
        role="group"
        accessibilityLabel={props.accessibilityLabel}
        testID={props.testID}
        class={`w-fit items-stretch ${vertical() ? "" : "flex-row"} ${props.class ?? ""}`}
      >
        {props.children}
      </View>
    </Joined.Provider>
  );
}

/** 按钮组里的按钮：属性和 `Button` 相同，圆角和边框随所在的组拼接。 */
export function ButtonGroupButton(props: ButtonProps) {
  const joined = useJoined();
  return <Button {...props} class={`${joined()} ${props.class ?? ""}`} />;
}

/** 按钮组里的一段说明文字，例如单位或前缀。 */
export function ButtonGroupText(props: { children?: JSX.Element; class?: string; testID?: string }) {
  const joined = useJoined();
  return (
    <IconStyle.Provider value="size-4 tint-foreground">
      <View
        testID={props.testID}
        class={`flex-row items-center gap-2 rounded-lg border border-border bg-muted px-2.5 text-sm font-medium text-foreground ${joined()} ${props.class ?? ""}`}
      >
        {withText(props.children)}
      </View>
    </IconStyle.Provider>
  );
}

/** 按钮之间的分隔线，给没有边框的种类用。默认竖线；竖向的组里用 `horizontal`。 */
export function ButtonGroupSeparator(props: SeparatorProps) {
  const [own, rest] = split(props, ["orientation", "class"]);
  return (
    <Separator
      {...rest}
      orientation={own.orientation ?? "vertical"}
      class={`w-auto bg-input ${own.orientation === "horizontal" ? "mx-px" : "my-px w-px"} ${own.class ?? ""}`}
    />
  );
}
