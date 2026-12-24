// 下拉菜单、右键菜单、菜单栏共用的菜单项和外观。各组件用自己的名字导出。
import { context, horizontalSizeClass, type JSX, platform, split, Text, verticalSizeClass, View } from "nsh";
import {
  type MenuItemProps as BaseMenuItemProps,
  MenuItem as BaseMenuItem,
  type MenuPresentation,
  MenuSeparator as BaseMenuSeparator,
  Submenu,
  type SubmenuProps,
} from "nsh/base";
import { backdrop, option, optionLabel, optionSeparator, popup, popupHidden, popupMargin } from "../lib/look";
import { withText } from "../lib/text";
import { Icon, IconStyle } from "./icon";

/** 菜单是弹出框，还是手机和窄屏上的底部面板。规则与 nsh/base 的 `Menu` 相同。 */
function asSheet(presentation: MenuPresentation = "auto") {
  if (presentation !== "auto") return presentation === "sheet";
  if (platform.desktop) return false;
  if (platform.catalyst || horizontalSizeClass() !== "regular") return true;
  return platform.idiom !== "pad" && !(platform.os === "ios" && verticalSizeClass() === "regular");
}

/** 菜单的外观，弹出框和底部面板两种。 */
export function menuPopup(presentation: MenuPresentation | undefined, extra: string | null | undefined) {
  return asSheet(presentation)
    ? "rounded-t-xl border-t border-border bg-popover px-2 pb-[calc(env(safe-area-inset-bottom)+0.5rem)] text-sm text-popover-foreground"
    : `${popup} min-w-32 p-1 ${extra ?? ""}`;
}

/** 三种菜单都一样的属性。 */
export const menuLook = {
  margin: popupMargin,
  popupStartingClass: popupHidden,
  popupEndingClass: popupHidden,
  backdropClass: backdrop,
  grabber: true,
  grabberClass: "my-2 h-1 w-24 self-center rounded-full bg-muted",
  grabberAccessibilityLabel: "拖动把手",
} as const;

/** 触屏上每一行加高，手指才点得准。 */
const row = `group ${option} pointer-coarse:min-h-11 pointer-coarse:px-3`;
const icons = "size-4 tint-popover-foreground";

export interface MenuItemProps extends Omit<BaseMenuItemProps, "destructive" | "checked" | "checkedStyle" | "indicator" | "indicatorClass" | "indicatorStyle"> {
  /** 种类，默认 `default`；`destructive` 用于删除等危险操作。 */
  variant?: "default" | "destructive";
  /** 文字缩进，与有图标的行对齐。 */
  inset?: boolean;
}

/** 一个菜单项，按下后执行 `onSelect` 并关闭菜单。 */
export function MenuItem(props: MenuItemProps) {
  const [own, rest] = split(props, ["variant", "inset", "class", "children"]);
  const danger = () => own.variant === "destructive";
  return (
    <BaseMenuItem
      {...rest}
      destructive={danger()}
      class={`${row} ${danger() ? "text-destructive hover:bg-destructive/10 focus:bg-destructive/10 dark:hover:bg-destructive/20 dark:focus:bg-destructive/20" : ""} ${own.inset ? "pl-7" : ""} ${own.class ?? ""}`}
    >
      <IconStyle.Provider value={danger() ? "size-4 tint-destructive" : icons}>{() => withText(own.children)}</IconStyle.Provider>
    </BaseMenuItem>
  );
}

export interface MenuCheckboxItemProps extends Omit<MenuItemProps, "variant"> {
  /** 是否勾选，由应用控制。 */
  checked: boolean;
  /** 用户改变勾选时调用。 */
  onChange?: (event: { checked: boolean }) => void;
}

/** 可勾选的行，勾在右边。按下后菜单不关闭，`closeOnSelect` 可以改。 */
export function MenuCheckboxItem(props: MenuCheckboxItemProps) {
  const [own, rest] = split(props, ["checked", "onChange", "onSelect", "inset", "class", "children"]);
  return (
    <BaseMenuItem
      closeOnSelect={false}
      {...rest}
      checked={own.checked}
      onSelect={() => {
        own.onSelect?.();
        own.onChange?.({ checked: !own.checked });
      }}
      indicatorClass="absolute top-0 right-2 bottom-0 justify-center opacity-0 checked:opacity-100"
      indicator={<Icon name="check" />}
      class={`${row} pr-8 ${own.inset ? "pl-7" : ""} ${own.class ?? ""}`}
    >
      <IconStyle.Provider value={icons}>{() => withText(own.children)}</IconStyle.Provider>
    </BaseMenuItem>
  );
}

