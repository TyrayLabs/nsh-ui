import type { JSX, ViewRef } from "nsh";
import { computed, List, signal, Text, View } from "nsh";
import { Checkbox as BaseCheckbox } from "nsh/base";
import { choiceBox } from "../lib/choice";
import { FieldContext, joinField } from "../lib/field-scope";
import { option } from "../lib/look";
import { emptyText } from "../lib/picker";
import { ownValue } from "../lib/value";
import { Button } from "./button";
import { Checkbox } from "./checkbox";
import { Icon } from "./icon";
import { InputGroup, InputGroupAddon, InputGroupInput } from "./input-group";
import { scrollbarTheme } from "./scroll-area";

export interface TransferItem {
  value: string;
  title: string;
  /** 搜索时也能匹配的词，例如拼音。 */
  keywords?: string[];
  disabled?: boolean;
}

export interface TransferProps<T extends TransferItem = TransferItem> {
  /** 全部选项。 */
  items: T[];
  /** 右边一栏的值，按加入的先后。不写时组件自己保存。 */
  value?: string[];
  /** 没给 `value` 时，一开始在右边的值。 */
  defaultValue?: string[];
  /** 移动了一些选项：`value` 是右边现在的值，`moved` 是这次移动的。 */
  onChange?: (event: { value: string[]; direction: "right" | "left"; moved: string[] }) => void;
  /** 两栏的标题，默认“可选”和“已选”。 */
  titles?: [string, string];
  /** 两栏各有一个搜索框。 */
  searchable?: boolean;
  searchPlaceholder?: string;
  /** 只能从左往右移，右边每一项后面有移除按钮。 */
  oneWay?: boolean;
  /** 自己画一行的内容。 */
  renderItem?: (item: T) => JSX.Element;
  /** 没有内容时显示的文字，默认“没有内容”。 */
  empty?: string;
  disabled?: boolean;
  /** 出错：两栏变成危险色边框，旁边要有文字说明。 */
  invalid?: boolean;
  /** 读屏软件念的名字，在 `Field` 里时用它的标签。 */
  accessibilityLabel?: string;
  accessibilityDescribedBy?: ViewRef | null;
  /** 列表的 class，默认高 `h-56`。 */
  listClass?: string;
  /** 追加的 class。 */
  class?: string;
  testID?: string;
}

/** 穿梭框：两栏之间搬动选项，左边是可选的，右边是已选的。空间窄时上下排列。 */
export function Transfer<T extends TransferItem = TransferItem>(props: TransferProps<T>) {
  const [value, setValue] = ownValue(() => props.value, props.defaultValue ?? []);
  const field = joinField(props);
  const checked = { left: signal<string[]>([]), right: signal<string[]>([]) };
  const names = () => props.titles ?? ["可选", "已选"];
  const sides = computed(() => {
    const byValue = new Map(props.items.map((item) => [item.value, item]));
    const chosen = new Set(value());
    return {
      left: props.items.filter((item) => !chosen.has(item.value)),
      right: value().flatMap((each) => byValue.get(each) ?? []),
    };
  });
  /** 勾选的、确实还在这一栏里的。 */
  const ready = (side: "left" | "right") => {
    const marked = new Set(checked[side]());
    return sides()[side].flatMap((item) => (marked.has(item.value) && !item.disabled ? item.value : []));
  };
  const move = (direction: "left" | "right", moved: string[]) => {
    if (!moved.length) return;
    const gone = new Set(moved);
    const next = direction === "right" ? [...value(), ...moved] : value().filter((each) => !gone.has(each));
    checked[direction === "right" ? "left" : "right"].set([]);
    setValue(next);
    props.onChange?.({ value: next, direction, moved });
  };

  const panel = (side: "left" | "right") => (
    <Panel<T>
      testID={props.testID && `${props.testID}-${side}`}
      title={names()[side === "left" ? 0 : 1]}
      items={sides()[side]}
      checked={checked[side]()}
      onCheck={(next) => checked[side].set(next)}
      onRemove={props.oneWay && side === "right" ? (item) => move("left", [item.value]) : undefined}
      searchable={props.searchable}
      searchPlaceholder={props.searchPlaceholder}
      renderItem={props.renderItem}
      empty={props.empty}
      disabled={field.disabled()}
      invalid={field.invalid()}
      listClass={props.listClass}
    />
  );
  const arrow = (direction: "left" | "right") => {
    const from = direction === "right" ? "left" : "right";
    return (
      <Button
        variant={ready(from).length ? "default" : "outline"}
        size="icon-sm"
        disabled={field.disabled() || !ready(from).length}
        accessibilityLabel={`移到${names()[direction === "right" ? 1 : 0]}`}
        onPress={() => move(direction, ready(from))}
      >
        <Icon name={direction === "right" ? "chevron-right" : "chevron-left"} class="rotate-90 @md/transfer:rotate-0" />
      </Button>
    );
  };
  return (
    <View
      testID={props.testID}
      role="group"
      accessible={false}
      accessibilityLabel={field.label()}
      accessibilityDescribedBy={field.describedBy()}
      class={`@container/transfer w-full ${props.class ?? ""}`}
    >
      {/* 外面 Field 的标签和出错是整个穿梭框的，不是里面勾选框的。 */}
      <FieldContext.Provider value={null}>
        {() => (
          <View class="items-stretch gap-3 @md/transfer:flex-row @md/transfer:items-center">
            {panel("left")}
            <View class="flex-row justify-center gap-2 @md/transfer:flex-col">
              {arrow("right")}
              <If when={!props.oneWay}>{arrow("left")}</If>
            </View>
            {panel("right")}
          </View>
        )}
      </FieldContext.Provider>
    </View>
  );
}

