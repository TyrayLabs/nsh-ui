import { Icon } from "./icon";

export interface ChevronProps {
  /** `down`（默认）展开时转半圈，`right` 展开时转向下。 */
  direction?: "down" | "right";
  /** 追加的 class：`size-*` 改大小，`tint-*` 改颜色。 */
  class?: string;
  testID?: string;
}

/** 展开箭头：放在带 `group` class 的触发控件里，随它展开和收起旋转。 */
export function Chevron(props: ChevronProps) {
  return (
    <Icon
      name={props.direction === "right" ? "chevron-right" : "chevron-down"}
      testID={props.testID}
      class={`transition-transform duration-200 motion-reduce:transition-none ${
        props.direction === "right" ? "group-aria-expanded:rotate-90" : "group-aria-expanded:rotate-180"
      } ${props.class ?? ""}`}
    />
  );
}
