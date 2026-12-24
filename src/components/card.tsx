import { Text, View } from "nsh";
import { liveContext } from "../lib/live-context";
import { type PartProps, textPart } from "../lib/part";
import { withText } from "../lib/text";

export interface CardProps extends PartProps {
  /** 大小，默认 `default`；`sm` 间距更小。 */
  size?: "default" | "sm";
}

const Small = liveContext(false);

/** 卡片，依次放 `CardHeader`、`CardContent`、`CardFooter`。 */
export function Card(props: CardProps) {
  const small = () => props.size === "sm";
  return (
    <View
      testID={props.testID}
      class={`overflow-hidden rounded-xl bg-card text-sm text-card-foreground ring-1 ring-foreground/10 ${
        small() ? "gap-3 py-3" : "gap-4 py-4"
      } ${props.class ?? ""}`}
    >
      <Small.Provider value={small()}>{() => props.children}</Small.Provider>
    </View>
  );
}

/** 卡片头部，放标题、说明和右上角的 `CardAction`。 */
export function CardHeader(props: PartProps) {
  return (
    <View testID={props.testID} class={`grid grid-cols-[1fr_auto] items-start gap-1 ${Small() ? "px-3" : "px-4"} ${props.class ?? ""}`}>
      {props.children}
    </View>
  );
}

/** 卡片标题。 */
export function CardTitle(props: PartProps) {
  return (
    <Text testID={props.testID} class={`col-start-1 font-medium leading-snug ${Small() ? "text-sm" : "text-base"} ${props.class ?? ""}`}>
      {props.children}
    </Text>
  );
}

/** 卡片说明。 */
export const CardDescription = textPart("col-start-1 text-sm text-muted-foreground");

/** 卡片头部右上角的操作。 */
export function CardAction(props: PartProps) {
  return (
    <View testID={props.testID} class={`col-start-2 row-span-2 row-start-1 self-start justify-self-end ${props.class ?? ""}`}>
      {withText(props.children)}
    </View>
  );
}

/** 卡片正文。 */
export function CardContent(props: PartProps) {
  return (
    <View testID={props.testID} class={`${Small() ? "px-3" : "px-4"} ${props.class ?? ""}`}>
      {withText(props.children)}
    </View>
  );
}

/** 卡片底部，贴着下边缘，有浅色底。 */
export function CardFooter(props: PartProps) {
  return (
    <View
      testID={props.testID}
      class={`flex-row items-center border-t border-border bg-muted/50 ${Small() ? "-mb-3 p-3" : "-mb-4 p-4"} ${props.class ?? ""}`}
    >
      {withText(props.children)}
    </View>
  );
}