function Panel<T extends TransferItem>(props: {
  title: string;
  items: T[];
  checked: string[];
  onCheck: (next: string[]) => void;
  /** 给了就不勾选，每一行后面是移除按钮。 */
  onRemove?: (item: T) => void;
  searchable?: boolean;
  searchPlaceholder?: string;
  renderItem?: (item: T) => JSX.Element;
  empty?: string;
  disabled: boolean;
  invalid: boolean;
  listClass?: string;
  testID?: string;
}) {
  const query = signal("");
  const shown = computed(() => {
    const word = query().trim().toLowerCase();
    if (!word) return props.items;
    return props.items.filter((item) => [item.title, ...(item.keywords ?? [])].some((each) => each.toLowerCase().includes(word)));
  });
  const marked = computed(() => new Set(props.checked));
  const free = () => shown().filter((item) => !item.disabled);
  const on = () => free().filter((item) => marked().has(item.value)).length;
  const all = () => free().length > 0 && on() === free().length;
  const toggle = (item: T, next: boolean) =>
    props.onCheck(next ? [...props.checked, item.value] : props.checked.filter((each) => each !== item.value));
  const toggleAll = () => {
    const these = new Set(free().map((item) => item.value));
    const others = props.checked.filter((each) => !these.has(each));
    props.onCheck(all() ? others : [...others, ...these]);
  };
  const content = (item: T) => (props.renderItem ? props.renderItem(item) : <Text class="truncate">{item.title}</Text>);
  return (
    <View
      testID={props.testID}
      role="group"
      accessible={false}
      accessibilityLabel={props.title}
      class={`min-w-0 overflow-hidden rounded-lg border @md/transfer:flex-1 ${props.invalid ? "border-destructive" : "border-border"} ${
        props.disabled ? "opacity-50" : ""
      }`}
    >
      <View class="min-h-9 flex-row items-center gap-2 border-b border-border bg-muted/50 px-3">
        <If when={!props.onRemove}>
          <Checkbox
            accessibilityLabel={`全选${props.title}`}
            checked={all()}
            indeterminate={on() > 0 && !all()}
            disabled={props.disabled || free().length === 0}
            onChange={toggleAll}
            class="disabled:opacity-50"
          />
        </If>
        <Text class="min-w-0 flex-1 truncate text-sm font-medium text-foreground">{props.title}</Text>
        <Text class="text-xs text-muted-foreground tabular-nums">
          {on() && !props.onRemove ? `${on()}/${shown().length} 项` : `${shown().length} 项`}
        </Text>
      </View>
      <If when={props.searchable}>
        <View class="p-2 pb-1">
          <InputGroup>
            <InputGroupInput
              value={query()}
              onChange={(event) => query.set(event.value)}
              disabled={props.disabled}
              placeholder={props.searchPlaceholder ?? "搜索"}
              accessibilityLabel={`搜索${props.title}`}
            />
            <InputGroupAddon>
              <Icon name="search" />
            </InputGroupAddon>
          </InputGroup>
        </View>
      </If>
      <List
        each={shown()}
        keyExtractor={(item) => item.value}
        estimatedItemSize={32}
        scrollbar={scrollbarTheme}
        contentClass="p-1"
        empty={emptyText(props.empty ?? "没有内容")}
        class={`h-56 ${props.listClass ?? ""}`}
      >
        {(item) => (
          <If
            when={props.onRemove}
            else={
              <BaseCheckbox
                checked={marked().has(item().value)}
                disabled={props.disabled || item().disabled}
                accessibilityLabel={item().title}
                onChange={(event) => toggle(item(), event.checked)}
                class={`${option} min-h-8 gap-2 px-2 text-foreground ${props.disabled ? "disabled:opacity-100" : ""}`}
                indicatorClass={`rounded-[calc(var(--radius)*0.4)] ${choiceBox} disabled:opacity-100`}
                indicator={
                  <If when={marked().has(item().value)}>
                    <Icon name="check" class="size-3.5 tint-primary-foreground" />
                  </If>
                }
              >
                <View class="min-w-0 flex-1">{() => content(item())}</View>
              </BaseCheckbox>
            }
          >
            <View class="min-h-8 flex-row items-center gap-2 rounded-md pr-1 pl-2 text-sm text-foreground hover:bg-accent">
              <View class="min-w-0 flex-1">{() => content(item())}</View>
              <Button
                variant="ghost"
                size="icon-xs"
                disabled={props.disabled || item().disabled}
                accessibilityLabel={`移除${item().title}`}
                onPress={() => props.onRemove?.(item())}
              >
                <Icon name="x" class="tint-muted-foreground" />
              </Button>
            </View>
          </If>
        )}
      </List>
    </View>
  );
}
