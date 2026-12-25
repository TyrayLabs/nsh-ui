import { signal, Text, View } from "nsh";
import { Bubble, BubbleContent, Button, Icon, Input, Message, MessageContent, MessageScroller } from "tyray-nsh-ui";
import { type GalleryPage, Scene, Section } from "./section";

const support = [
  { id: 0, text: "你好，请问有什么可以帮你？", mine: false },
  { id: 1, text: "我的耳机只有左边有声音。", mine: true },
  { id: 2, text: "先把耳机放回充电盒，盖上等 10 秒，再拿出来试试。", mine: false },
  { id: 3, text: "试了，还是一样。", mine: true },
  { id: 4, text: "那麻烦你告诉我订单号，我帮你换一副新的，运费我们出。", mine: false },
];

/** 客服对话，新消息来了自动滚到底部。 */
function SupportScene() {
  const list = signal(support);
  const draft = signal("");
  const send = () => {
    if (!draft().trim()) return;
    list.update((all) => [...all, { id: all.length, text: draft().trim(), mine: true }]);
    draft.set("");
  };
  return (
    <Scene class="max-w-md">
      <View class="border-b border-border px-5 py-3.5">
        <Text class="text-sm font-medium text-card-foreground">在线客服</Text>
        <Text class="text-xs text-muted-foreground">通常一分钟内回复</Text>
      </View>
      <MessageScroller messages={list()} messageKey={(m) => m.id} toEndLabel="回到最新回复" class="h-72">
        {(message) => (
          <Message align={message().mine ? "end" : "start"}>
            <MessageContent>
              <Bubble variant={message().mine ? "default" : "muted"} align={message().mine ? "end" : "start"}>
                <BubbleContent>{message().text}</BubbleContent>
              </Bubble>
            </MessageContent>
          </Message>
        )}
      </MessageScroller>
      <View class="flex-row gap-2 border-t border-border p-3">
        <Input
          class="flex-1"
          accessibilityLabel="回复客服"
          placeholder="输入订单号"
          submitBehavior="submit"
          value={draft()}
          onChange={({ value }) => draft.set(value)}
          onSubmit={send}
        />
        <Button size="icon" accessibilityLabel="发送回复" disabled={!draft().trim()} onPress={send}>
          <Icon name="arrow-up" />
        </Button>
      </View>
    </Scene>
  );
}

const lines = [
  "帮我安排一个两天的行程。",
  "可以。第一天上午去老城区，那里适合步行，下午去美术馆，晚上在河边吃饭。",
  "第二天呢？",
  "第二天早上去市场吃早饭，然后坐缆车上山。下午四点前下山，避开高峰。",
  "需要提前订票吗？",
  "美术馆周末要提前预约，缆车现场买就行。",
  "好的，预算大概多少？",
  "两个人一共 800 元左右，不含住宿。",
];

function Scroller() {
  const messages = signal(lines.map((text, id) => ({ id, text, mine: id % 2 === 0 })));
  const add = () =>
    messages.update((all) => [...all, { id: all.length, text: `补充第 ${all.length - lines.length + 1} 条：记得带雨伞。`, mine: false }]);
  return (
    <Section title="跟着新消息滚动">
      <MessageScroller messages={messages()} messageKey={(m) => m.id} testID="scroller" class="h-80 rounded-xl border border-border">
        {(message) => (
          <Message align={message().mine ? "end" : "start"}>
            <MessageContent>
              <Bubble variant={message().mine ? "default" : "muted"} align={message().mine ? "end" : "start"}>
                <BubbleContent>{message().text}</BubbleContent>
              </Bubble>
            </MessageContent>
          </Message>
        )}
      </MessageScroller>
      <Button variant="outline" size="sm" class="self-start" testID="add" onPress={add}>
        来一条新消息
      </Button>
    </Section>
  );
}

export const messageScrollerPage: GalleryPage = {
  id: "message-scroller",
  title: "对话滚动 MessageScroller",
  description: "停在底部时跟着新消息走，往上翻时位置不动。",
  Showcase: SupportScene,
  Content: Scroller,
};
