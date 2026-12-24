import type { JSX } from "nsh";
import { Text } from "nsh";

/**
 * 把子元素里的字符串和数字放进 `Text`：nsh 不显示直接写在视图里的文字。
 * 会变化的子元素是函数，包一层后仍然跟随变化。
 */
export function withText(child: unknown): JSX.Element {
  if (typeof child === "string" || typeof child === "number") return <Text>{child}</Text>;
  if (Array.isArray(child)) return child.map(withText) as JSX.Element;
  if (typeof child === "function") return (() => withText(child())) as JSX.Element;
  return child as JSX.Element;
}
