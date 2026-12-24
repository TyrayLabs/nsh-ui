import { type JSX, Scroll, split, View } from "nsh";
import { Dialog as BaseDialog, type DialogProps as BaseDialogProps } from "nsh/base";
import { backdrop } from "../lib/look";
import { ModalClose, ModalCorner, type ModalProps, ModalProvider, modalState, ModalText, type ModalTextProps, ModalTrigger } from "../lib/modal";

export interface DialogProps extends Omit<BaseDialogProps, "open" | "onOpenChange">, ModalProps {
  /** 显示右上角的关闭按钮，默认 `true`。 */
  showCloseButton?: boolean;
}

/** 窄屏时左右各留 16；最高占窗口的 5/6，上下自然避开刘海和底部横条。 */
const surface =
  "mx-4 my-auto max-h-5/6 shrink gap-4 rounded-xl bg-popover p-4 text-sm text-popover-foreground ring-1 ring-foreground/10 outline-none sm:mx-auto sm:w-full sm:max-w-sm";

/** 对话框：盖在页面上，处理完才能回到页面。读屏名字取自 `DialogTitle`。 */
export function Dialog(props: DialogProps) {
  const [own, rest] = split(props, ["trigger", "open", "defaultOpen", "onOpenChange", "showCloseButton", "class", "backdropClass", "children"]);
  const { open, change, parts } = modalState(own);
  return (
    <>
      <ModalTrigger trigger={own.trigger} onPress={() => change(true, "triggerPress")} />
      <BaseDialog
        animation="fade"
        accessibilityLabel={parts.title()}
        accessibilityDescription={parts.description()}
        {...rest}
        open={open()}
        onOpenChange={(e) => change(e.open, e.reason)}
        backdropClass={`${backdrop} ${own.backdropClass ?? ""}`}
        class={`${surface} ${own.class ?? ""}`}
      >
        <ModalProvider value={parts}>
          {own.children}
          <If when={own.showCloseButton !== false}>
            <ModalCorner class="top-2 right-2" />
          </If>
        </ModalProvider>
      </BaseDialog>
    </>
  );
}

export interface DialogPartProps {
  children?: JSX.Element;
  /** 追加的 class。 */
  class?: string;
  testID?: string;
}

/** 顶部：放标题和说明。 */
export function DialogHeader(props: DialogPartProps) {
  return (
    <View testID={props.testID} class={`gap-2 ${props.class ?? ""}`}>
      {props.children}
    </View>
  );
}

/** 标题，也是读屏软件念的对话框名字。 */
export function DialogTitle(props: ModalTextProps) {
  return <ModalText {...props} part="title" class={`pr-8 text-base leading-none font-medium ${props.class ?? ""}`} />;
}

/** 说明。 */
export function DialogDescription(props: ModalTextProps) {
  return <ModalText {...props} part="description" class={`text-sm text-muted-foreground ${props.class ?? ""}`} />;
}

/** 中间的内容。太长时只有这里滚动，标题和按钮一直可见。 */
export function DialogBody(props: DialogPartProps) {
  return (
    <Scroll testID={props.testID} class={`-mx-4 shrink ${props.class ?? ""}`}>
      <View class="gap-4 px-4">{props.children}</View>
    </Scroll>
  );
}

/** 底部：放按钮。窄屏时按钮上下排列。 */
export function DialogFooter(props: DialogPartProps) {
  return (
    <View
      testID={props.testID}
      class={`-mx-4 -mb-4 flex-col-reverse gap-2 rounded-b-xl border-t border-border bg-muted/50 p-4 sm:flex-row sm:justify-end ${props.class ?? ""}`}
    >
      {props.children}
    </View>
  );
}

/** 关闭对话框的按钮，默认 `outline`，其余属性与 `Button` 相同。 */
export const DialogClose = ModalClose;
