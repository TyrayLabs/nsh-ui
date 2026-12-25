import type { JSX, ViewRef } from "nsh";
import { computed, effect, keymap, Scroll, signal, Text, View } from "nsh";
import { Button as BaseButton, Input, Popover } from "nsh/base";
import { joinField } from "../lib/field-scope";
import { option, popup, popupHidden, popupMargin, popupOffset } from "../lib/look";
import { emptyText, revealWhen, type SelectSize, trigger, TriggerContent } from "../lib/picker";
import { ownValue } from "../lib/value";
import { Button } from "./button";
import { Icon } from "./icon";
import { scrollbarTheme } from "./scroll-area";

export interface CascaderItem {
  value: string;
  title: string;
  disabled?: boolean;
  /** 搜索时也能匹配的词，例如拼音。 */
  keywords?: string[];
  /** 下一级。 */
  children?: CascaderItem[];
}

export interface CascaderProps {
  /** 所有选项，一级套一级。 */
  items: CascaderItem[];
  /** 选中的每一级的值，从最上级开始，空数组表示没选。不写时组件自己保存。 */
  value?: string[];
  /** 没给 `value` 时，一开始的值。 */
  defaultValue?: string[];
  /** 选好了，或清除了。`items` 是选中的每一级。 */
  onChange?: (event: { value: string[]; items: CascaderItem[] }) => void;
  placeholder?: string;
  /** 大小，默认 `default`。 */
  size?: SelectSize;
  /** 能选任意一级，默认只能选最后一级。 */
  selectAnyLevel?: boolean;
  /** 指针移上去就展开下一级，默认要点一下。 */
  expandOnHover?: boolean;
  /** 上面有搜索框。 */
  searchable?: boolean;
  searchPlaceholder?: string;
  /** 选了以后可以清除。 */
  cleanable?: boolean;
  /** 选中后显示什么，默认是“浙江 / 杭州 / 西湖”。 */
  format?: (titles: string[]) => string;
  /** 没有结果时显示的文字，默认“没有找到”。 */
  empty?: string;
  disabled?: boolean;
  /** 出错：危险色的边框和光环，旁边要有文字说明。 */
  invalid?: boolean;
  /** 读屏软件念的名字，在 `Field` 里时用它的标签。 */
  accessibilityLabel?: string;
  accessibilityDescribedBy?: ViewRef | null;
  onOpenChange?: (event: { open: boolean }) => void;
  /** 追加的 class，用来定宽度。 */
  class?: string;
  testID?: string;
}

/** 按值一级一级找下去，找不到就停。 */
function follow(items: CascaderItem[], path: string[]): CascaderItem[] {
  const found: CascaderItem[] = [];
  let level: CascaderItem[] | undefined = items;
  for (const value of path) {
    const item: CascaderItem | undefined = level?.find((other) => other.value === value);
    if (!item) break;
    found.push(item);
    level = item.children;
  }
  return found;
}

const titles = (path: CascaderItem[]) => path.map((item) => item.title).join(" / ");

