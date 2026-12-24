import { View } from "nsh";
import type { PartProps } from "../lib/part";

export interface DirectionProviderProps extends PartProps {
  /** 排版方向：`ltr` 从左到右，`rtl` 从右到左（阿拉伯语、希伯来语）。 */
  direction: "ltr" | "rtl";
}

/** 设置里面所有内容的排版方向。 */
export function DirectionProvider(props: DirectionProviderProps) {
  return (
    <View testID={props.testID} style={{ direction: props.direction }} class={props.class}>
      {props.children}
    </View>
  );
}
