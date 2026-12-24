import type { JSX, Signal } from "nsh";
import { cleanup, context, effect, keymap, LayoutAnimation, reduceMotion, Scroll, signal, split, Text, View, windowSize } from "nsh";
import { Button as BaseButton, type ButtonProps as BaseButtonProps, Collapsible, Sheet, Tooltip } from "nsh/base";
import { ownValue } from "../lib/value";
import { backdrop, focusRing, popupHidden, tooltip } from "../lib/look";
import { withText } from "../lib/text";
import { Button, type ButtonProps } from "./button";
import { Chevron } from "./chevron";
import { Icon, IconStyle } from "./icon";
import { Input, type InputProps } from "./input";
import { Separator } from "./separator";
import { Skeleton } from "./skeleton";

/** 窗口比它窄时，侧边栏改成从边缘滑出的抽屉。 */
const MOBILE_WIDTH = 768;

/**
 * 外观：`sidebar` 贴着窗口边缘，用一条线隔开；`floating` 是浮起来的圆角面板；
 * `inset` 侧边栏和窗口同底色，旁边的内容是圆角面板。
 */
export type SidebarVariant = "sidebar" | "floating" | "inset";

export interface SidebarState {
  /** 展开着。窄窗口里是抽屉开着。 */
  open: () => boolean;
  /** 窗口窄，侧边栏是抽屉。 */
  isMobile: () => boolean;
  /** 展开或收起。 */
  setOpen: (open: boolean) => void;
}

/** 侧边栏告诉外框和旁边内容的事：外观和位置。 */
interface SidebarLook {
  variant: SidebarVariant;
  side: "left" | "right";
}

const SidebarContext = context<(SidebarState & { moving: () => boolean; look: Signal<SidebarLook> }) | undefined>(undefined);
/** `SidebarRail` 登记后，由 `Sidebar` 画在裁切区域外面。 */
const Rail = context<Signal<boolean> | undefined>(undefined);
/** 侧边栏收起成只剩图标。 */
const IconOnly = context((): boolean => false);

/** 读取和改变侧边栏的状态。在 `SidebarProvider` 里的组件函数中调用。 */
export function useSidebar(): SidebarState {
  return sidebar();
}

function sidebar() {
  const state = SidebarContext();
  if (!state) throw new Error("要放在 SidebarProvider 里");
  return state;
}

export interface SidebarProviderProps {
  /** 展开。给了就由应用控制。窄窗口里的抽屉不受它影响。 */
  open?: boolean;
  /** 没有 `open` 时，一开始是不是展开，默认是。 */
  defaultOpen?: boolean;
  /** 用户展开或收起了侧边栏。 */
  onOpenChange?: (event: { open: boolean }) => void;
  /** 展开和收起的快捷键，默认 `mod+b`（macOS 是 Command，其他系统是 Ctrl）。`null` 不要快捷键。 */
  shortcut?: string | null;
  /** `Sidebar` 和 `SidebarInset`。 */
  children?: JSX.Element;
  /** 追加的 class。 */
  class?: string;
  testID?: string;
}

/** 侧边栏和它旁边内容的外框，保存侧边栏是否展开。 */
export function SidebarProvider(props: SidebarProviderProps) {
  const [wide, hold] = ownValue(() => props.open, props.defaultOpen ?? true);
  const drawer = signal(false);
  const moving = signal(false);
  const look = signal<SidebarLook>({ variant: "sidebar", side: "left" });
  const isMobile = () => windowSize().width < MOBILE_WIDTH;
  const setOpen = (next: boolean) => {
    if (isMobile()) {
      drawer.set(next);
      return;
    }
    if (!reduceMotion()) {
      moving.set(true);
      LayoutAnimation.configureNext({ duration: 200, update: { type: "easeInEaseOut" } }, () => moving.set(false));
    }
    hold(next);
    props.onOpenChange?.({ open: next });
  };
  const open = () => (isMobile() ? drawer() : wide());
  if (props.shortcut !== null) keymap.bind(props.shortcut ?? "mod+b", () => setOpen(!open()));
  return (
    <SidebarContext.Provider value={{ open, isMobile, setOpen, moving, look }}>
      <View testID={props.testID} class={`min-h-0 w-full flex-1 flex-row ${look().variant === "inset" ? "bg-sidebar" : "bg-background"} ${props.class ?? ""}`}>
        {props.children}
      </View>
    </SidebarContext.Provider>
  );
}

