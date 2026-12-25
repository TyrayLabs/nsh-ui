import { signal, Text, View } from "nsh";
import {
  Avatar,
  Bubble,
  BubbleContent,
  BubbleGroup,
  Button,
  Icon,
  Input,
  Marker,
  Message,
  MessageAvatar,
  MessageContent,
  MessageFooter,
  MessageHeader,
} from "tyray-nsh-ui";
import { portrait } from "./sample";
import { type GalleryPage, Scene, Section } from "./section";

/** 聊天窗口，可以真的发一条。 */
function ChatScene() {
  const sent = signal<string[]>([]);
  const draft = signal("");
  const send = () => {
    if (!draft().trim()) return;
    sent.update((all) => [...all, draft().trim()].slice(-2));
    draft.set("");
  };
  return (
    <Scene class="max-w-md">
      <View class="flex-row items-center gap-3 border-b border-border px-4 py-3">
        <Friend />
        <View class="min-w-0 flex-1">
          <Text class="text-sm font-medium text-card-foreground">周远</Text>
          <Text class="text-xs text-muted-foreground">在线</Text>
        </View>
        <Button variant="ghost" size="icon" accessibilityLabel="语音通话">
          <Icon name="phone" />
        </Button>
      </View>
      <View class="gap-5 p-4">
        <Message>
          <MessageAvatar>
            <Friend />
          </MessageAvatar>
          <MessageContent>
            <BubbleGroup>
              <Bubble variant="muted">
                <BubbleContent>首页的图我换好了，你看看。</BubbleContent>
              </Bubble>
              <Bubble variant="muted">
                <BubbleContent>手机上也试过，不闷了。</BubbleContent>
              </Bubble>
            </BubbleGroup>
          </MessageContent>
        </Message>
        <Message align="end">
          <MessageContent>
            <Bubble>
              <BubbleContent>好看，比之前透气。</BubbleContent>
            </Bubble>
          </MessageContent>
        </Message>
        <Each of={sent()} key={(text, i) => `${i}-${text}`}>
          {(text) => (
            <Message align="end">
              <MessageContent>
                <Bubble>
                  <BubbleContent>{text()}</BubbleContent>
                </Bubble>
              </MessageContent>
            </Message>
          )}
        </Each>
      </View>
      <View class="flex-row gap-2 border-t border-border p-3">
        <Input
          class="flex-1"
          accessibilityLabel="发给周远"
          placeholder="发给周远"
          submitBehavior="submit"
          value={draft()}
          onChange={({ value }) => draft.set(value)}
          onSubmit={send}
        />
        <Button size="icon" accessibilityLabel="发送这条" disabled={!draft().trim()} onPress={send}>
          <Icon name="arrow-up" />
        </Button>
      </View>
    </Scene>
  );
}

const Me = () => <Avatar name="林晓" src={portrait("#7d8fa8")} />;
const Friend = () => <Avatar name="周远" src={portrait("#a58b74")} />;

function Messages() {
  return (
    <Section title="对话">
      <View class="gap-6">
        <Message align="end">
          <MessageAvatar>
            <Me />
          </MessageAvatar>
          <MessageContent>
            <Bubble>
              <BubbleContent>我把新版本发上去了。</BubbleContent>
            </Bubble>
          </MessageContent>
        </Message>
        <Message testID="friend">
          <MessageAvatar>
            <Friend />
          </MessageAvatar>
          <MessageContent>
            <MessageHeader>周远</MessageHeader>
            <BubbleGroup>
              <Bubble variant="muted">
                <BubbleContent>周五下午五点？</BubbleContent>
              </Bubble>
              <Bubble variant="muted">
                <BubbleContent>我先看一眼监控，你别走开。</BubbleContent>
              </Bubble>
            </BubbleGroup>
          </MessageContent>
        </Message>
        <Message align="end" testID="mine">
          <MessageAvatar testID="avatar">
            <Me />
          </MessageAvatar>
          <MessageContent>
            <Bubble testID="last-bubble">
              <BubbleContent>放心，只改了一行。</BubbleContent>
            </Bubble>
            <MessageFooter>已送达</MessageFooter>
          </MessageContent>
        </Message>
        <Marker active>周远正在输入…</Marker>
      </View>
    </Section>
  );
}

export const messagePage: GalleryPage = {
  id: "message",
  title: "消息 Message",
  description: "头像、名字、气泡和发送状态排在一起。",
  Showcase: ChatScene,
  Content: Messages,
};
