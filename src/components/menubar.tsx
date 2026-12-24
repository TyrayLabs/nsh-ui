import { type JSX, split } from "nsh";
import { Button, Menu, type MenuProps, Toolbar, type ToolbarProps } from "nsh/base";
import { withText } from "../lib/text";
import { menuLook, menuPopup } from "./menu";

/** `accessibilityLabel` 是读屏软件念的名字，默认“菜单栏”。 */
export type MenubarProps = ToolbarProps;

/** 菜单栏：一行菜单。打开一个后，指针移到旁边的标题就切换过去；左右方向键在标题间移动。 */
export function Menubar(props: MenubarProps) {
  const [own, rest] = split(props, ["class"]);
  return (
    <Toolbar
      accessibilityLabel="菜单栏"
      {...rest}
      class={`min-h-8 flex-row items-center gap-0.5 self-start rounded-lg border border-border p-0.5 ${own.class ?? ""}`}
    />
  );
}

export interface MenubarMenuProps extends Omit<MenuProps, "trigger"> {
  /** 菜单栏上显示的标题。 */
  trigger: JSX.Element;
  /** 禁用这个菜单。 */
  disabled?: boolean;
}

/** 菜单栏里的一个菜单。 */
export function MenubarMenu(props: MenubarMenuProps) {
  const [own, rest] = split(props, ["trigger", "disabled", "testID", "popupClass"]);
  return (
    <Menu
      {...menuLook}
      offset={8}
      {...rest}
      popupClass={`${menuPopup(props.presentation, `min-w-36 ${own.popupClass ?? ""}`)}`}
      trigger={
        <Button
          testID={own.testID}
          disabled={own.disabled}
          class="flex-row items-center rounded-sm px-1.5 py-0.5 text-sm font-medium text-foreground outline-none select-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 aria-expanded:bg-muted disabled:opacity-50"
        >
          {withText(own.trigger)}
        </Button>
      }
    />
  );
}

export {
  MenuCheckboxItem as MenubarCheckboxItem,
  MenuGroup as MenubarGroup,
  MenuItem as MenubarItem,
  MenuLabel as MenubarLabel,
  MenuRadioGroup as MenubarRadioGroup,
  MenuRadioItem as MenubarRadioItem,
  MenuSeparator as MenubarSeparator,
  MenuShortcut as MenubarShortcut,
  MenuSub as MenubarSub,
} from "./menu";
