import { View } from "nsh";

export interface SeparatorProps {
  /** 方向，默认横向。竖向时高度跟随所在的行。 */
  orientation?: "horizontal" | "vertical";
  /** 追加的 class。 */
  class?: string;
  testID?: string;
}

/** 分隔线。 */
export function Separator(props: SeparatorProps) {
  return (
    <View
      testID={props.testID}
      class={`shrink-0 bg-border ${props.orientation === "vertical" ? "w-px self-stretch" : "h-px w-full"} ${props.class ?? ""}`}
    />
  );
}
