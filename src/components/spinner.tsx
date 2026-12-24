import { Icon } from "./icon";

export interface SpinnerProps {
  /** 读屏软件念的内容，默认“加载中”。 */
  label?: string;
  /** 追加的 class：`size-*` 改大小，`tint-*` 改颜色。 */
  class?: string;
  testID?: string;
}

/** 旋转的加载图标。系统设置了减少动态效果时不转。 */
export function Spinner(props: SpinnerProps) {
  return (
    <Icon
      name="loader-circle"
      label={props.label ?? "加载中"}
      testID={props.testID}
      class={`animate-spin motion-reduce:animate-none ${props.class ?? ""}`}
    />
  );
}
