import { type JSX, split, Text, View } from "nsh";
import { Popover as BasePopover, type PopoverProps as BasePopoverProps } from "nsh/base";
import { popup, popupHidden, popupMargin, popupOffset } from "../lib/look";
import { withText } from "../lib/text";

/** `trigger` 是打开它的控件；`popupClass` 追加到弹出框，默认宽 288。 */
export type PopoverProps = BasePopoverProps;

/** 弹出框：按下触发控件后，在旁边显示内容。 */
export function Popover(props: PopoverProps) {
  const [own, rest] = split(props, ["popupClass", "children"]);
  return (
    <BasePopover
      offset={popupOffset}
      margin={popupMargin}
      popupStartingClass={popupHidden}
      popupEndingClass={popupHidden}
      {...rest}
      popupClass={`${popup} w-72 gap-2.5 p-2.5 ${own.popupClass ?? ""}`}
    >
      {withText(own.children)}
    </BasePopover>
  );
}

export interface PopoverPartProps {
  children?: JSX.Element;
  /** 追加的 class。 */
  class?: string;
  testID?: string;
}

/** 顶部：放标题和说明。 */
export function PopoverHeader(props: PopoverPartProps) {
  return (
    <View testID={props.testID} class={`gap-0.5 ${props.class ?? ""}`}>
      {props.children}
    </View>
  );
}

/** 标题。 */
export function PopoverTitle(props: PopoverPartProps) {
  return (
    <Text testID={props.testID} role="header" class={`text-sm font-medium ${props.class ?? ""}`}>
      {props.children}
    </Text>
  );
}

/** 说明。 */
export function PopoverDescription(props: PopoverPartProps) {
  return (
    <Text testID={props.testID} class={`text-sm text-muted-foreground ${props.class ?? ""}`}>
      {props.children}
    </Text>
  );
}
