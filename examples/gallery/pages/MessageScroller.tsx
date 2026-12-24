import { signal, View } from "nsh";
import { Bubble, BubbleContent, Button, Message, MessageContent, MessageScroller } from "nsh-ui";
import { type GalleryPage, Section } from "./section";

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
  Content: Scroller,
};
