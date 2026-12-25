import type { Bounds, InputRef, JSX, ViewRef } from "nsh";
import { computed, effect, keymap, Overlay, Scroll, signal, split, Text, View } from "nsh";
import { option, popup, popupMargin, popupOffset } from "../lib/look";
import { revealWhen } from "../lib/picker";
import { ownValue } from "../lib/value";
import { scrollbarTheme } from "./scroll-area";
import { Spinner } from "./spinner";
import { Textarea, type TextareaProps } from "./textarea";

export interface MentionItem {
  /** 选中后写进文字里的内容，不带前面的符号。 */
  value: string;
  /** 列表里显示的名字，默认和 `value` 相同。 */
  title?: string;
  /** 搜索时也能匹配的词，例如拼音。 */
  keywords?: string[];
  disabled?: boolean;
}

export interface MentionsProps<T extends MentionItem = MentionItem> extends TextareaProps {
  /** 可以提到的人或事。数组用 `@` 触发；多种符号时写成 `{ "@": 同事, "#": 话题 }`。 */
  items: T[] | Record<string, T[]>;
  /** 选了一个。 */
  onSelect?: (event: { item: T; prefix: string }) => void;
  /** 正在输入符号后面的文字，用来向服务器查询。 */
  onSearch?: (event: { text: string; prefix: string }) => void;
  /** 按输入的文字筛选，默认 `true`。服务器已经筛选过时写 `false`。 */
  filterable?: boolean;
  /** 正在查询：列表里显示加载图标。 */
  loading?: boolean;
  /** 选中内容后面跟着的文字，默认一个空格。 */
  suffix?: string;
  /** 自己画一行的内容，例如加上头像。 */
  renderItem?: (item: T) => JSX.Element;
  /** 没有匹配时显示的文字，默认“没有找到”。 */
  empty?: string;
  /** 列表在光标的哪一边，默认 `bottom`，放不下时换到另一边。 */
  placement?: "top" | "bottom";
}

/** 光标前面正在写的那一段：`@` 的位置、符号、后面的文字。 */
function typing(text: string, caret: number, prefixes: string[]) {
  const before = text.slice(0, caret);
  let start = -1;
  let prefix = "";
  for (const each of prefixes) {
    const at = before.lastIndexOf(each);
    if (at > start) [start, prefix] = [at, each];
  }
  if (start < 0) return null;
  const word = before.slice(start + prefix.length);
  // 有空白就是写完了；前面紧跟字母数字的是邮箱地址，不是提及。
  if (/\s/.test(word) || /[A-Za-z0-9]/.test(before[start - 1] ?? "")) return null;
  return { start, prefix, word };
}

/**
 * 文字变化后光标在哪里。有的平台先报告文字、后报告光标，一次写进多个字时甚至不报告：
 * 光标后面的文字不会变，从这里推算。
 */
function caretAfter(before: string, after: string, caret: number) {
  const tail = after.slice(caret);
  if (caret <= after.length && before.endsWith(tail)) return caret;
  return Math.max(0, after.length - Math.max(0, before.length - caret));
}

/**
 * 提及：在多行输入框里打 `@`，从弹出的列表里选人。上下键移动，回车或 Tab 选中，Escape 关闭。
 * 其余属性和 `Textarea` 相同；`class` 加在输入框上。
 */
