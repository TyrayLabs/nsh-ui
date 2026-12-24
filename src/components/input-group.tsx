import type { InputRef, JSX, Signal } from "nsh";
import { cleanup, context, signal, split, View } from "nsh";
import { claim, joinField } from "../lib/field-scope";
import { withText } from "../lib/text";
import { Button, type ButtonProps, type ButtonVariant } from "./button";
import { IconStyle } from "./icon";
import { type InputProps, TextControl } from "./input";
import type { TextareaProps } from "./textarea";

export type InputGroupAlign = "inline-start" | "inline-end" | "block-start" | "block-end";

interface GroupScope {
  addons: Record<InputGroupAlign, Signal<JSX.Element[]>>;
  control: Signal<{ focus: () => void; disabled: () => boolean; invalid: () => boolean } | null>;
  focused: Signal<boolean>;
}

const GroupContext = context<GroupScope | null>(null);
/** 附加内容里有没有按钮：有的话外边距要小一点。 */
const AddonContext = context<Signal<boolean> | null>(null);

interface PartProps {
  children?: JSX.Element;
  /** 追加的 class。 */
  class?: string;
  testID?: string;
}

/** 输入组：在输入框的四周放图标、文字或按钮，看起来是一个输入框。 */
export function InputGroup(props: PartProps) {
  const group: GroupScope = {
    addons: {
      "inline-start": signal<JSX.Element[]>([]),
      "inline-end": signal<JSX.Element[]>([]),
      "block-start": signal<JSX.Element[]>([]),
      "block-end": signal<JSX.Element[]>([]),
    },
    control: signal<{ focus: () => void; disabled: () => boolean; invalid: () => boolean } | null>(null),
    focused: signal(false),
  };
  const look = () => {
    if (group.control()?.disabled()) return "border-input bg-input/50 opacity-50 dark:bg-input/80";
    if (group.control()?.invalid())
      return "border-destructive ring-3 ring-destructive/20 dark:border-destructive/50 dark:bg-input/30 dark:ring-destructive/40";
    if (group.focused()) return "border-ring ring-3 ring-ring/50 dark:bg-input/30";
    return "border-input dark:bg-input/30";
  };
  return (
    <GroupContext.Provider value={group}>
      <View
        testID={props.testID}
        class={`min-h-8 w-full min-w-0 shrink rounded-lg border transition-colors motion-reduce:transition-none ${look()} ${props.class ?? ""}`}
      >
        {group.addons["block-start"]()}
        <View class="flex-1 flex-row items-center">
          {group.addons["inline-start"]()}
          <View class="min-w-0 flex-1">{props.children}</View>
          {group.addons["inline-end"]()}
        </View>
        {group.addons["block-end"]()}
      </View>
    </GroupContext.Provider>
  );
}

export interface InputGroupAddonProps extends PartProps {
  /** 放在输入框的哪一边，默认 `inline-start`（前面）；`block-*` 是上面和下面。写在哪里都可以。 */
  align?: InputGroupAlign;
}

const aligns: Record<InputGroupAlign, string> = {
  "inline-start": "self-stretch justify-center ps-2",
  "inline-end": "self-stretch justify-center pe-2",
  "block-start": "justify-start px-2.5 pt-2",
  "block-end": "justify-start px-2.5 pb-2",
};

/** 输入框旁边的内容。点它的空白处，输入框得到焦点。 */
export function InputGroupAddon(props: InputGroupAddonProps) {
  const group = GroupContext();
  const align = props.align ?? "inline-start";
  const button = signal(false);
  const tighter = () => (button() ? { "inline-start": "ps-0.75", "inline-end": "pe-0.75" }[align as string] ?? "" : "");
  const addon = (
    <AddonContext.Provider value={button}>
      <IconStyle.Provider value="size-4 tint-muted-foreground">
        <View
          testID={props.testID}
          focusable={false}
          onPress={() => group?.control()?.focus()}
          class={`flex-row items-center gap-2 text-sm font-medium text-muted-foreground select-none ${aligns[align]} ${tighter()} ${props.class ?? ""}`}
        >
          <AddonContent>{props.children}</AddonContent>
        </View>
      </IconStyle.Provider>
    </AddonContext.Provider>
  );
  // 交给 InputGroup 摆放：nsh 没有 order-*，不能靠 class 换位置。
  const slot = group?.addons[align];
  slot?.update((list) => [...list, addon]);
  cleanup(() => slot?.update((list) => list.filter((item) => item !== addon)));
  return slot ? null : addon;
}

