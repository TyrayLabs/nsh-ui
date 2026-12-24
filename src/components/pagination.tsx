import { split, Text, View } from "nsh";
import { Pagination as BasePagination, type PaginationProps as BasePaginationProps } from "nsh/base";
import { ownValue } from "../lib/value";
import { focusRing } from "../lib/look";
import { Icon, IconStyle } from "./icon";

export interface PaginationProps extends Omit<BasePaginationProps, "page" | "itemClass" | "itemStyle" | "renderItem"> {
  /** 当前页，从 1 开始。给了就由应用控制。 */
  page?: number;
  /** 没有 `page` 时，一开始的页，默认 1。 */
  defaultPage?: number;
  /** 上一页按钮的文字，默认“上一页”。窗口窄时只显示箭头。 */
  previousText?: string;
  /** 下一页按钮的文字，默认“下一页”。窗口窄时只显示箭头。 */
  nextText?: string;
}

const item =
  "min-h-8 min-w-8 flex-row items-center justify-center rounded-lg border border-transparent text-sm font-medium text-foreground select-none transition-all motion-reduce:transition-none " +
  "selected:border-border selected:bg-background hover:bg-muted active:translate-y-px disabled:opacity-50 dark:selected:border-input dark:selected:bg-input/30 dark:hover:bg-muted/50 " +
  focusRing;

/** 分页：在一组结果的各页之间移动。`compact` 只留前后两个按钮，中间放 `children`。 */
export function Pagination(props: PaginationProps) {
  const [own, rest] = split(props, ["page", "defaultPage", "previousText", "nextText", "onChange", "class"]);
  const [page, hold] = ownValue(() => own.page, own.defaultPage ?? 1);
  const previous = () => own.previousText ?? "上一页";
  const next = () => own.nextText ?? "下一页";
  return (
    <BasePagination
      accessibilityLabel="分页"
      previousAccessibilityLabel={previous()}
      nextAccessibilityLabel={next()}
      {...rest}
      page={page()}
      onChange={(e) => {
        hold(e.page);
        own.onChange?.(e);
      }}
      class={`items-center gap-0.5 self-center ${own.class ?? ""}`}
      itemClass={item}
      renderItem={(it) => (
        <IconStyle.Provider value="size-4 tint-foreground">
          {it.kind === "page" ? (
            <Text class="px-1">{it.page}</Text>
          ) : it.kind === "ellipsis" ? (
            <Icon name="ellipsis" label="省略的页" />
          ) : it.kind === "previous" ? (
            <View class="flex-row items-center gap-1.5 pr-2.5 pl-1.5 max-sm:px-0">
              <Icon name="chevron-left" class="rtl:-scale-x-100" />
              <Text class="max-sm:hidden">{previous()}</Text>
            </View>
          ) : (
            <View class="flex-row items-center gap-1.5 pr-1.5 pl-2.5 max-sm:px-0">
              <Text class="max-sm:hidden">{next()}</Text>
              <Icon name="chevron-right" class="rtl:-scale-x-100" />
            </View>
          )}
        </IconStyle.Provider>
      )}
    />
  );
}
