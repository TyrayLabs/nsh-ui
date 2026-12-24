import type { JSX } from "nsh";
import { Text, View } from "nsh";
import type { PartProps } from "../lib/part";

const variants = {
  h1: "text-4xl font-extrabold tracking-tight text-foreground",
  h2: "text-3xl font-semibold tracking-tight text-foreground",
  h3: "text-2xl font-semibold tracking-tight text-foreground",
  h4: "text-xl font-semibold tracking-tight text-foreground",
  p: "text-base leading-7 text-foreground",
  lead: "text-xl text-muted-foreground",
  large: "text-lg font-semibold text-foreground",
  small: "text-sm font-medium text-foreground",
  muted: "text-sm text-muted-foreground",
};

export type TypographyVariant = keyof typeof variants;

export interface TypographyProps extends PartProps {
  /** 文字的用途，默认 `p`（正文）。 */
  variant?: TypographyVariant;
}

/** 文章里的一段文字。`h1` 到 `h4` 会让读屏软件当作标题。 */
export function Typography(props: TypographyProps) {
  const variant = () => props.variant ?? "p";
  const level = () => (/^h\d$/.test(variant()) ? Number(variant()[1]) : undefined);
  return (
    <Text
      testID={props.testID}
      role={level() ? "header" : undefined}
      accessibilityLevel={level()}
      class={`${variants[variant()]} ${props.class ?? ""}`}
    >
      {props.children}
    </Text>
  );
}

/** 引用。 */
export function Blockquote(props: PartProps) {
  return (
    <View testID={props.testID} class={`border-l-2 border-border pl-6 ${props.class ?? ""}`}>
      <Text class="text-base leading-7 text-foreground italic">{props.children}</Text>
    </View>
  );
}

/** 行内代码，放在 `Typography` 或 `Text` 里。 */
export function InlineCode(props: PartProps) {
  return <Text class={`rounded-sm bg-muted font-mono text-sm font-semibold text-foreground ${props.class ?? ""}`}>{props.children}</Text>;
}

/** 无序列表，每一项一个元素。 */
export function TypographyList(props: { items: JSX.Element[]; class?: string }) {
  return (
    <View role="list" class={`ml-6 gap-2 ${props.class ?? ""}`}>
      {props.items.map((item) => (
        <View class="flex-row gap-3">
          <View class="mt-3 size-1.5 rounded-full bg-foreground" />
          <Text class="flex-1 text-base leading-7 text-foreground">{item}</Text>
        </View>
      ))}
    </View>
  );
}
