// 给 live.test.tsx 用：种类、大小、状态变化时，里面的部件也要跟着变。
import { mount, signal, View } from "nsh";
import {
  Alert,
  AlertDescription,
  Attachment,
  AttachmentContent,
  AttachmentDescription,
  Avatar,
  AvatarGroup,
  Bubble,
  BubbleContent,
  Button,
  Card,
  CardTitle,
  Icon,
  Item,
  ItemDescription,
  Message,
  MessageContent,
  Spinner,
  Toggle,
  TraceLine,
  TraceTitle,
} from "tyray-nsh-ui";

function App() {
  const on = signal(false);
  return (
    <View class="flex-1 gap-2 bg-background p-4">
      <Button testID="flip" onPress={() => on.set(true)}>
        切换
      </Button>
      <Button size={on() ? "lg" : "xs"}>
        <Icon name="plus" testID="button-icon" />
      </Button>
      <Toggle size={on() ? "default" : "sm"}>
        <Icon name="bold" testID="toggle-icon" />
      </Toggle>
      <Bubble variant={on() ? "default" : "muted"}>
        <BubbleContent testID="bubble">气泡</BubbleContent>
      </Bubble>
      <Message align={on() ? "end" : "start"} testID="message">
        <MessageContent>
          <Bubble testID="message-bubble">
            <BubbleContent>消息</BubbleContent>
          </Bubble>
        </MessageContent>
      </Message>
      <Card size={on() ? "sm" : "default"}>
        <CardTitle>卡片</CardTitle>
      </Card>
      <Alert variant={on() ? "destructive" : "default"}>
        <AlertDescription>提示</AlertDescription>
      </Alert>
      <Item size={on() ? "xs" : "default"}>
        <ItemDescription>条目</ItemDescription>
      </Item>
      <Attachment state={on() ? "error" : "done"}>
        <AttachmentContent>
          <AttachmentDescription>附件</AttachmentDescription>
        </AttachmentContent>
      </Attachment>
      <TraceLine status={on() ? "error" : undefined}>
        <Spinner />
        <TraceTitle>过程</TraceTitle>
      </TraceLine>
      <AvatarGroup size={on() ? "lg" : "sm"}>
        <Avatar name="林晓" testID="avatar" />
      </AvatarGroup>
    </View>
  );
}

mount(() => <App />);