export interface SidebarProps {
  /** 在哪一边，默认左边。右边的要写在 `SidebarInset` 后面。 */
  side?: "left" | "right";
  /** 外观，默认 `sidebar`。 */
  variant?: SidebarVariant;
  /** 收起的方式：`offcanvas` 整个收走（默认），`icon` 只剩图标，`none` 不能收起。 */
  collapsible?: "offcanvas" | "icon" | "none";
  /** 读屏软件念的名字，默认“侧边栏”。 */
  accessibilityLabel?: string;
  /** `SidebarHeader`、`SidebarContent` 和 `SidebarFooter`。 */
  children?: JSX.Element;
  /** 追加的 class。 */
  class?: string;
  testID?: string;
}

/** 侧边栏：应用的主要导航。窗口窄于 768 时是从边缘滑出的抽屉。 */
export function Sidebar(props: SidebarProps) {
  const bar = sidebar();
  const mode = () => props.collapsible ?? "offcanvas";
  const right = () => props.side === "right";
  const label = () => props.accessibilityLabel ?? "侧边栏";
  const closed = () => mode() !== "none" && !bar.open();
  const iconOnly = () => mode() === "icon" && closed() && !bar.isMobile();
  const variant = () => props.variant ?? "sidebar";
  /** 四周留空的外观：面板离窗口边缘 8。 */
  const padded = () => variant() !== "sidebar";
  const size = (icon: boolean) => (icon ? (padded() ? "w-16" : "w-12") : "w-64");
  const width = () => (closed() && mode() === "offcanvas" ? "w-0" : size(closed()));
  const edge = () => {
    if (closed() && mode() === "offcanvas") return bar.moving() ? "" : "invisible";
    if (padded()) return "";
    return right() ? "border-s" : "border-e";
  };
  effect(() => bar.look.set({ variant: variant(), side: props.side ?? "left" }));
  const rail = signal(false);
  return (
    <If
      when={bar.isMobile() && mode() !== "none"}
      else={
        <View class="z-10 shrink-0 flex-row">
          <View
            role="navigation"
            accessibilityLabel={label()}
            testID={props.testID}
            class={`box-content shrink-0 flex-row overflow-hidden border-sidebar-border ${padded() ? "" : "bg-sidebar"} ${width()} ${edge()} ${
              right() ? "justify-start" : "justify-end"
            }`}
          >
            <Rail.Provider value={rail}>
              <IconOnly.Provider value={iconOnly}>
                <View class={`shrink-0 ${size(iconOnly())} ${padded() ? "p-2" : ""}`}>
                  <View
                    class={`min-h-0 flex-1 bg-sidebar ${
                      variant() === "floating" ? "overflow-hidden rounded-lg shadow-sm ring-1 ring-sidebar-border" : ""
                    } ${props.class ?? ""}`}
                  >
                    {props.children}
                  </View>
                </View>
              </IconOnly.Provider>
            </Rail.Provider>
          </View>
          <If when={rail()}>
            <BaseButton
              testID={props.testID && `${props.testID}-rail`}
              focusable={false}
              accessibilityLabel={bar.open() ? "收起侧边栏" : "展开侧边栏"}
              onPress={() => bar.setOpen(!bar.open())}
              class={`group absolute inset-y-0 z-20 w-4 items-center ${right() ? "-start-2" : "-end-2"} ${
                right() === bar.open() ? "cursor-e-resize" : "cursor-w-resize"
              }`}
            >
              <View class="w-0.5 flex-1 transition-colors motion-reduce:transition-none group-hover:bg-sidebar-border" />
            </BaseButton>
          </If>
        </View>
      }
    >
      <Sheet
        open={bar.open()}
        onOpenChange={(e) => bar.setOpen(e.open)}
        side={props.side ?? "left"}
        accessibilityLabel={label()}
        backdropClass={backdrop}
        popupClass={`w-72 bg-sidebar pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] shadow-lg ${props.class ?? ""}`}
      >
        <View testID={props.testID} class="min-h-0 flex-1">
          {props.children}
        </View>
      </Sheet>
    </If>
  );
}

