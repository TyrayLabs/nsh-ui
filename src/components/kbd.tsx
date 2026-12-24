import type { JSX } from "nsh";
import { View } from "nsh";
import { withText } from "../lib/text";
import { IconStyle } from "./icon";

export interface KbdProps {
  /** 按键的名字或图标。 */
  children?: JSX.Element;
  /** 放在深色的提示里时用 `inverted`。 */
  variant?: "default" | "inverted";
  /** 追加的 class。 */
  class?: string;
  testID?: string;
}

/** 一个按键。 */
export function Kbd(props: KbdProps) {
  const inverted = () => props.variant === "inverted";
  return (
    <View
      testID={props.testID}
      class={`h-5 min-w-5 flex-row items-center justify-center gap-1 rounded-sm px-1 text-xs font-medium select-none ${
        inverted() ? "bg-background/20 text-background dark:bg-background/10" : "bg-muted text-muted-foreground"
      } ${props.class ?? ""}`}
    >
      <IconStyle.Provider value={`size-3 ${inverted() ? "tint-background" : "tint-muted-foreground"}`}>
        {() => withText(props.children)}
      </IconStyle.Provider>
    </View>
  );
}

/** 一组按键，例如 Ctrl 和 K。 */
export function KbdGroup(props: { children?: JSX.Element; class?: string }) {
  return <View class={`flex-row items-center gap-1 ${props.class ?? ""}`}>{props.children}</View>;
}