function AddonContent(props: { children?: JSX.Element }) {
  return withText(props.children);
}

export type InputGroupButtonSize = "xs" | "sm" | "icon-xs" | "icon-sm";

export interface InputGroupButtonProps extends Omit<ButtonProps, "size"> {
  /** 种类，默认 `ghost`。 */
  variant?: ButtonVariant;
  /** 大小，默认 `xs`。`icon-*` 只放图标，要写 `accessibilityLabel`。 */
  size?: InputGroupButtonSize;
}

const buttonSizes: Record<InputGroupButtonSize, [ButtonProps["size"], string]> = {
  xs: ["sm", "min-h-6 px-1.5 text-sm"],
  sm: ["default", ""],
  "icon-xs": ["icon-sm", "size-6"],
  "icon-sm": ["icon", ""],
};

/** 输入组里的按钮，放在 `InputGroupAddon` 里。 */
export function InputGroupButton(props: InputGroupButtonProps) {
  claim(AddonContext() ?? undefined, true, false);
  const [own, rest] = split(props, ["variant", "size", "iconStart", "iconEnd", "class", "children"]);
  const size = () => buttonSizes[own.size ?? "xs"];
  const ghost = () => (own.variant ?? "ghost") === "ghost";
  return (
    <Button
      {...rest}
      variant={own.variant ?? "ghost"}
      size={size()[0]}
      iconStart={own.iconStart && <ButtonContent muted={ghost()}>{own.iconStart}</ButtonContent>}
      iconEnd={own.iconEnd && <ButtonContent muted={ghost()}>{own.iconEnd}</ButtonContent>}
      class={`group/addon-button ${size()[1]} ${ghost() ? "text-muted-foreground hover:text-foreground" : ""} ${own.class ?? ""}`}
    >
      <ButtonContent muted={ghost()}>{own.children}</ButtonContent>
    </Button>
  );
}

/** `ghost` 按钮平时和旁边的文字一样浅，悬停时变深，图标也要跟着变。 */
function ButtonContent(props: { muted: boolean; children?: JSX.Element }) {
  const style = IconStyle();
  return (
    <IconStyle.Provider
      value={props.muted ? `${style} tint-muted-foreground group-hover/addon-button:tint-foreground` : style}
    >
      <AddonContent>{props.children}</AddonContent>
    </IconStyle.Provider>
  );
}

/** 输入组里的文字，可以和图标放在一起。 */
export function InputGroupText(props: PartProps) {
  return (
    <View testID={props.testID} class={`flex-row items-center gap-2 text-sm text-muted-foreground ${props.class ?? ""}`}>
      {withText(props.children)}
    </View>
  );
}

function GroupControl(props: InputProps) {
  const group = GroupContext();
  let input: InputRef | undefined;
  const field = joinField(props);
  claim(group?.control, { focus: () => input?.focus(), disabled: field.disabled, invalid: field.invalid }, null);
  const has = (align: InputGroupAlign) => (group?.addons[align]().length ?? 0) > 0;
  return (
    <TextControl
      {...props}
      ref={(node) => {
        input = node;
        if (typeof props.ref === "function") props.ref(node);
      }}
      onFocus={() => {
        group?.focused.set(true);
        props.onFocus?.();
      }}
      onBlur={() => {
        group?.focused.set(false);
        props.onBlur?.();
      }}
      class={`min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none ${has("inline-start") ? "ps-1.5" : "ps-2.5"} ${
        has("inline-end") ? "pe-1.5" : "pe-2.5"
      } ${props.class ?? ""}`}
    />
  );
}

/** 输入组里的单行输入框。 */
export function InputGroupInput(props: InputProps) {
  const group = GroupContext();
  const pad = () =>
    `${group?.addons["block-end"]().length ? "pt-3" : "pt-1"} ${group?.addons["block-start"]().length ? "pb-3" : "pb-1"}`;
  return <GroupControl {...props} class={`${pad()} ${props.class ?? ""}`} />;
}

/** 输入组里的多行输入框。 */
export function InputGroupTextarea(props: TextareaProps) {
  return <GroupControl {...props} multiline class={`min-h-16 py-2 ${props.class ?? ""}`} />;
}
