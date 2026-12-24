import type { JSX } from "nsh";
import { signal, split, Text, View } from "nsh";
import { Combobox as BaseCombobox, type ComboboxProps as BaseComboboxProps, type ComboboxRef } from "nsh/base";
import { joinField } from "../lib/field-scope";
import { backdrop, popupHidden, popupMargin } from "../lib/look";
import { emptyText, groupContent, optionContent, row, surface } from "../lib/picker";
import { ownValue } from "../lib/value";
import { Button } from "./button";
import { Icon } from "./icon";

export interface ComboboxProps extends Omit<BaseComboboxProps, "triggerButton" | "empty"> {
  /** 出错：危险色的边框和光环，旁边要有文字说明。 */
  invalid?: boolean;
  /** 没有匹配时显示的文字，默认“没有找到”。 */
  empty?: string;
}

/** 多选时，已选的一项和它的移除按钮。 */
function ComboboxChip(props: { title: string; disabled?: boolean; onRemove: () => void }): JSX.Element {
  return (
    <View class="min-h-5 flex-row items-center gap-1 rounded-sm bg-muted pl-1.5">
      <Text class="text-xs font-medium text-foreground">{props.title}</Text>
      <Button
        variant="ghost"
        size="icon-xs"
        class="-ml-1 size-5 opacity-50 hover:opacity-100"
        accessibilityLabel={`移除${props.title}`}
        disabled={props.disabled}
        onPress={props.onRemove}
      >
        <Icon name="x" />
      </Button>
    </View>
  );
}

/**
 * 能打字筛选的下拉选择。值是数组；加 `multiple` 可以选多个，已选的显示成小标签。
 * 行为来自 nsh/base 的 `Combobox`，其余属性原样传给它；`class` 加在输入框外框上。
 */
export function Combobox(props: ComboboxProps) {
  const [own, rest] = split(props, [
    "invalid",
    "disabled",
    "accessibilityLabel",
    "accessibilityDescribedBy",
    "ref",
    "empty",
    "value",
    "defaultValue",
    "class",
    "popupClass",
    "renderItem",
    "prefix",
  ]);
  const [value, setValue] = ownValue<string[]>(() => own.value ?? undefined, own.defaultValue ?? []);
  let input: ComboboxRef | undefined;
  const joined = joinField(own, { activate: () => input?.focus() });
  const prefix = own.prefix;
  const query = signal("");
  const change = (next: string[]) => {
    setValue(next);
    props.onChange?.({ value: next });
  };
  const chips = () => (props.multiple ? value() : []);
  const look = () =>
    [
      "min-h-8 flex-row items-center rounded-lg border border-input bg-transparent transition-colors motion-reduce:transition-none dark:bg-input/30",
      "focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50",
      props.multiple ? "flex-wrap py-1 pr-1.5" : "pr-1.5",
      chips().length > 0 ? "pl-1" : "pl-2.5",
      joined.disabled() ? "bg-input/50 opacity-50 dark:bg-input/80" : "",
      joined.invalid()
        ? "border-destructive ring-3 ring-destructive/20 focus-within:border-destructive focus-within:ring-destructive/20 dark:border-destructive/50 dark:ring-destructive/40"
        : "",
      own.class ?? "",
    ].join(" ");
  return (
    <BaseCombobox
      offset={6}
      margin={popupMargin}
      popupStartingClass={popupHidden}
      popupEndingClass={popupHidden}
      backdropClass={backdrop}
      listClass="max-h-72 p-1"
      footerClass="border-t border-border p-1"
      inputClass={`min-w-16 flex-1 text-sm text-foreground placeholder:text-muted-foreground ${chips().length > 0 ? "pl-1.5" : ""}`}
      itemClass={row(props.presentation)}
      renderGroup={(group) =>
        groupContent(group, () => query() !== "" || props.items?.[0]?.group === group.title, props.presentation)
      }
      clearButtonAccessibilityLabel="清除"
      clearButtonClass="size-5 items-center justify-center rounded-md hover:bg-muted"
      clearButton={<Icon name="x" class="size-3.5 tint-muted-foreground" />}
      {...rest}
      ref={(node) => {
        input = node;
        if (typeof own.ref === "function") own.ref(node);
      }}
      disabled={joined.disabled()}
      accessibilityLabel={joined.label()}
      accessibilityDescribedBy={joined.describedBy()}
      class={look()}
      value={value()}
      onChange={(event) => change(event.value)}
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
      prefix={
        <View class={`flex-row flex-wrap items-center gap-1 ${prefix ? "pr-1.5" : ""}`}>
          {prefix}
          <Each of={chips()} key={(chosen) => chosen}>
            {(chosen) => (
              <ComboboxChip
                title={props.items?.find((item) => item.value === chosen())?.title ?? chosen()}
                disabled={joined.disabled()}
                onRemove={() => change(value().filter((other) => other !== chosen()))}
              />
            )}
          </Each>
        </View>
      }
      triggerButton={
        <View class={`size-5 items-center justify-center ${props.cleanable && value().length > 0 ? "hidden" : ""}`}>
          <Icon name="chevron-down" class="size-4 tint-muted-foreground" />
        </View>
      }
    />
  );
}
