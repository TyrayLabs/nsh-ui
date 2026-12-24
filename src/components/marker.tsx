import { Text, View } from "nsh";
import { Button as BaseButton } from "nsh/base";
import type { JSX } from "nsh";
import { focusRing } from "../lib/look";
import type { PartProps } from "../lib/part";
import { IconStyle } from "./icon";
import { Separator } from "./separator";

export interface MarkerProps extends PartProps {
  /** 外观，默认 `default`；`separator` 两边有线，`border` 下面有线。 */
  variant?: "default" | "separator" | "border";
  /** 文字前的图标。 */
  icon?: JSX.Element;
  /** 正在进行，例如“正在输入”：文字会呼吸，读屏软件会念变化。 */
  active?: boolean;
  /** 给了就能点击。 */
  onPress?: () => void;
}

/** 对话里的小提示：状态、系统消息或带文字的分隔线。 */
export function Marker(props: MarkerProps) {
  const look = () =>
    [
      "min-h-4 w-full flex-row items-center gap-2 rounded-sm border border-transparent",
      props.variant === "border" ? "border-b-border rounded-none pb-2" : "",
      props.onPress ? `group ${focusRing}` : "",
      props.class ?? "",
    ].join(" ");
  const line = () => <If when={props.variant === "separator"}>{<Separator class="w-auto flex-1" />}</If>;
  const content = () => (
    <>
      {line()}
      <IconStyle.Provider value="size-4 tint-muted-foreground">{() => props.icon}</IconStyle.Provider>
      <Text
        class={`shrink text-sm text-muted-foreground group-hover:text-foreground ${
          props.active ? "animate-pulse motion-reduce:animate-none" : ""
        } ${props.onPress ? "underline underline-offset-4" : ""}`}
      >
        {props.children}
      </Text>
      {line()}
    </>
  );
  return (
    <If
      when={props.onPress}
      else={
        <View testID={props.testID} role={props.active ? "status" : undefined} class={look()}>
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
