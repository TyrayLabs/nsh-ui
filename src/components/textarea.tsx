import { field } from "../lib/look";
import { type InputProps, TextControl } from "./input";

export type TextareaProps = Omit<InputProps, "multiline">;

/** 多行输入框，至少三行高，跟着内容长高。用 `max-h-*` 限制高度后，超出的部分滚动。 */
export function Textarea(props: TextareaProps) {
  return <TextControl {...props} multiline class={`min-h-16 w-full min-w-0 shrink px-2.5 py-2 ${field} ${props.class ?? ""}`} />;
}
