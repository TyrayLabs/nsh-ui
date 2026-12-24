import type { JSX, ListRef } from "nsh";
import { List, signal, View } from "nsh";
import { Button } from "./button";
import { Icon } from "./icon";

export interface MessageScrollerProps<T> {
  /** 所有消息，从旧到新。 */
  messages: readonly T[];
  /** 每条消息不变的标识。 */
  messageKey: (message: T) => string | number;
  /** 怎么显示一条消息。 */
  children: (message: () => T) => JSX.Element;
  /** 回到底部按钮的读屏名字，默认“回到最新消息”。 */
  toEndLabel?: string;
  /** 追加的 class，用来给高度或 `flex-1`。 */
  class?: string;
  testID?: string;
}

/** 离底部多近算“在底部”：新消息来时会跟着滚动。 */
const nearEnd = 48;

/** 对话的滚动区。停在底部时跟着新消息走；往上翻时位置不动，出现回到底部的按钮。 */
export function MessageScroller<T>(props: MessageScrollerProps<T>) {
  const atEnd = signal(true);
  let list: ListRef | undefined;
  return (
    <View class={`overflow-hidden ${props.class ?? ""}`}>
      <List
        ref={list}
        testID={props.testID}
        each={props.messages}
        keyExtractor={(message) => String(props.messageKey(message))}
        estimatedItemSize={64}
        initialScrollAtEnd
        maintainVisibleContentPosition={{ autoscrollToBottomThreshold: nearEnd, animated: true }}
        fadingEdgeLength={12}
        keyboardDismissMode="interactive"
        onScroll={(e) => atEnd.set(e.contentSize.height - e.offset.y - e.size.height <= nearEnd)}
        contentClass="gap-6 p-4"
        class="flex-1"
      >
        {props.children}
      </List>
      <View
        accessibilityElementsHidden={atEnd()}
        class={`absolute inset-x-0 bottom-4 items-center transition motion-reduce:transition-none duration-200 ease-out ${atEnd() ? "pointer-events-none translate-y-4 scale-95 opacity-0" : "pointer-events-box-none"}`}
      >
        <Button
          variant="outline"
          size="icon-sm"
          disabled={atEnd()}
          accessibilityLabel={props.toEndLabel ?? "回到最新消息"}
          onPress={() => list?.scrollToEnd({ animated: true })}
          class="dark:bg-background"
        >
          <Icon name="arrow-down" />
        </Button>
      </View>
    </View>
  );
}
