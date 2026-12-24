import { split } from "nsh";
import { Menu, type MenuProps } from "nsh/base";
import { popupOffset } from "../lib/look";
import { menuLook, menuPopup } from "./menu";

/** `trigger` 是打开它的控件；`popupClass` 追加到弹出框，例如宽度 `w-56`。 */
export type DropdownMenuProps = MenuProps;

/** 下拉菜单：按下触发控件后显示一列操作。手机上是底部面板。 */
export function DropdownMenu(props: DropdownMenuProps) {
  const [own, rest] = split(props, ["popupClass"]);
  return <Menu {...menuLook} offset={popupOffset} {...rest} popupClass={menuPopup(props.presentation, own.popupClass)} />;
}

export {
  MenuCheckboxItem as DropdownMenuCheckboxItem,
  MenuGroup as DropdownMenuGroup,
  MenuItem as DropdownMenuItem,
  MenuLabel as DropdownMenuLabel,
  MenuRadioGroup as DropdownMenuRadioGroup,
  MenuRadioItem as DropdownMenuRadioItem,
  MenuSeparator as DropdownMenuSeparator,
  MenuShortcut as DropdownMenuShortcut,
  MenuSub as DropdownMenuSub,
} from "./menu";
