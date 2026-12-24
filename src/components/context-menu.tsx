import { split } from "nsh";
import { ContextMenu as BaseContextMenu, type ContextMenuProps as BaseContextMenuProps } from "nsh/base";
import { menuLook, menuPopup } from "./menu";

/** `trigger` 是响应右键的区域；`popupClass` 追加到弹出框，例如宽度 `w-48`。 */
export type ContextMenuProps = BaseContextMenuProps;

/** 右键菜单：在区域里按右键打开，触屏上长按打开。 */
export function ContextMenu(props: ContextMenuProps) {
  const [own, rest] = split(props, ["popupClass"]);
  return <BaseContextMenu {...menuLook} {...rest} popupClass={menuPopup(props.presentation, own.popupClass)} />;
}

export {
  MenuCheckboxItem as ContextMenuCheckboxItem,
  MenuGroup as ContextMenuGroup,
  MenuItem as ContextMenuItem,
  MenuLabel as ContextMenuLabel,
  MenuRadioGroup as ContextMenuRadioGroup,
  MenuRadioItem as ContextMenuRadioItem,
  MenuSeparator as ContextMenuSeparator,
  MenuShortcut as ContextMenuShortcut,
  MenuSub as ContextMenuSub,
} from "./menu";