const Radio = context<{ value: () => string | undefined; choose: (value: string) => void }>({ value: () => undefined, choose: () => {} });

export interface MenuRadioGroupProps {
  /** 选中的值，由应用控制。 */
  value?: string;
  /** 用户选了另一项时调用。 */
  onChange?: (event: { value: string }) => void;
  /** 读屏软件念的组名。 */
  accessibilityLabel?: string;
  children?: JSX.Element;
}

/** 单选的一组，里面放单选行。 */
export function MenuRadioGroup(props: MenuRadioGroupProps) {
  return (
    <View role="group" accessibilityLabel={props.accessibilityLabel}>
      <Radio.Provider value={{ value: () => props.value, choose: (value) => props.onChange?.({ value }) }}>{props.children}</Radio.Provider>
    </View>
  );
}

export interface MenuRadioItemProps extends Omit<MenuCheckboxItemProps, "checked" | "onChange" | "role"> {
  /** 这一行的值。 */
  value: string;
}

/** 单选行，选中的那一行右边有勾。 */
export function MenuRadioItem(props: MenuRadioItemProps) {
  const [own, rest] = split(props, ["value"]);
  const group = Radio();
  return (
    <MenuCheckboxItem {...rest} role="menuitemradio" checked={group.value() === own.value} onChange={() => group.choose(own.value)} />
  );
}

export interface MenuPartProps {
  children?: JSX.Element;
  /** 追加的 class。 */
  class?: string;
  testID?: string;
}

/** 把相关的行归成一组。 */
export function MenuGroup(props: MenuPartProps) {
  return (
    <View role="group" testID={props.testID} class={props.class}>
      {props.children}
    </View>
  );
}

/** 分组标题。`inset` 时文字缩进，与有图标的行对齐。 */
export function MenuLabel(props: MenuPartProps & { inset?: boolean }) {
  return (
    <Text testID={props.testID} class={`${optionLabel} pointer-coarse:px-3 ${props.inset ? "pl-7" : ""} ${props.class ?? ""}`}>
      {props.children}
    </Text>
  );
}

/** 分隔线。 */
export function MenuSeparator(props: { class?: string }) {
  return <BaseMenuSeparator class={`${optionSeparator} ${props.class ?? ""}`} />;
}

/** 行尾的快捷键文字，只负责显示。 */
export function MenuShortcut(props: MenuPartProps) {
  return (
    <Text testID={props.testID} class={`ml-auto pl-4 text-xs tracking-widest text-muted-foreground group-focus:text-accent-foreground ${props.class ?? ""}`}>
      {props.children}
    </Text>
  );
}

export interface MenuSubProps extends Omit<SubmenuProps, "back"> {
  /** 打开子菜单的那一行：文字，前面可以加图标。右边的箭头自动加上。 */
  trigger: JSX.Element;
  /** 文字缩进，与有图标的行对齐。 */
  inset?: boolean;
}

/** 子菜单。指针移上去或按右方向键打开；在底部面板里原地换页，第一行是“返回”。 */
export function MenuSub(props: MenuSubProps) {
  const [own, rest] = split(props, ["trigger", "inset", "disabled", "testID"]);
  return (
    <Submenu
      {...rest}
      disabled={own.disabled}
      trigger={
        <BaseMenuItem disabled={own.disabled} testID={own.testID} class={`${row} aria-expanded:bg-accent ${own.inset ? "pl-7" : ""}`}>
          <IconStyle.Provider value={icons}>
            {withText(own.trigger)}
            <View class="ml-auto pl-4">
              <Icon name="chevron-right" />
            </View>
          </IconStyle.Provider>
        </BaseMenuItem>
      }
      back={
        <View class={row}>
          <Icon name="chevron-left" />
          <Text>返回</Text>
        </View>
      }
    />
  );
}