/** 级联选择：省市区这类一层套一层的选项，一列一列往下选。 */
export function Cascader(props: CascaderProps) {
  const [value, setValue] = ownValue(() => props.value, props.defaultValue ?? []);
  let box: ViewRef | undefined;
  const field = joinField(props, { activate: () => box?.focus() });
  const open = signal(false);
  /** 展开到哪里，最后一个是键盘停留的那一项。 */
  const path = signal<string[]>([]);
  const query = signal("");
  /** 搜索结果里键盘停在第几个。 */
  const hit = signal(0);

  const chosen = computed(() => follow(props.items, value()));
  const text = () => {
    const names = chosen().map((item) => item.title);
    return names.length ? (props.format?.(names) ?? names.join(" / ")) : undefined;
  };
  const columns = computed(() => {
    const lists = [props.items];
    for (const item of follow(props.items, path())) if (item.children?.length) lists.push(item.children);
    return lists;
  });
  const results = computed(() => {
    const word = query().trim().toLowerCase();
    if (!word) return [];
    const found: CascaderItem[][] = [];
    const visit = (items: CascaderItem[], above: CascaderItem[]) => {
      for (const item of items) {
        if (item.disabled) continue;
        const here = [...above, item];
        const words = here.flatMap((each) => [each.title, ...(each.keywords ?? [])]);
        const leaf = !item.children?.length;
        if ((leaf || props.selectAnyLevel) && words.some((each) => each.toLowerCase().includes(word))) found.push(here);
        if (!leaf) visit(item.children!, here);
      }
    };
    visit(props.items, []);
    return found;
  });

  const show = (next: boolean) => {
    if (next === open()) return;
    if (next) {
      query.set("");
      path.set(chosen().map((item) => item.value));
    }
    open.set(next);
    props.onOpenChange?.({ open: next });
  };
  const change = (items: CascaderItem[]) => {
    const next = items.map((item) => item.value);
    setValue(next);
    props.onChange?.({ value: next, items });
  };
  const choose = (items: CascaderItem[]) => {
    const item = items[items.length - 1];
    if (!item || item.disabled) return;
    path.set(items.map((each) => each.value));
    const leaf = !item.children?.length;
    if (leaf || props.selectAnyLevel) change(items);
    if (leaf || query()) show(false);
  };

  // 键盘：上下在一列里移动，左右换级，回车选中。
  const move = (by: number) => {
    if (query()) {
      const count = results().length;
      if (count) hit.set((hit() + by + count) % count);
      return;
    }
    const at = Math.max(0, path().length - 1);
    const list = columns()[at].filter((item) => !item.disabled);
    if (!list.length) return;
    const now = list.findIndex((item) => item.value === path()[at]);
    const next = now < 0 ? (by > 0 ? 0 : list.length - 1) : (now + by + list.length) % list.length;
    path.set([...path().slice(0, at), list[next].value]);
  };
  const deeper = () => {
    const at = follow(props.items, path()).at(-1);
    const first = path().length ? at?.children?.find((item) => !item.disabled) : undefined;
    if (first) path.set([...path(), first.value]);
    return !!first;
  };
  const enter = () => {
    if (query()) {
      const found = results()[hit()];
      if (found) choose(found);
      return;
    }
    const items = follow(props.items, path());
    const parent = !!items.at(-1)?.children?.length;
    if (items.length && (!parent || props.selectAnyLevel)) choose(items);
    else deeper();
  };
  effect(() => {
    if (!open()) return;
    const always = { when: "always", repeat: true, forFocus: true, overFocused: true } as const;
    keymap.bind({ down: () => move(1), up: () => move(-1) }, always);
    keymap.bind("enter", enter, { ...always, repeat: false });
    keymap.bind("tab", () => show(false), { when: "always", passThrough: true });
    if (!query())
      keymap.bind({ right: () => void deeper(), left: () => path().length > 1 && path.set(path().slice(0, -1)) }, always);
  });

  const clearable = () => !!props.cleanable && chosen().length > 0 && !field.disabled();
  return (
    <View class={`relative ${props.class ?? ""}`}>
      <Popover
        open={open()}
        onOpenChange={(event) => show(event.open && !field.disabled())}
        align="start"
        offset={popupOffset}
        margin={popupMargin}
        popupStartingClass={popupHidden}
        popupEndingClass={popupHidden}
        popupClass={`${popup} overflow-hidden`}
        trigger={
          <BaseButton
            ref={(node) => (box = node)}
            testID={props.testID}
            disabled={field.disabled()}
            role="combobox"
            accessibilityLabel={field.label() ?? props.placeholder}
            accessibilityValue={{ text: text() ?? "" }}
            accessibilityDescribedBy={field.describedBy()}
            accessibilityState={{ invalid: field.invalid() }}
            hasPopup
            class={`w-full ${trigger(props.size)}`}
          >
            <TriggerContent text={text()} placeholder={props.placeholder} arrow={!clearable()} />
          </BaseButton>
        }
      >
        <If when={props.searchable}>
          <View class="flex-row items-center gap-1.5 border-b border-border px-2.5">
            <Icon name="search" class="size-4 opacity-50" />
            <Input
              autoFocus
              value={query()}
              onChange={(event) => {
                query.set(event.value);
                hit.set(0);
              }}
              placeholder={props.searchPlaceholder ?? "搜索"}
              accessibilityLabel={props.searchPlaceholder ?? "搜索"}
              class="min-h-9 min-w-40 flex-1 text-sm text-foreground placeholder:text-muted-foreground"
            />
          </View>
        </If>
        <If
          when={query().trim()}
          else={
            <Scroll horizontal scrollbar={false}>
              <View class="flex-row">
                <Each of={columns()}>
                  {(items, depth) => (
                    <Column
                      items={items()}
                      first={depth() === 0}
                      active={path()[depth()]}
                      cursor={depth() === path().length - 1}
                      selected={value().length === depth() + 1 && value().slice(0, depth()).every((v, i) => v === path()[i]) ? value()[depth()] : undefined}
                      onChoose={(item) => choose([...follow(props.items, path().slice(0, depth())), item])}
                      onHover={(item) => {
                        if (props.expandOnHover && !item.disabled) path.set([...path().slice(0, depth()), item.value]);
                      }}
                    />
                  )}
                </Each>
              </View>
            </Scroll>
          }
        >
          <If when={results().length > 0} else={emptyText(props.empty ?? "没有找到")}>
            <Scroll scrollbar={scrollbarTheme} class="max-h-64">
              <View role="listbox" class="min-w-60 p-1">
                <Each of={results()}>
                  {(found, i) => (
                    <Row cursor={i() === hit()} onPress={() => choose(found())}>
                      <Text class="flex-1 truncate">{titles(found())}</Text>
                    </Row>
                  )}
                </Each>
              </View>
            </Scroll>
          </If>
        </If>
      </Popover>
      <If when={clearable()}>
        <Button
          variant="ghost"
          size="icon-xs"
          accessibilityLabel="清除"
          onPress={() => change([])}
          class="absolute top-0 right-1 bottom-0 my-auto"
        >
          <Icon name="x" class="tint-muted-foreground" />
        </Button>
      </If>
    </View>
  );
}

