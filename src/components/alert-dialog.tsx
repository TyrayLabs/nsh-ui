import { context, type Signal, signal, split, View } from "nsh";
import { Button, type ButtonProps } from "./button";
import { Dialog, DialogFooter, type DialogPartProps, type DialogProps } from "./dialog";
import { IconStyle } from "./icon";
import { ModalClose, ModalText, type ModalTextProps } from "../lib/modal";

export interface AlertDialogProps extends Omit<DialogProps, "role" | "closeOnBackdropPress" | "showCloseButton"> {
  /** 大小，默认 `default`。`sm` 更窄，文字居中，两个按钮平分宽度。 */
  size?: "default" | "sm";
}

const Alert = context<{ small: () => boolean; media: Signal<boolean> }>({ small: () => false, media: signal(false) });

/** 确认对话框：用户必须做出选择。只能用里面的按钮或 Escape 关闭，点外面不关闭。 */
export function AlertDialog(props: AlertDialogProps) {
  const [own, rest] = split(props, ["size", "class", "children"]);
  const small = () => own.size === "sm";
  const media = signal(false);
  return (
    <Dialog
      {...rest}
      role="alertdialog"
      closeOnBackdropPress={false}
      showCloseButton={false}
      class={`max-sm:mx-auto max-sm:w-xs ${small() ? "sm:max-w-xs" : ""} ${own.class ?? ""}`}
    >
      <Alert.Provider value={{ small, media }}>{() => own.children}</Alert.Provider>
    </Dialog>
  );
}

/** 顶部：放图标、标题和说明。 */
export function AlertDialogHeader(props: DialogPartProps) {
  const { small, media } = Alert();
  const wide = () => (small() ? "" : media() ? "sm:grid sm:grid-cols-[auto_1fr] sm:items-start sm:gap-x-4" : "sm:items-start");
  return (
    <View testID={props.testID} class={`items-center gap-1.5 ${wide()} ${props.class ?? ""}`}>
      {props.children}
    </View>
  );
}

/** 标题上方（宽屏时左侧）的图标。 */
export function AlertDialogMedia(props: DialogPartProps) {
  const { small, media } = Alert();
  media.set(true);
  return (
    <View
      testID={props.testID}
      class={`mb-2 size-10 items-center justify-center rounded-md bg-muted ${small() ? "" : "sm:row-span-2"} ${props.class ?? ""}`}
    >
      <IconStyle.Provider value="size-6 tint-foreground">{() => props.children}</IconStyle.Provider>
    </View>
  );
}

/** 文字的对齐：窄屏和 `sm` 居中，其他靠左；左侧有图标时排在图标右边。 */
function aligned() {
  const { small, media } = Alert();
  return () => `text-center ${small() ? "" : `sm:text-left ${media() ? "sm:col-start-2" : ""}`}`;
}

/** 标题，也是读屏软件念的名字。 */
export function AlertDialogTitle(props: ModalTextProps) {
  const align = aligned();
  return <ModalText {...props} part="title" class={`text-base font-medium ${align()} ${props.class ?? ""}`} />;
}

/** 说明：确认后会发生什么。 */
export function AlertDialogDescription(props: ModalTextProps) {
  const align = aligned();
  return <ModalText {...props} part="description" class={`text-sm text-muted-foreground ${align()} ${props.class ?? ""}`} />;
}

/** 底部：先放取消，再放确认。 */
export function AlertDialogFooter(props: DialogPartProps) {
  const { small } = Alert();
  return <DialogFooter {...props} class={`${small() ? "grid grid-cols-2 sm:grid" : ""} ${props.class ?? ""}`} />;
}

/** 取消按钮，按下后关闭。 */
export const AlertDialogCancel = ModalClose;

export interface AlertDialogActionProps extends ButtonProps {
  /** 按下后关闭，默认 `true`。要等操作完成再关闭时设为 `false`，自己改 `open`。 */
  closeOnPress?: boolean;
}

/** 确认按钮，默认 `default`；危险操作用 `destructive`。 */
export function AlertDialogAction(props: AlertDialogActionProps) {
  const [own, rest] = split(props, ["closeOnPress"]);
  return own.closeOnPress === false ? <Button {...rest} /> : <ModalClose variant="default" {...rest} />;
}
