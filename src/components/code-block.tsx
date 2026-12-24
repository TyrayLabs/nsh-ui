import type { JSX, ViewProps } from "nsh";
import { announce, cleanup, Clipboard, context, signal, split, Text, View } from "nsh";
import { TextView } from "nsh/base";
import { withText } from "../lib/text";
import { Button, type ButtonProps } from "./button";
import { Icon, IconStyle } from "./icon";
import { ScrollArea } from "./scroll-area";

/** 一行的种类：新增、删除、强调。 */
export type CodeBlockLineVariant = "added" | "removed" | "highlighted";

export interface CodeBlockProps extends ViewProps {
  /** 种类，默认 `default`。`destructive` 用于报错输出。 */
  variant?: "default" | "destructive";
  /** 大小，默认 `default`。 */
  size?: "default" | "sm";
}

const Look = context<{ destructive: () => boolean; small: () => boolean }>({ destructive: () => false, small: () => false });
const InHeader = context(false);

/** 代码块。里面放 `CodeBlockHeader`、`CodeBlockContent`、`CodeBlockFooter`。 */
export function CodeBlock(props: CodeBlockProps) {
  const [own, rest] = split(props, ["variant", "size", "class", "children"]);
  const destructive = () => own.variant === "destructive";
  return (
    <View
      {...rest}
      class={`group/code-block relative w-full overflow-hidden rounded-lg border ${
        destructive() ? "border-destructive/30 dark:border-destructive/40" : "border-input dark:bg-input/30"
      } ${own.class ?? ""}`}
    >
      <Look.Provider value={{ destructive, small: () => own.size === "sm" }}>{() => own.children}</Look.Provider>
    </View>
  );
}

/** 标题栏，里面放 `CodeBlockTitle` 和 `CodeBlockActions`。 */
export function CodeBlockHeader(props: ViewProps) {
  const [own, rest] = split(props, ["class", "children"]);
  const { small } = Look();
  return (
    <View {...rest} class={`-mb-1 flex-row items-center gap-2 ${small() ? "px-2.5 pt-2.5" : "px-3 pt-3"} ${own.class ?? ""}`}>
      <InHeader.Provider value={true}>{() => own.children}</InHeader.Provider>
    </View>
  );
}

/** 标题，可以带图标，放不下时省略。 */
export function CodeBlockTitle(props: ViewProps) {
  const [own, rest] = split(props, ["class", "children"]);
  const { small, destructive } = Look();
  return (
    <View
      {...rest}
      class={`min-w-0 shrink flex-row items-center gap-1.5 truncate font-medium ${small() ? "text-xs" : "text-sm"} ${
        destructive() ? "text-destructive" : "text-foreground"
      } ${own.class ?? ""}`}
    >
      <IconStyle.Provider value={`size-3.5 ${destructive() ? "tint-destructive" : "tint-muted-foreground"}`}>
        {() => withText(own.children)}
      </IconStyle.Provider>
    </View>
  );
}

/** 一组操作按钮。放在标题栏里靠右；直接放在 `CodeBlock` 里时浮在右上角，指针移入才出现。 */
export function CodeBlockActions(props: ViewProps) {
  const [own, rest] = split(props, ["class", "children"]);
  const { small } = Look();
  const place = InHeader()
    ? () => "-my-1 ms-auto -me-1.5"
    : () =>
        `absolute z-10 rounded-md bg-background ring-1 ring-foreground/10 opacity-0 transition-opacity motion-reduce:transition-none group-hover/code-block:opacity-100 group-focus-within/code-block:opacity-100 pointer-coarse:opacity-100 ${
          small() ? "end-1.5 top-1.5" : "end-2 top-2"
        }`;
  return (
    <View {...rest} class={`shrink-0 flex-row items-center gap-1 ${place()} ${own.class ?? ""}`}>
      {own.children}
    </View>
  );
}

export interface CodeBlockCopyButtonProps extends Omit<ButtonProps, "children" | "onPress"> {
  /** 要复制的文字。 */
  value: string;
}

