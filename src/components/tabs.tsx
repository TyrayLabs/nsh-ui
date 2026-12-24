import type { JSX } from "nsh";
import { context, split, View } from "nsh";
import { Tab, type TabProps, Tabs as BaseTabs, type TabsProps as BaseTabsProps } from "nsh/base";
import { ownValue } from "../lib/value";
import { focusRing } from "../lib/look";
import { withText } from "../lib/text";
import { IconStyle } from "./icon";

export interface TabsProps {
  /** 当前标签的 `value`。给了就由应用控制。 */
  value?: string;
  /** 没有 `value` 时，一开始的标签。 */
  defaultValue?: string;
  /** 方向：`horizontal`（标签在上面，默认）或 `vertical`（标签在左边）。 */
  orientation?: "horizontal" | "vertical";
  /** 用户换了标签。 */
  onChange?: (event: { value: string }) => void;
  /** 一个 `TabsList` 和几个 `TabsContent`。 */
  children?: JSX.Element;
  /** 追加的 class。 */
  class?: string;
  testID?: string;
}

const TabsContext = context({
  value: (): string | undefined => undefined,
  select: (_value: string) => {},
  vertical: (): boolean => false,
});

/** 标签页：在同一个地方的几块内容之间切换。 */
export function Tabs(props: TabsProps) {
  const [value, hold] = ownValue(() => props.value, props.defaultValue);
  const vertical = () => props.orientation === "vertical";
  const select = (next: string) => {
    if (next === value()) return;
    hold(next);
    props.onChange?.({ value: next });
  };
  return (
    <TabsContext.Provider value={{ value, select, vertical }}>
      <View testID={props.testID} class={`gap-2 ${vertical() ? "flex-row" : ""} ${props.class ?? ""}`}>
        {props.children}
      </View>
    </TabsContext.Provider>
  );
}

export interface TabsListProps extends Omit<BaseTabsProps, "orientation" | "indicatorClass" | "indicatorStyle"> {
  /** 外观：`default`（灰底，当前标签是凸起的一块）或 `line`（当前标签有一条线）。 */
  variant?: "default" | "line";
}

/** 一排标签。宽度默认随内容，`class="w-full"` 占满一行。 */
export function TabsList(props: TabsListProps) {
  const tabs = TabsContext();
  const [own, rest] = split(props, ["variant", "class"]);
  const look = () => {
    if (own.variant !== "line") return "rounded-lg bg-muted";
    return "gap-1";
  };
  const indicator = () => {
    if (own.variant === "line") return `bg-foreground ${tabs.vertical() ? "-end-px w-0.5" : "-bottom-0.5 h-0.5"}`;
    return `rounded-md border border-transparent bg-background shadow-sm dark:border-input dark:bg-input/30 ${
      tabs.vertical() ? "inset-x-0.75" : "inset-y-0.75"
    }`;
  };
  return (
    <BaseTabs
      {...rest}
      orientation={tabs.vertical() ? "vertical" : "horizontal"}
      indicatorClass={indicator()}
      class={`w-fit p-0.75 ${tabs.vertical() ? "self-start" : "min-h-8 flex-row"} ${look()} ${own.class ?? ""}`}
    />
  );
}

export interface TabsTriggerProps extends Omit<TabProps, "selected" | "onPress"> {
  /** 这个标签的名字，与它的 `TabsContent` 相同。 */
  value: string;
  /** 文字前的图标。 */
  iconStart?: JSX.Element;
}

/** 一个标签。 */
export function TabsTrigger(props: TabsTriggerProps) {
  const tabs = TabsContext();
  const [own, rest] = split(props, ["value", "iconStart", "class", "children"]);
  return (
    <Tab
      {...rest}
      selected={tabs.value() === own.value}
      onPress={() => tabs.select(own.value)}
      class={`group flex-1 flex-row items-center gap-1.5 rounded-md border border-transparent px-1.5 py-0.5 text-sm font-medium whitespace-nowrap text-foreground/60 select-none transition-all motion-reduce:transition-none selected:text-foreground hover:text-foreground disabled:opacity-50 dark:text-muted-foreground dark:selected:text-foreground dark:hover:text-foreground ${focusRing} ${
        tabs.vertical() ? "justify-start" : "justify-center"
      } ${own.iconStart ? "pl-1" : ""} ${own.class ?? ""}`}
    >
      <IconStyle.Provider value="size-4 tint-muted-foreground group-selected:tint-foreground group-hover:tint-foreground">
        {own.iconStart}
        {withText(own.children)}
      </IconStyle.Provider>
    </Tab>
  );
}

export interface TabsContentProps {
  /** 哪个标签的内容。 */
  value: string;
  /** 内容，只在当前标签是它时存在。 */
  children?: JSX.Element;
  /** 追加的 class。 */
  class?: string;
  testID?: string;
}

/** 一个标签的内容。 */
export function TabsContent(props: TabsContentProps) {
  const tabs = TabsContext();
  return (
    <If when={tabs.value() === props.value}>
      <View
        role="tabpanel"
        testID={props.testID}
        class={`text-sm text-foreground ${tabs.vertical() ? "min-w-0 flex-1" : ""} ${props.class ?? ""}`}
      >
        {withText(props.children)}
      </View>
    </If>
  );
}
