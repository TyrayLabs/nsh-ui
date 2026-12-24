import { split } from "nsh";
import { ModalClose, type ModalTextProps } from "../lib/modal";
import { Sheet, SheetBody, SheetDescription, SheetFooter, SheetHeader, type SheetPartProps, type SheetProps, SheetTitle } from "./sheet";

export interface DrawerProps extends Omit<SheetProps, "side" | "showCloseButton" | "grabber" | "grabberClass"> {
  /** 显示顶部的拖动把手，默认 `true`。 */
  showSwipeHandle?: boolean;
}

/** 底部面板：顶部有把手，往下拖就关闭。用 `detents` 可以停在几个高度。 */
export function Drawer(props: DrawerProps) {
  const [own, rest] = split(props, ["showSwipeHandle", "popupClass"]);
  return (
    <Sheet
      closeOnSwipe
      grabberAccessibilityLabel="拖动把手"
      {...rest}
      side="bottom"
      showCloseButton={false}
      grabber={own.showSwipeHandle !== false}
      grabberClass="mt-2 h-1 w-24 self-center rounded-full bg-muted"
      popupClass={`${props.detents ? "" : "max-h-5/6"} gap-0 rounded-t-xl ${own.popupClass ?? ""}`}
    />
  );
}

/** 顶部：放标题和说明。窄屏时居中。 */
export function DrawerHeader(props: SheetPartProps) {
  return <SheetHeader {...props} class={`items-center md:items-start ${props.class ?? ""}`} />;
}

/** 标题，也是读屏软件念的面板名字。 */
export const DrawerTitle = SheetTitle;

/** 说明。 */
export function DrawerDescription(props: ModalTextProps) {
  return <SheetDescription {...props} class={`text-center md:text-left ${props.class ?? ""}`} />;
}

/** 中间的内容，太长时滚动。 */
export const DrawerBody = SheetBody;

/** 底部：放按钮。 */
export const DrawerFooter = SheetFooter;

/** 关闭面板的按钮，默认 `outline`，其余属性与 `Button` 相同。 */
export const DrawerClose = ModalClose;
