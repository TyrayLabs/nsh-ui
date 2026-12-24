// 对话框和侧边面板共用：触发控件、开关状态、标题和关闭按钮。
import { computed, context, effect, type JSX, type Signal, signal, Text } from "nsh";
import { type OpenChangeReason, Popover } from "nsh/base";
import { Button, type ButtonProps } from "../components/button";
import { Icon } from "../components/icon";

/** 打开或关闭的原因。`closePress`：按了里面的关闭按钮。 */
export type ModalReason = OpenChangeReason | "closePress";

export interface ModalProps {
  /** 打开它的控件。不写时用 `open` 控制。 */
  trigger?: JSX.Element;
  /** 是否打开，由应用控制。不写时组件自己保存。 */
  open?: boolean;
  /** 没写 `open` 时，一开始是否打开，默认 `false`。 */
  defaultOpen?: boolean;
  /** 打开或关闭时调用，带原因。 */
  onOpenChange?: (event: { open: boolean; reason: ModalReason }) => void;
}

interface ModalParts {
  close: () => void;
  title: Signal<string | undefined>;
  description: Signal<string | undefined>;
}

const Modal = context<ModalParts | null>(null);
export const ModalProvider = Modal.Provider;

/** 开关状态：应用给了 `open` 就跟随它，否则自己保存。 */
export function modalState(props: ModalProps) {
  const kept = signal(props.defaultOpen ?? false);
  const change = (open: boolean, reason: ModalReason) => {
    kept.set(open);
    props.onOpenChange?.({ open, reason });
  };
  const parts: ModalParts = {
    close: () => change(false, "closePress"),
    title: signal<string | undefined>(undefined),
    description: signal<string | undefined>(undefined),
  };
  return { open: () => props.open ?? kept(), change, parts };
}

/** 触发控件。借用 `Popover` 接收按下，它自己的弹出框一直不打开。 */
export function ModalTrigger(props: { trigger?: JSX.Element; onPress: () => void }) {
  return (
    <If when={props.trigger}>
      <Popover open={false} onOpenChange={(e) => e.open && props.onPress()} trigger={props.trigger} />
    </If>
  );
}

function plainText(child: unknown): string {
  if (typeof child === "function") return plainText(child());
  if (Array.isArray(child)) return child.map(plainText).join("");
  return typeof child === "string" || typeof child === "number" ? String(child) : "";
}

export interface ModalTextProps {
  children?: JSX.Element;
  /** 追加的 class。 */
  class?: string;
  testID?: string;
}

/** 标题或说明。文字同时作为整个弹层的读屏名字或说明。 */
export function ModalText(props: ModalTextProps & { part: "title" | "description" }) {
  const target = Modal()?.[props.part];
  const child = computed<JSX.Element>(() => props.children);
  effect(() => target?.set(plainText(child()) || undefined));
  return (
    <Text testID={props.testID} role={props.part === "title" ? "header" : undefined} class={props.class}>
      {child()}
    </Text>
  );
}

/** 按下后关闭所在弹层的按钮。 */
export function ModalClose(props: ButtonProps) {
  const modal = Modal();
  return (
    <Button
      variant="outline"
      {...props}
      onPress={() => {
        props.onPress?.();
        modal?.close();
      }}
    />
  );
}

/** 右上角的关闭按钮。 */
export function ModalCorner(props: { class: string }) {
  return (
    <ModalClose variant="ghost" size="icon-sm" accessibilityLabel="关闭" class={`absolute ${props.class}`}>
      <Icon name="x" />
    </ModalClose>
  );
}
