import type { JSX, Signal, ViewRef } from "nsh";
import { cleanup, context, signal, Text, View } from "nsh";
import { claim, createFieldScope, FieldContext, type FieldState, nameFrom, remember } from "../lib/field-scope";
import { withText } from "../lib/text";
import { Label, type LabelProps } from "./label";
import { Separator } from "./separator";

interface PartProps {
  children?: JSX.Element;
  /** 追加的 class。 */
  class?: string;
  testID?: string;
}

/** 一组字段的标题，说明文字要知道它是哪一种。 */
const FieldSetContext = context<{ name: Signal<string>; legend: Signal<"legend" | "label" | null> } | null>(null);

/** 一组相关的字段。标题用 `FieldLegend`，读屏软件会念成这一组的名字。 */
export function FieldSet(props: PartProps) {
  const set = { name: signal(""), legend: signal<"legend" | "label" | null>(null) };
  return (
    <View
      testID={props.testID}
      role="group"
      accessible={false}
      accessibilityLabel={set.name() || undefined}
      class={`gap-4 ${props.class ?? ""}`}
    >
      <FieldSetContext.Provider value={set}>{() => props.children}</FieldSetContext.Provider>
    </View>
  );
}

export interface FieldLegendProps extends PartProps {
  /** 大小：`legend`（默认）是小节标题，`label` 和标签一样大。 */
  variant?: "legend" | "label";
}

/** `FieldSet` 的标题。 */
export function FieldLegend(props: FieldLegendProps) {
  const set = FieldSetContext();
  const variant = () => props.variant ?? "legend";
  claim(set?.legend, variant(), null);
  return (
    <Text
      testID={props.testID}
      class={`mb-1.5 font-medium text-foreground ${variant() === "label" ? "text-sm" : "text-base"} ${props.class ?? ""}`}
    >
      {nameFrom(() => props.children, set?.name)}
    </Text>
  );
}

/** 从上到下排列多个 `Field`。`responsive` 的 `Field` 按它的宽度切换横竖。 */
export function FieldGroup(props: PartProps) {
  return (
    <View testID={props.testID} class={`@container/field-group w-full gap-5 ${props.class ?? ""}`}>
      {props.children}
    </View>
  );
}

export interface FieldProps extends PartProps, FieldState {
  /** 方向：`vertical`（默认）标签在上，`horizontal` 排成一行，`responsive` 空间够时排成一行。 */
  orientation?: "vertical" | "horizontal" | "responsive";
  /** 没通过检查：标签变红，控件显示出错样式，读屏软件会念出错。原因写在 `FieldError` 里。 */
  invalid?: boolean;
  /** 禁用里面的控件，标签和标题变淡。 */
  disabled?: boolean;
}

/** 一个字段：标签、一个控件、说明和出错文字。放在一起就自动联系，不用写 id。 */
export function Field(props: FieldProps) {
  const outer = FieldContext();
  const field = outer?.fromLabel ? outer : createFieldScope(false);
  claim(field.state, props, {});
  if (field.fromLabel) claim(field.card, true, false);
  const look = () => {
    const align = field.content() ? "items-start" : "items-center";
    if (props.orientation === "horizontal") return `flex-row ${align}`;
    if (props.orientation !== "responsive") return "";
    return field.content() ? "@md/field-group:flex-row @md/field-group:items-start" : "@md/field-group:flex-row @md/field-group:items-center";
  };
  return (
    <FieldContext.Provider value={field}>
      <View testID={props.testID} class={`w-full shrink gap-2 ${look()} ${field.card() ? "p-2.5" : ""} ${props.class ?? ""}`}>
        {props.children}
      </View>
    </FieldContext.Provider>
  );
}

/** 横排的 `Field` 里，把标签和说明叠成一列，占满剩余宽度。 */
export function FieldContent(props: PartProps) {
  claim(FieldContext()?.content, true, false);
  return (
    <View testID={props.testID} class={`flex-1 gap-0.5 leading-snug ${props.class ?? ""}`}>
      {props.children}
    </View>
  );
}