/** 展开和收起侧边栏的按钮，属性和 `Button` 相同。子元素可以换掉默认的图标。 */
export function SidebarTrigger(props: ButtonProps) {
  const bar = useSidebar();
  const [own, rest] = split(props, ["onPress", "children"]);
  return (
    <Button
      variant="ghost"
      size="icon-sm"
      accessibilityLabel={bar.open() ? "收起侧边栏" : "展开侧边栏"}
      {...rest}
      onPress={() => {
        bar.setOpen(!bar.open());
        own.onPress?.();
      }}
    >
      {own.children ?? <Icon name="panel-left" class="rtl:-scale-x-100" />}
    </Button>
  );
}

export interface SidebarPartProps {
  children?: JSX.Element;
  /** 追加的 class。 */
  class?: string;
  testID?: string;
}

/** 侧边栏旁边的主要内容。侧边栏是 `inset` 时，它是一块圆角面板。 */
export function SidebarInset(props: SidebarPartProps) {
  const bar = sidebar();
  const panel = () => {
    if (bar.look().variant !== "inset" || bar.isMobile()) return "";
    // 展开时靠侧边栏那一侧不再留空，侧边栏自己已经留了。
    const near = bar.look().side === "right" ? "me-0" : "ms-0";
    return `m-2 overflow-hidden rounded-xl shadow-sm ${bar.open() ? near : ""}`;
  };
  return (
    <View testID={props.testID} class={`min-w-0 flex-1 bg-background ${panel()} ${props.class ?? ""}`}>
      {props.children}
    </View>
  );
}

/** 侧边栏边缘的一条：点它展开或收起，指针停在上面时出现一条线。放在 `Sidebar` 里的最后。键盘用快捷键或 `SidebarTrigger`。 */
export function SidebarRail() {
  const rail = Rail();
  rail?.set(true);
  cleanup(() => rail?.set(false));
  return null;
}

/** 侧边栏里的输入框，一般用来搜索。只剩图标时不显示。 */
export function SidebarInput(props: InputProps) {
  const iconOnly = IconOnly();
  return (
    <If when={!iconOnly()}>
      <Input {...props} class={`bg-background ${props.class ?? ""}`} />
    </If>
  );
}

/** 顶部固定的部分：应用名、工作区。 */
export function SidebarHeader(props: SidebarPartProps) {
  return (
    <View testID={props.testID} class={`gap-2 p-2 ${props.class ?? ""}`}>
      {props.children}
    </View>
  );
}

/** 底部固定的部分：账号、设置。 */
export function SidebarFooter(props: SidebarPartProps) {
  return (
    <View testID={props.testID} class={`gap-2 p-2 ${props.class ?? ""}`}>
      {props.children}
    </View>
  );
}

/** 中间的部分，放不下时滚动，不显示滚动条，边缘淡出表示还有内容。 */
export function SidebarContent(props: SidebarPartProps) {
  return (
    <Scroll testID={props.testID} scrollbar={false} fadingEdgeLength={12} class={`min-h-0 flex-1 ${props.class ?? ""}`}>
      {props.children}
    </Scroll>
  );
}

/** 一组菜单。 */
export function SidebarGroup(props: SidebarPartProps) {
  return (
    <View role="group" testID={props.testID} class={`w-full min-w-0 p-2 ${props.class ?? ""}`}>
      {props.children}
    </View>
  );
}

