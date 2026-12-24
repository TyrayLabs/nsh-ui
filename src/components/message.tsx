import { context, signal, Text, View } from "nsh";
import { MessageAlign } from "../lib/align";
import { type PartProps, viewPart } from "../lib/part";

export interface MessageProps extends PartProps {
  /** 靠哪一边，默认 `start`；自己发的用 `end`。 */
  align?: "start" | "end";
}

/** 有没有底部文字。有的话头像往上移，仍然对齐气泡。 */
const Footer = context({ shown: (): boolean => false, show: () => {} });

/** 一条消息：头像，加上 `MessageContent` 里的气泡。 */
export function Message(props: MessageProps) {
  const align = () => props.align ?? "start";
  const shown = signal(false);
  return (
    <View
      testID={props.testID}
      class={`w-full gap-2 text-sm ${align() === "end" ? "flex-row-reverse" : "flex-row"} ${props.class ?? ""}`}
    >
      <MessageAlign.Provider value={align()}>
        <Footer.Provider value={{ shown, show: () => shown.set(true) }}>{() => props.children}</Footer.Provider>
      </MessageAlign.Provider>
    </View>
  );
}

/** 消息旁边的头像，对齐最后一个气泡的底部。 */
export function MessageAvatar(props: PartProps) {
  const footer = Footer();
  return (
    <View testID={props.testID} class={`min-w-8 shrink-0 items-center self-end ${footer.shown() ? "-translate-y-6.5" : ""} ${props.class ?? ""}`}>
      {props.children}
    </View>
  );
}

/** 消息的内容：气泡、附件，以及上下的小字。 */
export function MessageContent(props: PartProps) {
  return (
    <View testID={props.testID} class={`flex-1 gap-2.5 ${MessageAlign() === "end" ? "items-end" : "items-start"} ${props.class ?? ""}`}>
      {props.children}
    </View>
  );
}

/** 气泡上方的小字，例如名字。 */
export function MessageHeader(props: PartProps) {
  return (
    <Text testID={props.testID} class={`px-3 text-xs font-medium text-muted-foreground ${props.class ?? ""}`}>
      {props.children}
    </Text>
  );
}

/** 气泡下方的小字，例如“已送达”。 */
export function MessageFooter(props: PartProps) {
  Footer().show();
  return (
    <Text testID={props.testID} class={`px-3 text-xs font-medium text-muted-foreground ${props.class ?? ""}`}>
      {props.children}
    </Text>
  );
}

/** 同一个人连着发的几条消息。 */
export const MessageGroup = viewPart("gap-2");
