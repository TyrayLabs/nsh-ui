import type { JSX } from "nsh";
import { signal, split, View, type ViewRef } from "nsh";
import { Select as BaseSelect, type SelectProps as BaseSelectProps } from "nsh/base";
import { joinField } from "../lib/field-scope";
import { backdrop, popupHidden, popupMargin, popupOffset } from "../lib/look";
import {
  asSheet,
  emptyText,
  groupContent,
  optionContent,
  row,
  type SelectSize,
  surface,
  trigger,
  TriggerContent,
} from "../lib/picker";
import { ownValue } from "../lib/value";
import { Icon } from "./icon";

export type { SelectSize } from "../lib/picker";

export interface SelectProps extends Omit<BaseSelectProps, "trigger" | "empty"> {
  /** 大小，默认 `default`。 */
  size?: SelectSize;
  /** 出错：危险色的边框和光环，旁边要有文字说明。 */
  invalid?: boolean;
  /** 搜索没有结果时显示的文字，默认“没有找到”。 */
  empty?: string;
}

/**
 * 下拉选择：从列表里选一个值。选项用 `items` 描述，`group` 相同的相邻选项归为一组。
 * 行为来自 nsh/base 的 `Select`，其余属性原样传给它；`class` 加在触发控件外面，用来定宽度。
 */
export function Select(props: SelectProps) {
  const [own, rest] = split(props, [
    "size",
    "invalid",
    "disabled",
    "accessibilityLabel",
    "accessibilityDescribedBy",
    "empty",
    "value",
    "defaultValue",
    "testID",
    "popupClass",
    "renderItem",
  ]);
  const [value, setValue] = ownValue(() => own.value, own.defaultValue ?? null);
  let box: ViewRef | undefined;
  const joined = joinField(own, { activate: () => box?.focus() });
  const query = signal("");
  const clearable = () => !!props.cleanable && value() !== null;
  return (
    <BaseSelect
      offset={popupOffset}
      margin={popupMargin}
      popupStartingClass={popupHidden}
      popupEndingClass={popupHidden}
      backdropClass={backdrop}
      listClass="p-1"
      searchPlaceholder="搜索"
      searchAccessibilityLabel="搜索"
      searchClass="mx-1 mt-1 min-h-8 rounded-lg border border-input/30 bg-input/30 px-2.5 text-sm text-foreground placeholder:text-muted-foreground"
      itemClass={row(props.presentation)}
      renderGroup={(group) =>
        groupContent(group, () => query() !== "" || props.items?.[0]?.group === group.title, props.presentation)
      }
      clearButtonAccessibilityLabel="清除"
      clearButtonClass="absolute top-0 right-1 bottom-0 my-auto size-6 items-center justify-center rounded-md hover:bg-muted"
      clearButton={<Icon name="x" class="size-3.5 tint-muted-foreground" />}
      {...rest}
      disabled={joined.disabled()}
      accessibilityLabel={joined.label()}
      accessibilityDescribedBy={joined.describedBy()}
      value={value()}
      onChange={(event) => {
        setValue(event.value);
        props.onChange?.(event);
      }}
      onQueryChange={(event) => {
        query.set(event.query);
        props.onQueryChange?.(event);
      }}
      onClose={() => {
        query.set("");
        props.onClose?.();
      }}
      popupClass={`${surface(props.presentation)} ${own.popupClass ?? ""}`}
      empty={emptyText(own.empty ?? "没有找到")}
      renderItem={(item) => optionContent(item, own.renderItem)}
      trigger={
        <View ref={box} testID={own.testID} accessibilityState={{ invalid: joined.invalid() }} class={trigger(own.size)}>
          <TriggerContent
            text={props.items?.find((item) => item.value === value())?.title}
            placeholder={props.placeholder}
            arrow={!clearable()}
          />
        </View>
      }
    />
  );
}