/** 字段的标签。把整个 `Field` 放进来，就成了可以点选的卡片。 */
export function FieldLabel(props: LabelProps) {
  const field = FieldContext();
  const grow = () => {
    const orientation = field?.state().orientation;
    if (field?.content()) return "";
    return orientation === "horizontal" ? "flex-auto" : orientation === "responsive" ? "@md/field-group:flex-auto" : "";
  };
  return <Label {...props} class={`leading-snug ${grow()} ${props.class ?? ""}`} />;
}

/** 样子和标签一样的标题，点它没有反应。用在选项卡片和滑块上。 */
export function FieldTitle(props: PartProps) {
  const field = FieldContext();
  return (
    <View
      testID={props.testID}
      class={`flex-row items-center gap-2 text-sm font-medium ${
        field?.state().invalid ? "text-destructive" : "text-foreground"
      } ${field?.state().disabled ? "opacity-50" : ""} ${props.class ?? ""}`}
    >
      {withText(nameFrom(() => props.children, field?.label))}
    </View>
  );
}

/** 登记一段文字，读屏软件念完控件的名字后接着念它。 */
function describes(slot: Signal<ViewRef | null> | undefined) {
  let node: ViewRef | null = null;
  cleanup(() => slot?.update((now) => (now === node ? null : now)));
  return (view: ViewRef) => {
    node = view;
    slot?.set(view);
  };
}

/** 说明文字。在 `Field` 里时，读屏软件念完控件的名字后会念它。 */
export function FieldDescription(props: PartProps) {
  const field = FieldContext();
  const set = FieldSetContext();
  return (
    <Text
      ref={describes(field?.description)}
      testID={props.testID}
      class={`text-left text-sm leading-normal font-normal text-muted-foreground ${
        !field && set?.legend() === "legend" ? "-mt-1.5" : ""
      } ${props.class ?? ""}`}
    >
      {props.children}
    </Text>
  );
}

/** 两组字段之间的分隔线，中间可以写几个字。 */
export function FieldSeparator(props: PartProps) {
  const children = remember(() => props.children);
  return (
    <View testID={props.testID} class={`-my-2 h-5 items-center justify-center ${props.class ?? ""}`}>
      <Separator class="absolute inset-x-0 top-1/2" />
      <If when={children()}>
        <Text class="bg-background px-2 text-sm text-muted-foreground">{children()}</Text>
      </If>
    </View>
  );
}

export interface FieldErrorProps extends PartProps {
  /** 检查得到的多条错误，相同的只显示一次。写了 `children` 时不用它。 */
  errors?: ({ message?: string } | undefined)[];
}

/** 出错的原因。没有内容时不占位置；出现时读屏软件会念出来。 */
export function FieldError(props: FieldErrorProps) {
  const written = remember(() => props.children);
  const messages = () => [...new Set((props.errors ?? []).flatMap((error) => error?.message || []))];
  return (
    <If when={written() || messages().length > 0}>
      <ErrorText testID={props.testID} class={props.class}>
        <If when={written()} else={<Messages list={messages()} />}>
          {withText(written)}
        </If>
      </ErrorText>
    </If>
  );
}

function ErrorText(props: PartProps) {
  return (
    <View
      ref={describes(FieldContext()?.error)}
      testID={props.testID}
      role="alert"
      accessibilityLiveRegion="polite"
      class={`text-sm font-normal text-destructive ${props.class ?? ""}`}
    >
      {props.children}
    </View>
  );
}

function Messages(props: { list: string[] }) {
  return (
    <If when={props.list.length > 1} else={<Text>{props.list[0]}</Text>}>
      <View class="gap-1">
        <Each of={props.list}>
          {(message) => (
            <View class="flex-row gap-2 pl-1">
              <View class="mt-2 size-1 rounded-full bg-destructive" />
              <Text class="flex-1">{message()}</Text>
            </View>
          )}
        </Each>
      </View>
    </If>
  );
}
