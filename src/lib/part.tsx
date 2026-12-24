import type { JSX } from "nsh";
import { Text, View } from "nsh";
import { withText } from "./text";

/** 组件的一个部件：内容、追加的 class 和测试用的 id。 */
export interface PartProps {
  children?: JSX.Element;
  class?: string;
  testID?: string;
}

/** 造一个只负责排版的部件。直接写在里面的文字也会显示。 */
export function viewPart(look: string) {
  return (props: PartProps) => (
    <View testID={props.testID} class={`${look} ${props.class ?? ""}`}>
      {withText(props.children)}
    </View>
  );
}

/** 造一个文字部件，例如标题、说明。 */
export function textPart(look: string) {
  return (props: PartProps) => (
    <Text testID={props.testID} class={`${look} ${props.class ?? ""}`}>
      {props.children}
    </Text>
  );
}
