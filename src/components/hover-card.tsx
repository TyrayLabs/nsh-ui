import { split } from "nsh";
import { HoverCard as BaseHoverCard, type HoverCardProps as BaseHoverCardProps } from "nsh/base";
import { popup, popupHidden, popupMargin, popupOffset } from "../lib/look";
import { withText } from "../lib/text";

/** `trigger` 是被预览的控件；`popupClass` 追加到卡片，默认宽 256。 */
export type HoverCardProps = BaseHoverCardProps;

/** 悬停卡片：指针停在触发控件上时显示预览。触屏上按一下打开。 */
export function HoverCard(props: HoverCardProps) {
  const [own, rest] = split(props, ["popupClass", "children"]);
  return (
    <BaseHoverCard
      offset={popupOffset}
      margin={popupMargin}
      popupStartingClass={popupHidden}
      popupEndingClass={popupHidden}
      {...rest}
      popupClass={`${popup} w-64 p-2.5 ${own.popupClass ?? ""}`}
    >
      {withText(own.children)}
    </BaseHoverCard>
  );
}
