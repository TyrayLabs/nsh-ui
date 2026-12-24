import type { JSX } from "nsh";
import { context, split, View } from "nsh";
import { Collapsible as BaseCollapsible } from "nsh/base";
import { ownValue } from "../lib/value";
import { withText } from "../lib/text";
import { Button, type ButtonProps } from "./button";

export interface CollapsibleProps {
  /** 展开。给了就由应用控制。 */
  open?: boolean;
  /** 没有 `open` 时，一开始是不是展开，默认否。 */
  defaultOpen?: boolean;
  /** 不能展开或收起。 */
  disabled?: boolean;
  /** 用户按了触发按钮：应该变成的状态。 */
  onOpenChange?: (event: { open: boolean }) => void;
  /** 触发按钮、一直显示的内容，和 `CollapsibleContent`。 */
  children?: JSX.Element;
  /** 追加的 class。 */
  class?: string;
  testID?: string;
}

const CollapsibleContext = context({ open: (): boolean => false, toggle: () => {}, disabled: (): boolean => false });

/** 可折叠区域：一段可以展开和收起的内容。 */
export function Collapsible(props: CollapsibleProps) {
  const [open, hold] = ownValue(() => props.open, props.defaultOpen ?? false);
  const toggle = () => {
    const next = !open();
    hold(next);
    props.onOpenChange?.({ open: next });
  };
  return (
    <CollapsibleContext.Provider value={{ open, toggle, disabled: () => props.disabled ?? false }}>
      <View testID={props.testID} class={props.class}>
        {props.children}
      </View>
    </CollapsibleContext.Provider>
  );
}

/** 展开和收起的按钮，属性和 `Button` 相同，默认 `ghost`。里面的 `Chevron` 会跟着旋转。 */
export function CollapsibleTrigger(props: ButtonProps) {
  const region = CollapsibleContext();
  const [own, rest] = split(props, ["variant", "disabled", "onPress", "class"]);
  const ghost = () => (own.variant ?? "ghost") === "ghost";
  return (
    <Button
      {...rest}
      variant={own.variant ?? "ghost"}
      disabled={own.disabled || region.disabled()}
      expanded={region.open()}
      onPress={() => {
        region.toggle();
        own.onPress?.();
      }}
      // 展开后内容一直留在页面上，按钮不用像打开弹层那样保持底色。
      class={`group ${ghost() ? "aria-expanded:bg-transparent aria-expanded:hover:bg-muted dark:aria-expanded:hover:bg-muted/50" : ""} ${own.class ?? ""}`}
    />
  );
}

/** 展开后才显示的内容，高度有动画。收起后内容的状态保留。 */
export function CollapsibleContent(props: { children?: JSX.Element; class?: string; testID?: string }) {
  const region = CollapsibleContext();
  return (
    <BaseCollapsible
      reveal
      open={region.open()}
      content={
        <View testID={props.testID} class={`text-sm text-foreground ${props.class ?? ""}`}>
          {withText(props.children)}
        </View>
      }
    />
  );
}
