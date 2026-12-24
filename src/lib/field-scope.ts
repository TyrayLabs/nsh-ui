// 把标签、说明、出错文字和控件联系起来。Field 和 Label 提供，控件读取。
import type { JSX, Signal, ViewRef } from "nsh";
import { cleanup, computed, context, effect, signal } from "nsh";

/** 控件告诉标签的事。 */
export interface FieldControl {
  /** 点标签时做什么：输入框得到焦点，勾选框切换。 */
  activate: () => void;
  disabled: () => boolean;
  /** 是否选中，选项卡片用它改变外观。 */
  checked?: () => boolean;
}

/** `Field` 的属性里，标签和控件要知道的部分。 */
export interface FieldState {
  orientation?: "vertical" | "horizontal" | "responsive";
  invalid?: boolean;
  disabled?: boolean;
}

/** 一个标签和一个控件共用的状态。 */
export interface FieldScope {
  label: Signal<string>;
  description: Signal<ViewRef | null>;
  error: Signal<ViewRef | null>;
  control: Signal<FieldControl | null>;
  /** 里面有 `FieldContent`：横排时改为顶端对齐。 */
  content: Signal<boolean>;
  /** 直接放 `Field` 的属性，读的时候才取值，所以会跟着变。 */
  state: Signal<FieldState>;
  /** 标签里放了 `Field`：整个标签是一张选项卡片。 */
  card: Signal<boolean>;
  /** 由标签建立的，放进来的 `Field` 与它共用。 */
  fromLabel: boolean;
}

export const FieldContext = context<FieldScope | null>(null);

export function createFieldScope(fromLabel: boolean): FieldScope {
  return {
    label: signal(""),
    description: signal<ViewRef | null>(null),
    error: signal<ViewRef | null>(null),
    control: signal<FieldControl | null>(null),
    content: signal(false),
    state: signal<FieldState>({}),
    card: signal(false),
    fromLabel,
  };
}

/** 占用一个位置，组件移除时还回去。 */
export function claim<T>(slot: Signal<T> | undefined, value: T, empty: T) {
  if (!slot) return;
  slot.set(value);
  cleanup(() => slot.update((now) => (now === value ? empty : now)));
}

/** 子元素要显示一次、念一次：记住结果，免得做两遍。传进来的是读取它的函数，变化时重新读取。 */
export function remember(children: () => JSX.Element): () => JSX.Element {
  const each = (child: JSX.Element): JSX.Element => {
    if (Array.isArray(child)) return child.map(each);
    return typeof child === "function" ? computed(child as () => JSX.Element) : child;
  };
  return computed(() => each(children()));
}

/** 子元素里直接写的文字。 */
function textOf(child: JSX.Element): string {
  if (typeof child === "function") return textOf(child());
  if (Array.isArray(child)) return child.map(textOf).join("");
  return typeof child === "string" || typeof child === "number" ? String(child) : "";
}

/** 把子元素里的文字登记为读屏名字，返回用来显示的子元素。 */
export function nameFrom(children: () => JSX.Element, name: Signal<string> | undefined): () => JSX.Element {
  const shown = remember(children);
  effect(() => {
    const text = textOf(shown).trim();
    if (text) name?.set(text);
  });
  return shown;
}

interface ControlProps {
  accessibilityLabel?: string | null;
  accessibilityDescribedBy?: ViewRef | null;
  invalid?: boolean;
  disabled?: boolean;
}

/**
 * 控件在 `Field` 或 `Label` 里时，从那里取读屏名字、说明、出错和禁用；控件自己写了的优先。
 * `control` 不写表示点标签没有反应（例如一组单选）。
 */
export function joinField(own: ControlProps, control?: Omit<FieldControl, "disabled">) {
  const field = FieldContext();
  const disabled = () => own.disabled ?? field?.state().disabled ?? false;
  if (control) claim(field?.control, { ...control, disabled }, null);
  return {
    label: () => own.accessibilityLabel ?? (field?.label() || undefined),
    describedBy: () => own.accessibilityDescribedBy ?? field?.error() ?? field?.description() ?? undefined,
    invalid: () => own.invalid ?? field?.state().invalid ?? false,
    disabled,
    /** 被标签包着，禁用时由标签整体变淡。 */
    inLabel: () => (field?.fromLabel ?? false) && !field?.card(),
    /** 旁边是多行内容，勾选框要下移一点和第一行对齐。 */
    besideContent: () => field?.content() ?? false,
    /** 在选项卡片里，焦点光环由卡片显示。 */
    inCard: () => field?.card() ?? false,
  };
}
