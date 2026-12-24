import { context, split, View } from "nsh";
import {
  Carousel as BaseCarousel,
  CarouselContent as BaseCarouselContent,
  CarouselItem as BaseCarouselItem,
  CarouselNext as BaseCarouselNext,
  CarouselPagination as BaseCarouselPagination,
  CarouselPaginationItem as BaseCarouselPaginationItem,
  CarouselPrevious as BaseCarouselPrevious,
  type CarouselProps as BaseCarouselProps,
  type CarouselContentProps,
  type CarouselItemProps,
  type CarouselNextProps,
  type CarouselPaginationItemProps,
  type CarouselPaginationProps,
  type CarouselPreviousProps,
} from "nsh/base";
import { focusRing } from "../lib/look";
import { Icon } from "./icon";

export interface CarouselProps extends Omit<BaseCarouselProps, "axis"> {
  /** 翻页方向，默认横向。竖向时要给 `CarouselContent` 写高度。 */
  orientation?: "horizontal" | "vertical";
}

const Vertical = context(false);

/**
 * 轮播。`index` 由应用控制，不写就自己保存（从 `defaultIndex` 开始）；`looping` 首尾相接。
 * 左右按钮在轮播外侧，两边各留 48。
 */
export function Carousel(props: CarouselProps) {
  const [own, rest] = split(props, ["orientation", "class", "children"]);
  const vertical = own.orientation === "vertical";
  return (
    <BaseCarousel {...rest} axis={vertical ? "vertical" : "horizontal"} class={`relative rounded-lg ${focusRing} ${own.class ?? ""}`}>
      <Vertical.Provider value={vertical}>{() => own.children}</Vertical.Provider>
    </BaseCarousel>
  );
}

/** 幻灯片所在的滚动区域。间距默认 16，要改时同时写 `-ml-1` 和每一张的 `pl-1`。 */
export function CarouselContent(props: CarouselContentProps) {
  const [own, rest] = split(props, ["class", "children"]);
  return (
    <View class="overflow-hidden">
      <BaseCarouselContent {...rest} class={`${Vertical() ? "-mt-4" : "-ml-4"} ${own.class ?? ""}`}>
        {own.children}
      </BaseCarouselContent>
    </View>
  );
}

/** 一张幻灯片，默认占满。`basis-1/3` 一屏放三张。 */
export function CarouselItem(props: CarouselItemProps) {
  const [own, rest] = split(props, ["class", "children"]);
  return (
    <BaseCarouselItem {...rest} class={`min-w-0 shrink-0 grow-0 basis-full ${Vertical() ? "pt-4" : "pl-4"} ${own.class ?? ""}`}>
      {own.children}
    </BaseCarouselItem>
  );
}

/** 与 `<Button variant="outline" size="icon-sm">` 一样，圆形。 */
const control =
  "absolute size-7 items-center justify-center rounded-full border border-border bg-background transition-all motion-reduce:transition-none hover:bg-muted active:translate-y-px disabled:opacity-50 dark:border-input dark:bg-input/30 dark:hover:bg-input/50 " +
  focusRing;

/** 上一张。到头时禁用。 */
export function CarouselPrevious(props: CarouselPreviousProps) {
  const [own, rest] = split(props, ["class", "accessibilityLabel"]);
  return (
    <BaseCarouselPrevious
      {...rest}
      accessibilityLabel={own.accessibilityLabel ?? "上一张"}
      class={`${control} ${Vertical() ? "-top-12 left-1/2 -ml-3.5" : "top-1/2 -left-12 -mt-3.5"} ${own.class ?? ""}`}
    >
      <Icon name={Vertical() ? "chevron-up" : "chevron-left"} />
    </BaseCarouselPrevious>
  );
}

/** 下一张。到头时禁用。 */
export function CarouselNext(props: CarouselNextProps) {
  const [own, rest] = split(props, ["class", "accessibilityLabel"]);
  return (
    <BaseCarouselNext
      {...rest}
      accessibilityLabel={own.accessibilityLabel ?? "下一张"}
      class={`${control} ${Vertical() ? "-bottom-12 left-1/2 -ml-3.5" : "top-1/2 -right-12 -mt-3.5"} ${own.class ?? ""}`}
    >
      <Icon name={Vertical() ? "chevron-down" : "chevron-right"} />
    </BaseCarouselNext>
  );
}

/** 一排圆点，放在幻灯片下面。手机上没有左右按钮的位置时用它。 */
export function CarouselPagination(props: CarouselPaginationProps) {
  const [own, rest] = split(props, ["class", "accessibilityLabel", "children"]);
  return (
    <BaseCarouselPagination
      {...rest}
      accessibilityLabel={own.accessibilityLabel ?? "选择一张"}
      class={`flex-row justify-center pt-3 ${own.class ?? ""}`}
    >
      {own.children}
    </BaseCarouselPagination>
  );
}

/** 一个圆点，按下跳到第 `index` 张（从 0 数）。 */
export function CarouselPaginationItem(props: CarouselPaginationItemProps) {
  const [own, rest] = split(props, ["class", "accessibilityLabel"]);
  return (
    <BaseCarouselPaginationItem
      {...rest}
      accessibilityLabel={own.accessibilityLabel ?? `第 ${props.index + 1} 张`}
      class={`group/dot size-5 items-center justify-center rounded-full border border-transparent ${focusRing} ${own.class ?? ""}`}
    >
      <View class="size-2 rounded-full bg-border transition-colors motion-reduce:transition-none group-hover/dot:bg-muted-foreground group-selected/dot:bg-primary" />
    </BaseCarouselPaginationItem>
  );
}
