import { View } from "nsh";
import type { PartProps } from "../lib/part";

export interface AspectRatioProps extends PartProps {
  /** 宽除以高，例如 `16 / 9`。 */
  ratio: number;
}

/** 保持固定宽高比的框，宽度跟随父级。 */
export function AspectRatio(props: AspectRatioProps) {
  return (
    <View testID={props.testID} style={{ aspectRatio: props.ratio }} class={`w-full ${props.class ?? ""}`}>
      {props.children}
    </View>
  );
}