/** 一级选项。 */
function Column(props: {
  items: CascaderItem[];
  first: boolean;
  active?: string;
  cursor: boolean;
  selected?: string;
  onChoose: (item: CascaderItem) => void;
  onHover: (item: CascaderItem) => void;
}) {
  return (
    <Scroll scrollbar={scrollbarTheme} class={`max-h-64 min-w-36 ${props.first ? "" : "border-l border-border"}`}>
      <View role="listbox" class="p-1">
        <Each of={props.items} key={(item) => item.value}>
          {(item) => {
            const parent = () => !!item().children?.length;
            const active = () => props.active === item().value;
            return (
              <Row
                active={active()}
                cursor={active() && props.cursor}
                selected={props.selected === item().value}
                disabled={item().disabled}
                expanded={parent() ? active() : undefined}
                onPress={() => props.onChoose(item())}
                onMouseEnter={() => props.onHover(item())}
              >
                <Text class="flex-1 truncate">{item().title}</Text>
                <Icon
                  name={parent() ? "chevron-right" : "check"}
                  class={`size-4 ${parent() ? "tint-muted-foreground" : props.selected === item().value ? "tint-foreground" : "opacity-0"}`}
                />
              </Row>
            );
          }}
        </Each>
      </View>
    </Scroll>
  );
}

function Row(props: {
  active?: boolean;
  cursor?: boolean;
  selected?: boolean;
  disabled?: boolean;
  expanded?: boolean;
  onPress: () => void;
  onMouseEnter?: () => void;
  children?: JSX.Element;
}) {
  const row = revealWhen(() => !!props.cursor);
  return (
    <View
      ref={row}
      role="option"
      accessible
      accessibilityState={{ selected: !!props.selected, expanded: props.expanded, disabled: !!props.disabled }}
      focusable={false}
      disabled={props.disabled}
      onPress={props.onPress}
      onMouseEnter={props.onMouseEnter}
      class={`${option} ${props.active || props.cursor ? "bg-accent" : ""}`}
    >
      {props.children}
    </View>
  );
}
