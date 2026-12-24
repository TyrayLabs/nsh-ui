import { Scroll, split, Text, View } from "nsh";
import { Button as BaseButton } from "nsh/base";
import { liveContext } from "../lib/live-context";
import type { PartProps } from "../lib/part";
import { Button, type ButtonProps } from "./button";
import { IconStyle } from "./icon";

export type AttachmentState = "idle" | "uploading" | "processing" | "error" | "done";
export type AttachmentSize = "default" | "sm" | "xs";

export interface AttachmentProps extends PartProps {
  /** 状态，默认 `done`。 */
  state?: AttachmentState;
  /** 大小，默认 `default`。 */
  size?: AttachmentSize;
  /** 方向，默认横向；竖向时图片在上，文字在下。 */
  orientation?: "horizontal" | "vertical";
}

interface Shape {
  state: AttachmentState;
  size: AttachmentSize;
  vertical: boolean;
}

const Current = liveContext<Shape>({ state: "done", size: "default", vertical: false });
const busy = (shape: Shape) => shape.state === "uploading" || shape.state === "processing";

const sizes: Record<AttachmentSize, string> = {
  default: "gap-2 rounded-xl p-2 text-sm",
  sm: "gap-2 rounded-xl p-1.5 text-xs",
  xs: "gap-1.5 rounded-lg p-1 text-xs",
};

/** 一个文件或图片附件。 */
export function Attachment(props: AttachmentProps) {
  const shape = (): Shape => ({
    state: props.state ?? "done",
    size: props.size ?? "default",
    vertical: props.orientation === "vertical",
  });
  const border = () =>
    ({ error: "border-destructive/30", idle: "border-dashed border-border" })[shape().state as string] ?? "border-border";
  return (
    <View
      testID={props.testID}
      accessibilityState={{ busy: busy(shape()) }}
      class={`shrink-0 border bg-card text-card-foreground transition-colors motion-reduce:transition-none focus-within:ring-1 focus-within:ring-ring/50 ${
        sizes[shape().size]
      } ${border()} ${shape().vertical ? "w-30" : "min-w-40 flex-row items-center self-start"} ${props.class ?? ""}`}
    >
      <Current.Provider value={shape()}>{() => props.children}</Current.Provider>
    </View>
  );
}

export interface AttachmentMediaProps extends PartProps {
  /** 放图标还是图片，默认 `icon`。 */
  variant?: "icon" | "image";
}

/** 附件的图标、图片或加载图标。 */
export function AttachmentMedia(props: AttachmentMediaProps) {
  const box = () => {
    const { vertical, size } = Current();
    if (vertical) return "w-full rounded-lg";
    return { default: "size-10 rounded-lg", sm: "size-8 rounded-lg", xs: "size-7 rounded-md" }[size];
  };
  const failed = () => Current().state === "error";
  const icon = () => (Current().vertical ? "size-6" : Current().size === "xs" ? "size-3.5" : "size-4");
  return (
    <View
      testID={props.testID}
      class={`aspect-square shrink-0 items-center justify-center overflow-hidden ${failed() ? "bg-destructive/10" : "bg-muted"} ${box()} ${
        props.variant === "image" && Current().state !== "done" && Current().state !== "idle" ? "opacity-60" : ""
      } ${props.class ?? ""}`}
    >
      <IconStyle.Provider value={`${icon()} ${failed() ? "tint-destructive" : "tint-foreground"}`}>{() => props.children}</IconStyle.Provider>
    </View>
  );
}

/** 附件的文字部分。 */
export function AttachmentContent(props: PartProps) {
  return (
    <View testID={props.testID} class={`gap-0.5 ${Current().vertical ? "px-1" : "min-w-0 flex-1 pr-1"} ${props.class ?? ""}`}>
      {props.children}
    </View>
  );
}

/** 文件名，放不下时省略。 */
export function AttachmentTitle(props: PartProps) {
  return (
    <Text
      testID={props.testID}
      class={`truncate leading-tight font-medium ${busy(Current()) ? "animate-pulse motion-reduce:animate-none" : ""} ${props.class ?? ""}`}
    >
      {props.children}
    </Text>
  );
}

/** 文件类型、大小或上传进度。 */
export function AttachmentDescription(props: PartProps) {
  return (
    <Text
      testID={props.testID}
      class={`truncate text-xs ${Current().state === "error" ? "text-destructive/80" : "text-muted-foreground"} ${props.class ?? ""}`}
    >
      {props.children}
    </Text>
  );
}

/** 附件右侧（竖向时是右上角）的操作。 */
export function AttachmentActions(props: PartProps) {
  return (
    <View
      testID={props.testID}
      class={`z-20 shrink-0 flex-row items-center ${Current().vertical ? "absolute top-3 right-3 gap-1" : ""} ${props.class ?? ""}`}
    >
      {props.children}
    </View>
  );
}

/** 附件的一个操作按钮，要写 `accessibilityLabel`。 */
export function AttachmentAction(props: ButtonProps) {
  const [own, rest] = split(props, ["variant", "size"]);
  return <Button {...rest} variant={own.variant ?? "ghost"} size={own.size ?? "icon-xs"} />;
}

/** 铺满附件的点击区，点一下打开文件；不会挡住 `AttachmentActions`。 */
export function AttachmentTrigger(props: { label: string; onPress: () => void; testID?: string }) {
  return (
    <BaseButton
      testID={props.testID}
      accessibilityLabel={props.label}
      onPress={props.onPress}
      class="absolute inset-0 z-10 rounded-xl outline-none hover:bg-foreground/5 focus-visible:ring-3 focus-visible:ring-ring/50"
    />
  );
}

/** 一排附件，放不下时横向滚动。 */
export function AttachmentGroup(props: PartProps) {
  return (
    <Scroll horizontal scrollbar={false} fadingEdgeLength={12} testID={props.testID} class={props.class}>
      <View class="flex-row gap-3 py-1">{props.children}</View>
    </Scroll>
  );
}
