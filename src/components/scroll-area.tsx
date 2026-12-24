import type { JSX, ScrollRef } from "nsh";
import { Scroll, View } from "nsh";
import { Scrollbar, type ScrollbarTheme } from "nsh/base";

const vertical = { class: "absolute inset-y-0 end-0 w-2.5 p-px ps-0.5", thumbClass: "w-full rounded-full bg-border" };
const horizontal = { class: "absolute inset-x-0 bottom-0 h-2.5 p-px pt-0.5", thumbClass: "h-full rounded-full bg-border" };

/**
 * 细滚动条的样式。`ScrollArea` 已经用了它；想让应用里所有滚动区域、列表和 `DataTable` 都一样，
 * 在启动处写一次 `Scrollbar.setTheme(scrollbarTheme)`（`Scrollbar` 来自 nsh/base）。
 */
export const scrollbarTheme: ScrollbarTheme = { mode: "always", vertical, horizontal };

export interface ScrollAreaProps {
  /** 滚动方向，默认纵向。`both` 时两个方向都能滚。 */
  orientation?: "vertical" | "horizontal" | "both";
  /** 滚动的内容。 */
  children?: JSX.Element;
  /** 追加的 class：高度、宽度、边框、圆角。 */
  class?: string;
  testID?: string;
}

/** 滚动区域，带应用自己的细滚动条。内容放得下时滚动条不出现。 */
export function ScrollArea(props: ScrollAreaProps) {
  // 边框和圆角在外框上：网页版里，滚动视图自己的边框会跟着内容滚走。
  return (
    <View testID={props.testID} class={`relative overflow-hidden ${props.class ?? ""}`}>
      {props.orientation === "both" ? (
        <BothWays>{props.children}</BothWays>
      ) : (
        <Scroll horizontal={props.orientation === "horizontal"} scrollbar={scrollbarTheme} class="min-h-0 flex-auto">
          {props.children}
        </Scroll>
      )}
    </View>
  );
}

/** nsh 的滚动视图只滚一个方向，两个方向就套两层；滚动条放在外面，不跟着内容走。 */
function BothWays(props: { children?: JSX.Element }) {
  let down: ScrollRef | undefined;
  let across: ScrollRef | undefined;
  return (
    <>
      <Scroll ref={down} scrollbar={false} class="min-h-0 flex-auto">
        <Scroll ref={across} horizontal scrollbar={false}>
          {props.children}
        </Scroll>
      </Scroll>
      <Scrollbar scroll={down} mode="always" class={`${vertical.class} bottom-2.5`} thumbClass={vertical.thumbClass} />
      <Scrollbar
        axis="horizontal"
        scroll={across}
        mode="always"
        class={`${horizontal.class} end-2.5`}
        thumbClass={horizontal.thumbClass}
      />
    </>
  );
}
