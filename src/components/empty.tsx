import { View } from "nsh";
import { type PartProps, textPart, viewPart } from "../lib/part";
import { withText } from "../lib/text";

/** 空状态：没有内容时，说明原因和下一步。加 `border border-dashed border-border` 有虚线框。 */
export const Empty = viewPart("w-full flex-1 items-center justify-center gap-4 rounded-xl p-6");

/** 空状态的上半部分，放图标、标题和说明。 */
export const EmptyHeader = viewPart("max-w-sm items-center gap-2");

export interface EmptyMediaProps extends PartProps {
  /** `icon` 给图标加浅色方块底，默认 `default` 没有底。 */
  variant?: "default" | "icon";
}

/** 空状态的图标或图片。 */
export function EmptyMedia(props: EmptyMediaProps) {
  return (
    <View
      testID={props.testID}
      class={`mb-2 shrink-0 flex-row items-center justify-center ${props.variant === "icon" ? "size-8 rounded-lg bg-muted" : ""} ${props.class ?? ""}`}
    >
      {withText(props.children)}
    </View>
  );
}

/** 空状态的标题。 */
export const EmptyTitle = textPart("text-center text-sm font-medium tracking-tight text-foreground");

/** 空状态的说明。 */
export const EmptyDescription = textPart("text-center text-sm/relaxed text-muted-foreground");

/** 空状态的操作区。 */
export const EmptyContent = viewPart("w-full max-w-sm items-center gap-2.5 text-sm");