/** 一组菜单的标题。只剩图标时不显示。 */
export function SidebarGroupLabel(props: SidebarPartProps) {
  const iconOnly = IconOnly();
  return (
    <If when={!iconOnly()}>
      <IconStyle.Provider value="size-4 tint-sidebar-foreground/70">
        <View
          testID={props.testID}
          class={`min-h-8 shrink-0 flex-row items-center gap-2 px-2 text-xs font-medium text-sidebar-foreground/70 ${props.class ?? ""}`}
        >
          {withText(props.children)}
        </View>
      </IconStyle.Provider>
    </If>
  );
}

/** 一组菜单的内容，放在标题下面。 */
export function SidebarGroupContent(props: SidebarPartProps) {
  return (
    <View testID={props.testID} class={`w-full text-sm text-sidebar-foreground ${props.class ?? ""}`}>
      {props.children}
    </View>
  );
}

const action = `absolute z-10 size-5 items-center justify-center rounded-md border border-transparent hover:bg-sidebar-accent ${focusRing}`;

/** 一组菜单标题右边的按钮，例如新建。要写 `accessibilityLabel`。只剩图标时不显示。 */
export function SidebarGroupAction(props: BaseButtonProps) {
  const iconOnly = IconOnly();
  const [own, rest] = split(props, ["class", "children"]);
  return (
    <If when={!iconOnly()}>
      <IconStyle.Provider value="size-4 tint-sidebar-foreground">
        <BaseButton hitSlop={8} {...rest} class={`top-3.5 right-3 ${action} ${own.class ?? ""}`}>
          {own.children}
        </BaseButton>
      </IconStyle.Provider>
    </If>
  );
}

/** 两部分之间的分隔线。 */
export function SidebarSeparator(props: { class?: string }) {
  return <Separator class={`mx-2 w-auto bg-sidebar-border ${props.class ?? ""}`} />;
}

/** 一列菜单项。 */
export function SidebarMenu(props: SidebarPartProps) {
  return (
    <View testID={props.testID} class={`w-full min-w-0 ${props.class ?? ""}`}>
      {props.children}
    </View>
  );
}

/** 菜单里的一项的按钮和操作要互相知道的事。 */
const MenuItemContext = context<{ hasAction: Signal<boolean>; size: Signal<"default" | "sm" | "lg"> } | undefined>(undefined);

/** 菜单里的一项：一个 `SidebarMenuButton`，或带子菜单的 `SidebarMenuSub`；右边可以加 `SidebarMenuAction`。 */
export function SidebarMenuItem(props: SidebarPartProps) {
  return (
    <MenuItemContext.Provider value={{ hasAction: signal(false), size: signal<"default" | "sm" | "lg">("default") }}>
      <View testID={props.testID} class={`group/menu-item relative ${props.class ?? ""}`}>
        {props.children}
      </View>
    </MenuItemContext.Provider>
  );
}

export interface SidebarMenuActionProps extends BaseButtonProps {
  /** 平时隐藏，指针停在这一项上或它有键盘焦点时才显示。触屏上一直显示。 */
  showOnHover?: boolean;
}

/** 菜单项右边的操作按钮，例如更多。要写 `accessibilityLabel`，可以直接当 `DropdownMenu` 的 `trigger`。只剩图标时不显示。 */
export function SidebarMenuAction(props: SidebarMenuActionProps) {
  const iconOnly = IconOnly();
  const item = MenuItemContext();
  item?.hasAction.set(true);
  cleanup(() => item?.hasAction.set(false));
  const [own, rest] = split(props, ["showOnHover", "class", "children"]);
  const top = () => ({ default: "top-1.5", sm: "top-1", lg: "top-3.5" })[item?.size() ?? "default"];
  const hidden =
    "opacity-0 group-hover/menu-item:opacity-100 group-focus-within/menu-item:opacity-100 aria-expanded:opacity-100 pointer-coarse:opacity-100";
  return (
    <If when={!iconOnly()}>
      <IconStyle.Provider value="size-4 tint-sidebar-foreground">
        <BaseButton
          hitSlop={8}
          {...rest}
          class={`right-1 ${top()} ${action} ${own.showOnHover ? hidden : ""} ${own.class ?? ""}`}
        >
          {own.children}
        </BaseButton>
      </IconStyle.Provider>
    </If>
  );
}