/** 复制按钮。复制成功后图标变成对勾，2 秒后变回来。 */
export function CodeBlockCopyButton(props: CodeBlockCopyButtonProps) {
  const [own, rest] = split(props, ["value"]);
  const { destructive } = Look();
  const copied = signal(false);
  let timer: ReturnType<typeof setTimeout> | undefined;
  cleanup(() => clearTimeout(timer));
  const copy = async () => {
    if ((await Clipboard.writeText(own.value)) === "failed") return;
    copied.set(true);
    announce("已复制");
    clearTimeout(timer);
    timer = setTimeout(() => copied.set(false), 2000);
  };
  return (
    <Button variant="ghost" size="icon-xs" accessibilityLabel={copied() ? "已复制" : "复制"} {...rest} onPress={copy}>
      <Icon name={copied() ? "check" : "copy"} class={destructive() ? "tint-destructive" : "tint-muted-foreground"} />
    </Button>
  );
}

export interface CodeBlockContentProps {
  /** 代码或终端输出。 */
  code: string;
  /** 语言，如 `ts`、`rust`、`json`，决定语法颜色。不写就是纯文字。 */
  language?: string;
  /** 显示行号，默认不显示。 */
  lineNumbers?: boolean;
  /** 第一行的行号，默认 1。 */
  startLine?: number;
  /** 给某些行加底色，键是从 1 开始数的第几行：`{ 3: "removed", 4: "added" }`。 */
  lineVariants?: Record<number, CodeBlockLineVariant>;
  /** 长的行自动换行，默认横向滚动。有行号或行底色时不换行，否则对不齐。 */
  wrap?: boolean;
  /** 追加的 class。写 `max-h-*` 后，超出时纵向滚动。 */
  class?: string;
  testID?: string;
}

const lineLook: Record<CodeBlockLineVariant, string> = {
  added: "bg-muted",
  removed: "bg-destructive/10",
  highlighted: "bg-muted",
};

/** 代码内容。长的行横向滚动，或用 `wrap` 换行；可以选中复制，行号和增删标记不会被复制。 */
export function CodeBlockContent(props: CodeBlockContentProps) {
  const { small, destructive } = Look();
  const code = () => props.code.replace(/\n$/, "");
  const lines = () => code().split("\n");
  // 行号、底色和代码用同样的字体和行高，行才对得齐。
  const type = () => `font-mono ${small() ? "text-xs/5" : "text-sm/5.5"}`;
  const side = () => (small() ? "px-2.5" : "px-3");
  const wrap = () => !!props.wrap && !props.lineNumbers && !props.lineVariants;
  const numbers = () => lines().map((_, i) => i + (props.startLine ?? 1)).join("\n");
  return (
    <ScrollArea testID={props.testID} class={props.class}>
      <View class={`relative ${small() ? "py-2.5" : "py-3"}`}>
        <If when={props.lineVariants}>
          <View class={`absolute inset-x-0 ${small() ? "top-2.5" : "top-3"}`} accessibilityElementsHidden>
            {lines().map((_, i) => {
              const variant = props.lineVariants?.[i + 1];
              return (
                <View class={`ps-1 ${variant ? lineLook[variant] : ""}`}>
                  <Text class={`${type()} select-none ${variant === "removed" ? "text-destructive" : "text-muted-foreground"}`}>
                    {variant === "added" ? "+" : variant === "removed" ? "−" : " "}
                  </Text>
                </View>
              );
            })}
          </View>
        </If>
        <View class="flex-row">
          <If when={props.lineNumbers}>
            <Text class={`${type()} min-w-9 ps-3 text-right text-muted-foreground select-none`} accessibilityElementsHidden>
              {numbers()}
            </Text>
          </If>
          <TextView
            class="min-w-0 flex-1"
            selectable
            codeBlockLanguageLabel={false}
            document={{ blocks: [{ type: "codeBlock", code: code(), language: props.language, wrap: wrap() }] }}
            classes={{
              codeBlock: "rounded-none border-0 bg-transparent",
              codeBlockCode: `p-0 ${side()} ${type()} ${destructive() ? "text-destructive" : "text-foreground"}`,
            }}
          />
        </View>
      </View>
    </ScrollArea>
  );
}

/** 底栏，放一行说明，例如退出码。 */
export function CodeBlockFooter(props: ViewProps) {
  const [own, rest] = split(props, ["class", "children"]);
  const { small } = Look();
  return (
    <View
      {...rest}
      class={`-mt-1 flex-row items-center gap-2 text-muted-foreground ${small() ? "px-2.5 pb-2.5 text-xs" : "px-3 pb-3 text-sm"} ${own.class ?? ""}`}
    >
      <IconStyle.Provider value="size-3.5 tint-muted-foreground">{() => withText(own.children)}</IconStyle.Provider>
    </View>
  );
}
