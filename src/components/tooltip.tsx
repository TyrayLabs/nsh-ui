import { type JSX, split, View } from "nsh";
import { Tooltip as BaseTooltip, type TooltipProps as BaseTooltipProps } from "nsh/base";
import { popupHidden, popupMargin, popupOffset, tooltip } from "../lib/look";
import { withText } from "../lib/text";

export interface TooltipProps extends BaseTooltipProps {
  /** 要说明的控件。也可以不写，把 `<Tooltip>` 交给控件的 `tooltip` 属性。 */
  trigger?: JSX.Element;
}

/** 提示：指针停在控件上，或键盘焦点到达时，显示一句说明。 */
export function Tooltip(props: TooltipProps) {
  const [own, rest] = split(props, ["trigger", "class", "children"]);
  const bubble = () => (
    <BaseTooltip
      offset={popupOffset}
      margin={popupMargin}
      startingClass={popupHidden}
      endingClass={popupHidden}
      {...rest}
      class={`${tooltip} ${own.class ?? ""}`}
    >
      {withText(own.children)}
    </BaseTooltip>
  );
  return own.trigger ? <View tooltip={bubble()}>{own.trigger}</View> : bubble();
}
