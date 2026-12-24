import type { JSX } from "nsh";
import { context, signal, split, View } from "nsh";
import { Button as BaseButton, type ButtonProps, Link, type LinkProps, Popover } from "nsh/base";
import { focusRing, popup, popupHidden, popupMargin } from "../lib/look";
import { withText } from "../lib/text";
import { Chevron } from "./chevron";
import { IconStyle } from "./icon";

/** 导航条上的一项：打开面板的触发按钮，或直接跳转的链接。 */
const bar = `min-h-9 flex-row items-center justify-center rounded-lg border border-transparent px-2.5 text-sm font-medium text-foreground select-none transition-all motion-reduce:transition-none hover:bg-muted disabled:opacity-50 ${focusRing}`;
/** 面板里的链接。 */
const row = `flex-row items-center rounded-md border border-transparent p-2 text-sm text-popover-foreground transition-all motion-reduce:transition-none hover:bg-muted disabled:opacity-50 ${focusRing}`;

export interface NavigationMenuPartProps {
  children?: JSX.Element;
  /** 追加的 class。 */
  class?: string;
  testID?: string;
}

/** 正在展开的那一项。同一时间只展开一项。 */
const OpenItem = context(signal<symbol>());
/** 链接在面板里时，按下后关闭面板。 */
const ClosePanel = context<(() => void) | undefined>(undefined);

/** 导航菜单：一排链接，其中一些按下后弹出面板。`accessibilityLabel` 默认“主导航”。 */
export function NavigationMenu(props: NavigationMenuPartProps & { accessibilityLabel?: string }) {
  const open = signal<symbol>();
  return (
    <OpenItem.Provider value={open}>
      <View
        role="navigation"
        accessibilityLabel={props.accessibilityLabel ?? "主导航"}
        testID={props.testID}
        class={`w-fit flex-row items-center ${props.class ?? ""}`}
      >
        {props.children}
      </View>
    </OpenItem.Provider>
  );
}

/** 横向的一排。 */
export function NavigationMenuList(props: NavigationMenuPartProps) {
  return (
    <View testID={props.testID} class={`flex-row items-center ${props.class ?? ""}`}>
      {props.children}
    </View>
  );
}

export interface NavigationMenuItemProps extends NavigationMenuPartProps {
  /** 打开面板的 `NavigationMenuTrigger`，这时子元素是面板的内容，`class` 是面板的样式。不写时子元素直接放在导航条上。 */
  trigger?: JSX.Element;
}

/** 导航里的一项。已经展开一项时，鼠标移到另一项上会直接换过去。 */
export function NavigationMenuItem(props: NavigationMenuItemProps) {
  const id = Symbol();
  const open = OpenItem();
  const close = () => {
    if (open() === id) open.set(undefined);
  };
  return (
    <If
      when={"trigger" in props}
      else={
        <View testID={props.testID} class={props.class}>
          {props.children}
        </View>
      }
    >
      <View onMouseEnter={() => open() && open.set(id)}>
        <ClosePanel.Provider value={close}>
          <Popover
            open={open() === id}
            onOpenChange={(e) => (e.open ? open.set(id) : close())}
            align="start"
            offset={8}
            margin={popupMargin}
            popupClass={`p-1 ${popup} ${props.class ?? ""}`}
            popupStartingClass={popupHidden}
            popupEndingClass={popupHidden}
            testID={props.testID}
            trigger={props.trigger}
          >
            {props.children}
          </Popover>
        </ClosePanel.Provider>
      </View>
    </If>
  );
}

/** 打开面板的按钮，写在 `NavigationMenuItem` 的 `trigger` 里。 */
export function NavigationMenuTrigger(props: ButtonProps) {
  const [own, rest] = split(props, ["class", "children"]);
  return (
    <BaseButton
      hasPopup
      {...rest}
      class={`group ${bar} gap-1 aria-expanded:bg-muted/50 aria-expanded:hover:bg-muted ${own.class ?? ""}`}
    >
      <IconStyle.Provider value="size-4 tint-foreground">
        {withText(own.children)}
        <Chevron class="size-3" />
      </IconStyle.Provider>
    </BaseButton>
  );
}

/** 导航里的链接，在导航条上和面板里都用它。当前页写 `current`。 */
export function NavigationMenuLink(props: LinkProps) {
  const close = ClosePanel();
  const [own, rest] = split(props, ["class", "children", "onPress"]);
  return (
    <IconStyle.Provider value="size-4 tint-foreground">
      <Link
        {...rest}
        onPress={() => {
          close?.();
          own.onPress?.();
        }}
        class={`${close ? row : bar} gap-2 ${props.current ? "bg-muted/50" : ""} ${own.class ?? ""}`}
      >
        {withText(own.children)}
      </Link>
    </IconStyle.Provider>
  );
}
