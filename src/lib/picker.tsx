// 下拉选择类控件（Select、NativeSelect、Combobox、DatePicker）共用的样式和部件。
import type { JSX, ViewRef } from "nsh";
import { cleanup, effect, platform, Text, View } from "nsh";
import type { MenuPresentation, SelectEntry, SelectGroup } from "nsh/base";
import { Icon } from "../components/icon";
import { field, option, optionLabel, optionSeparator, popup } from "./look";

export type SelectSize = "sm" | "default";

/** 触发控件的外框，和输入框同样的外观。 */
export const trigger = (size: SelectSize = "default") =>
  `flex-row items-center justify-between gap-1.5 pr-2 pl-2.5 select-none dark:hover:bg-input/50 ${field} ${size === "sm" ? "min-h-7 rounded-md py-0.5" : "min-h-8 py-1"}`;

/** 触发控件里的内容：选中项或提示文字，加一个向下的箭头。 */
export function TriggerContent(props: { text?: string; placeholder?: string | null; arrow?: boolean }) {
  return (
    <>
      <Text class={`shrink truncate ${props.text === undefined ? "text-muted-foreground" : ""}`}>
        {props.text ?? props.placeholder ?? ""}
      </Text>
      <Icon name="chevron-down" class={`size-4 tint-muted-foreground ${props.arrow === false ? "invisible" : ""}`} />
    </>
  );
}

/** 弹层是不是底部面板：手机和平板默认是，桌面默认不是。 */
export const asSheet = (presentation: MenuPresentation = "auto") =>
  presentation === "auto" ? !platform.desktop : presentation === "sheet";

/** 弹层的底：桌面是弹出框，手机是贴着屏幕底部的面板。 */
export const surface = (presentation?: MenuPresentation) =>
  asSheet(presentation)
    ? "rounded-t-xl bg-popover pb-[env(safe-area-inset-bottom)] text-base text-popover-foreground shadow-lg"
    : popup;

/** 列表里的一行。手指点的面板里更高、字更大。 */
export const row = (presentation?: MenuPresentation) =>
  `group pr-2 ${option} ${asSheet(presentation) ? "min-h-11 px-3 text-base" : ""}`;

/** 一行的内容，选中时右边有对勾。 */
export function optionContent(item: SelectEntry, render?: (item: SelectEntry) => JSX.Element) {
  return (
    <View class="flex-1 flex-row items-center gap-2">
      <View class="flex-1">{render ? render(item) : <Text class="truncate">{item.title}</Text>}</View>
      <Icon name="check" class="size-4 tint-foreground opacity-0 group-selected:opacity-100" />
    </View>
  );
}

/** 分组标题，上面有分隔线；`plain` 时没有：第一组，或正在搜索。 */
export function groupContent(group: SelectGroup, plain: () => boolean, presentation?: MenuPresentation) {
  return (
    <View>
      <If when={!plain()}>
        <View class={optionSeparator} />
      </If>
      <Text class={`${optionLabel} ${asSheet(presentation) ? "px-3" : ""}`}>{group.title}</Text>
    </View>
  );
}

/** 没有结果时的文字。 */
export const emptyText = (text: string) => <Text class="py-6 text-center text-sm text-muted-foreground">{text}</Text>;

/** 键盘移到这一行时把它滚进视野，返回给这一行的 `ref`。等一帧再滚：弹层刚打开时还没排好版。 */
export function revealWhen(cursor: () => boolean) {
  let row: ViewRef | undefined;
  effect(() => {
    if (!cursor()) return;
    const frame = requestAnimationFrame(() => row?.reveal({ vertical: "nearest", animated: false }));
    cleanup(() => cancelAnimationFrame(frame));
  });
  return (node: ViewRef) => {
    row = node;
  };
}
