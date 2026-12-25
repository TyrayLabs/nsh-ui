import type { JSX } from "nsh";
import { platform, Text, View } from "nsh";

/** 文字动效组件共有的属性。 */
export interface MovingTextProps {
  /** 是标题时写级别，1 到 6，读屏软件会当作标题。 */
  level?: number;
  /** 追加的 class：字号、粗细、颜色、对齐都写在这里。 */
  class?: string;
  testID?: string;
}

/** 动效文字的外壳：读屏软件只读一遍完整的句子，不读正在变的字。 */
export function Sentence(props: MovingTextProps & { label: string; children?: JSX.Element }) {
  return (
    <View
      testID={props.testID}
      role={props.level ? "header" : "text"}
      accessibilityLevel={props.level}
      accessibilityLabel={props.label}
      class={`relative text-foreground ${props.class ?? ""}`}
    >
      {props.children}
    </View>
  );
}

/** 字会伸出行框一点（例如 g 的尾巴），着色器的画面要多留这么多，才不会切掉。 */
export const overhang = 8;

/** 交给着色器画的字。网页上着色器取到的画面不认字距，所以那里的字距固定为正常，免得最后一个字被切掉。 */
export function ShaderInk(props: { text: string }) {
  return <Text class={platform.os === "web" ? "tracking-normal" : ""}>{props.text}</Text>;
}

/** 一个一个的字。带肤色的和拼起来的表情算一个。 */
export function letters(text: string): string[] {
  return text.match(/\p{Extended_Pictographic}(?:\uFE0F|\p{Emoji_Modifier}|\u200D\p{Extended_Pictographic})*|[^]\p{M}*/gu) ?? [];
}

const cjk = "\\u3040-\\u30ff\\u3400-\\u9fff\\uf900-\\ufaff\\uac00-\\ud7af";
/** 后面不能换行的标点，和前面不能换行的标点。 */
export const opening = "“‘（《「【";
export const closing = "，。！？；：、…”’）》」】";
const piece = new RegExp(`\\n|[^\\S\\n]+|[${opening}]*(?:[${cjk}]|[^\\s${cjk}${opening}${closing}]+)[${closing}]*|\\S`, "gu");

/** 拆成小块：英文按词，中文按字，标点跟着旁边的字，空白和换行单独一块。 */
export function pieces(text: string): string[] {
  return text.match(piece) ?? [];
}