export function Mentions<T extends MentionItem = MentionItem>(props: MentionsProps<T>) {
  const [own, rest] = split(props, [
    "items",
    "onSelect",
    "onSearch",
    "filterable",
    "loading",
    "suffix",
    "renderItem",
    "empty",
    "placement",
    "value",
    "defaultValue",
    "onChange",
    "onSelectionChange",
    "onCaretMove",
    "onCompositionChange",
    "onFocus",
    "onBlur",
    "ref",
  ]);
  const [value, setValue] = ownValue(() => own.value, own.defaultValue ?? "");
  let input: InputRef | undefined;
  const mark = signal<ViewRef | null>(null);
  const caret = signal(0);
  const place = signal<Bounds | null>(null);
  const focused = signal(false);
  const composing = signal(false);
  /** 在这个位置按过 Escape 或点了外面，不再打开。 */
  const dismissed = signal(-1);
  const cursor = signal(0);

  const groups = (): Record<string, T[]> => (Array.isArray(own.items) ? { "@": own.items } : own.items);
  const now = computed(() => typing(value(), caret(), Object.keys(groups())));
  const start = computed(() => now()?.start ?? -1);
  const word = computed(() => now()?.word ?? "");
  const found = computed(() => {
    const here = now();
    if (!here) return [];
    const all = groups()[here.prefix] ?? [];
    const text = here.word.toLowerCase();
    if (own.filterable === false || !text) return all;
    return all.filter((item) => [item.title ?? "", item.value, ...(item.keywords ?? [])].some((each) => each.toLowerCase().includes(text)));
  });
  const open = computed(() => focused() && start() >= 0 && start() !== dismissed() && !props.disabled && !props.readonly);

  effect(() => {
    if (start() < 0) dismissed.set(-1);
  });
  effect(() => {
    const here = now();
    cursor.set(0);
    if (here && focused()) own.onSearch?.({ text: here.word, prefix: here.prefix });
  });

  const choose = (item: T | undefined) => {
    const here = now();
    if (!item || item.disabled || !here) return;
    const head = value().slice(0, here.start) + here.prefix + item.value + (own.suffix ?? " ");
    const next = head + value().slice(caret());
    setValue(next);
    own.onChange?.({ value: next });
    caret.set(head.length);
    input?.focus();
    input?.setSelection(head.length);
    own.onSelect?.({ item, prefix: here.prefix });
  };
  const move = (by: number) => {
    const count = found().length;
    if (!found().some((item) => !item.disabled)) return;
    let next = cursor();
    do next = (next + by + count) % count;
    while (found()[next].disabled);
    cursor.set(next);
  };
  effect(() => {
    // 正在用输入法选字时，这些键归输入法。
    if (!open() || composing()) return;
    keymap.bind("escape", () => dismissed.set(start()), { when: "always", overFocused: true });
    if (!found().length) return;
    keymap.bind({ down: () => move(1), up: () => move(-1) }, { when: "always", repeat: true, overFocused: true });
    keymap.bind({ enter: () => choose(found()[cursor()]), tab: () => choose(found()[cursor()]) }, { when: "always", overFocused: true });
  });

  return (
    <View class="relative w-full">
      <Textarea
        {...rest}
        ref={(node) => {
          input = node;
          if (typeof own.ref === "function") own.ref(node);
        }}
        value={value()}
        onChange={(event) => {
          caret.set(caretAfter(value(), event.value, caret()));
          setValue(event.value);
          own.onChange?.(event);
        }}
        onSelectionChange={(event) => {
          caret.set(event.end);
          own.onSelectionChange?.(event);
        }}
        onCaretMove={(event) => {
          place.set(event.bounds);
          own.onCaretMove?.(event);
        }}
        onCompositionChange={(event) => {
          composing.set(event.composing);
          own.onCompositionChange?.(event);
        }}
        onFocus={() => {
          focused.set(true);
          own.onFocus?.();
        }}
        onBlur={() => {
          focused.set(false);
          own.onBlur?.();
        }}
      />
      {/* 跟着光标的记号，列表贴着它放，页面滚动时也跟得上。 */}
      <View
        ref={(node) => mark.set(node)}
        class="pointer-events-none absolute w-px"
        style={{ left: place()?.origin.x ?? 0, top: place()?.origin.y ?? 0, height: place()?.size.height ?? 20 }}
      />
      <If when={open() && mark()}>
        <Overlay
          anchor={mark()}
          placement={own.placement ?? "bottom"}
          align="start"
          offset={popupOffset}
          margin={popupMargin}
          onPressOutside={() => dismissed.set(start())}
          class={`${popup} max-w-80 min-w-44 overflow-hidden`}
        >
          <If
            when={!own.loading && found().length > 0}
            else={
              <View class="flex-row items-center justify-center gap-2 px-3 py-4">
                <If when={own.loading} else={<Text class="text-sm text-muted-foreground">{own.empty ?? "没有找到"}</Text>}>
                  <Spinner />
                  <Text class="text-sm text-muted-foreground">正在查找</Text>
                </If>
              </View>
            }
          >
            <Scroll scrollbar={scrollbarTheme} class="max-h-60">
              <View role="listbox" accessibilityLabel={`${now()?.prefix ?? ""}${word()}`} class="p-1">
                <Each of={found()} key={(item) => item.value}>
                  {(item, i) => (
                    <MentionRow
                      disabled={item().disabled}
                      cursor={i() === cursor()}
                      onHover={() => cursor.set(i())}
                      onPress={() => choose(item())}
                    >
                      {() => (own.renderItem ? own.renderItem(item()) : <Text class="truncate">{item().title ?? item().value}</Text>)}
                    </MentionRow>
                  )}
                </Each>
              </View>
            </Scroll>
          </If>
        </Overlay>
      </If>
    </View>
  );
}

function MentionRow(props: {
  disabled?: boolean;
  cursor: boolean;
  onHover: () => void;
  onPress: () => void;
  children?: JSX.Element;
}) {
  const row = revealWhen(() => props.cursor);
  return (
    <View
      ref={row}
      role="option"
      accessible
      accessibilityState={{ selected: props.cursor, disabled: !!props.disabled }}
      focusable={false}
      disabled={props.disabled}
      onMouseEnter={() => !props.disabled && props.onHover()}
      onPress={props.onPress}
      class={`${option} ${props.cursor && !props.disabled ? "bg-accent" : ""}`}
    >
      <View class="min-w-0 flex-1">{props.children}</View>
    </View>
  );
}
