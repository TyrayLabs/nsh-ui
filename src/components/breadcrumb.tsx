import type { JSX } from "nsh";
import { split, Text, View } from "nsh";
import { Link, type LinkProps } from "nsh/base";
import { withText } from "../lib/text";
import { Icon, IconStyle } from "./icon";

export interface BreadcrumbPartProps {
  children?: JSX.Element;
  /** 追加的 class。 */
  class?: string;
  testID?: string;
}

/** 面包屑导航：当前页在哪一层，以及回到上层的链接。`accessibilityLabel` 默认“面包屑”。 */
export function Breadcrumb(props: BreadcrumbPartProps & { accessibilityLabel?: string }) {
  return (
    <View
      role="navigation"
      accessibilityLabel={props.accessibilityLabel ?? "面包屑"}
      testID={props.testID}
      class={props.class}
    >
      {props.children}
    </View>
  );
}

/** 面包屑的一行，放不下时换行。 */
export function BreadcrumbList(props: BreadcrumbPartProps) {
  return (
    <IconStyle.Provider value="size-4 tint-muted-foreground">
      <View
        role="list"
        testID={props.testID}
        class={`flex-row flex-wrap items-center gap-1.5 text-sm text-muted-foreground ${props.class ?? ""}`}
      >
        {props.children}
      </View>
    </IconStyle.Provider>
  );
}

/** 一层：里面放链接、当前页或省略号。 */
export function BreadcrumbItem(props: BreadcrumbPartProps) {
  return (
    <View testID={props.testID} class={`flex-row items-center gap-1 ${props.class ?? ""}`}>
      {withText(props.children)}
    </View>
  );
}

/** 到上层页面的链接。应用内的页面用 `onPress` 跳转，网址写 `href`。 */
export function BreadcrumbLink(props: LinkProps) {
  const [own, rest] = split(props, ["class", "children"]);
  return (
    <Link
      {...rest}
      class={`flex-row items-center gap-1 rounded-sm text-muted-foreground transition-colors motion-reduce:transition-none hover:text-foreground disabled:opacity-50 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 ${own.class ?? ""}`}
    >
      {withText(own.children)}
    </Link>
  );
}

/** 当前页的名字，不能点。 */
export function BreadcrumbPage(props: BreadcrumbPartProps) {
  return (
    <Text
      accessibilityState={{ current: "page" }}
      testID={props.testID}
      class={`font-normal text-foreground ${props.class ?? ""}`}
    >
      {props.children}
    </Text>
  );
}

/** 两层之间的分隔，默认是向右的箭头。 */
export function BreadcrumbSeparator(props: BreadcrumbPartProps) {
  const custom = props.children;
  return (
    <IconStyle.Provider value="size-3.5 tint-muted-foreground">
      <View accessibilityElementsHidden testID={props.testID} class={props.class}>
        {custom ? withText(custom) : <Icon name="chevron-right" class="rtl:-scale-x-100" />}
      </View>
    </IconStyle.Provider>
  );
}

/** 省略号：中间几层收起来了。 */
export function BreadcrumbEllipsis(props: { class?: string; testID?: string }) {
  return (
    <View testID={props.testID} class={`size-5 items-center justify-center ${props.class ?? ""}`}>
      <Icon name="ellipsis" label="省略的层级" />
    </View>
  );
}