/** 菜单项加载时的占位，文字部分长短不一。 */
export function SidebarMenuSkeleton(props: { showIcon?: boolean; class?: string; testID?: string }) {
  const width = `${Math.floor(Math.random() * 40) + 50}%` as const;
  return (
    <View testID={props.testID} class={`h-8 flex-row items-center gap-2 px-2 ${props.class ?? ""}`}>
      <If when={props.showIcon}>
        <Skeleton class="size-4" />
      </If>
      <View class="flex-1">
        <View style={{ width }}>
          <Skeleton class="h-4" />
        </View>
      </View>
    </View>
  );
}

const row = `flex-row items-center gap-2 rounded-md border border-transparent text-sidebar-foreground select-none transition-colors motion-reduce:transition-none hover:bg-sidebar-accent hover:text-sidebar-accent-foreground active:bg-sidebar-accent selected:bg-sidebar-accent selected:text-sidebar-accent-foreground disabled:opacity-50 ${focusRing}`;

const sizes = {
  default: "min-h-8 text-sm",
  sm: "min-h-7 text-xs",
  lg: "min-h-12 text-sm",
};

/** 一行字显示不下时，末尾用省略号。 */
function label(child: JSX.Element) {
  return typeof child === "string" || typeof child === "number" ? <Text class="truncate">{child}</Text> : child;
}

export interface SidebarMenuButtonProps extends BaseButtonProps {
  /** 当前页。 */
  isActive?: boolean;
  /** 外观：`outline` 有边框，默认没有。 */
  variant?: "default" | "outline";
  /** 高度：`default` 32、`sm` 28、`lg` 48（放头像和两行字）。 */
  size?: "default" | "sm" | "lg";
  /** 前面的图标或头像。侧边栏只剩图标时，只显示它。 */
  iconStart?: JSX.Element;
  /** 右侧的内容，例如箭头。 */
  iconEnd?: JSX.Element;
  /** 右侧的数字，例如未读数。 */
  badge?: string | number;
  /** 只剩图标时悬停显示的名字，默认是按钮的文字。文字不是字符串时要写。 */
  tooltip?: string;
}

/** 带子菜单的按钮从 `SidebarMenuSub` 得到展开状态。 */
const SubTrigger = context<{ open: () => boolean; press: () => void } | undefined>(undefined);

/** 菜单里的按钮。 */
export function SidebarMenuButton(props: SidebarMenuButtonProps) {
  const bar = useSidebar();
  const iconOnly = IconOnly();
  const sub = SubTrigger();
  const item = MenuItemContext();
  effect(() => item?.size.set(props.size ?? "default"));
  const [own, rest] = split(props, [
    "isActive",
    "variant",
    "size",
    "iconStart",
    "iconEnd",
    "badge",
    "tooltip",
    "onPress",
    "class",
    "children",
  ]);
  const name = () => own.tooltip ?? (typeof own.children === "string" ? own.children : undefined);
  return (
    <BaseButton
      accessibilityLabel={iconOnly() ? name() : undefined}
      expanded={sub ? sub.open() && !iconOnly() : undefined}
      accessibilityState={{ current: own.isActive ? "page" : undefined }}
      {...rest}
      selected={own.isActive}
      onPress={() => {
        if (sub) sub.press();
        // 抽屉里选了一页就关上，露出那一页。
        else if (bar.isMobile()) bar.setOpen(false);
        own.onPress?.();
      }}
      tooltip={
        <Tooltip
          placement="right"
          disabled={!iconOnly() || !name()}
          class={tooltip}
          startingClass={popupHidden}
          endingClass={popupHidden}
        >
          <Text>{name()}</Text>
        </Tooltip>
      }
      class={`group ${row} selected:font-medium ${sizes[own.size ?? "default"]} ${
        iconOnly() ? "size-8 min-h-0 justify-center" : `w-full px-1.75 py-1 ${item?.hasAction() ? "pr-8" : ""}`
      } ${own.variant === "outline" ? "border-sidebar-border bg-background" : ""} ${own.class ?? ""}`}
    >
      <IconStyle.Provider value="size-4 tint-sidebar-foreground">
        {own.iconStart}
        <If when={!iconOnly()}>
          <View class="min-w-0 flex-1">{label(own.children)}</View>
          <If when={own.badge !== undefined}>
            <Text class="px-1 text-xs font-medium tabular-nums">{own.badge}</Text>
          </If>
          {own.iconEnd}
          <If when={sub}>
            <Chevron direction="right" />
          </If>
        </If>
      </IconStyle.Provider>
    </BaseButton>
  );
}

export interface SidebarMenuSubProps extends SidebarPartProps {
  /** 展开和收起子菜单的 `SidebarMenuButton`。不写时子菜单一直显示。 */
  trigger?: JSX.Element;
  /** 展开。给了就由应用控制。 */
  open?: boolean;
  /** 没有 `open` 时，一开始是不是展开，默认否。 */
  defaultOpen?: boolean;
  /** 用户展开或收起了子菜单。 */
  onOpenChange?: (event: { open: boolean }) => void;
}

/** 子菜单，缩进并带一条竖线。只剩图标时不显示，按它的图标会先展开侧边栏。 */
export function SidebarMenuSub(props: SidebarMenuSubProps) {
  const bar = useSidebar();
  const iconOnly = IconOnly();
  const [held, hold] = ownValue(() => props.open, props.defaultOpen ?? false);
  const open = () => held() || !("trigger" in props);
  const press = () => {
    const next = iconOnly() || !open();
    if (iconOnly()) bar.setOpen(true);
    hold(next);
    props.onOpenChange?.({ open: next });
  };
  return (
    <Collapsible
      reveal
      open={open() && !iconOnly()}
      content={
        <View
          testID={props.testID}
          class={`mx-3.5 min-w-0 gap-1 border-s border-sidebar-border px-2.5 py-0.5 ${props.class ?? ""}`}
        >
          {props.children}
        </View>
      }
    >
      <SubTrigger.Provider value={{ open, press }}>{() => props.trigger}</SubTrigger.Provider>
    </Collapsible>
  );
}

/** 子菜单里的一项。 */
export function SidebarMenuSubItem(props: SidebarPartProps) {
  return (
    <View testID={props.testID} class={props.class}>
      {props.children}
    </View>
  );
}

export interface SidebarMenuSubButtonProps extends BaseButtonProps {
  /** 当前页。 */
  isActive?: boolean;
  /** 字号：`md`（默认）或 `sm`。 */
  size?: "sm" | "md";
}

/** 子菜单里的按钮。 */
export function SidebarMenuSubButton(props: SidebarMenuSubButtonProps) {
  const bar = useSidebar();
  const [own, rest] = split(props, ["isActive", "size", "onPress", "class", "children"]);
  return (
    <IconStyle.Provider value="size-4 tint-sidebar-accent-foreground">
      <BaseButton
        accessibilityState={{ current: own.isActive ? "page" : undefined }}
        {...rest}
        selected={own.isActive}
        onPress={() => {
          if (bar.isMobile()) bar.setOpen(false);
          own.onPress?.();
        }}
        class={`${row} min-h-7 min-w-0 px-2 ${own.size === "sm" ? "text-xs" : "text-sm"} ${own.class ?? ""}`}
      >
        {label(own.children)}
      </BaseButton>
    </IconStyle.Provider>
  );
}
