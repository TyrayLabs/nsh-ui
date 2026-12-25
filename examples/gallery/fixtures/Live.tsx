// 给 live.test.tsx 用：只有一个子元素、而且会变化时，每个组件都要跟着更新。
import { mount, signal, Text, View } from "nsh";
import {
  Alert,
  AlertTitle,
  Attachment,
  AttachmentTitle,
  Avatar,
  AvatarBadge,
  Badge,
  Bubble,
  BubbleContent,
  Button,
  Card,
  CardContent,
  Checkbox,
  Combobox,
  DatePicker,
  Field,
  FieldError,
  FieldLabel,
  Item,
  ItemTitle,
  Kbd,
  Message,
  MessageContent,
  Select,
  Toggle,
  TraceLine,
  TraceTitle,
} from "tyray-nsh-ui";

function App() {
  const on = signal(false);
  const word = () => (on() ? "新" : "旧");
  return (
    <View class="flex-1 gap-2 bg-background p-4">
      <Button testID="flip" onPress={() => on.set(true)}>
        切换
      </Button>
      <Kbd testID="kbd">{word()}</Kbd>
      <Badge testID="badge">{word()}</Badge>
      <Toggle testID="toggle">{word()}</Toggle>
      <Bubble testID="bubble">
        <BubbleContent>{word()}</BubbleContent>
      </Bubble>
      <Alert testID="alert">
        <If when={on()} else={<AlertTitle>旧</AlertTitle>}>
          <AlertTitle>新</AlertTitle>
        </If>
      </Alert>
      <Card testID="card">
        {on() ? <CardContent>新</CardContent> : <CardContent>旧</CardContent>}
      </Card>
      <Item testID="item">{on() ? <ItemTitle>新</ItemTitle> : <ItemTitle>旧</ItemTitle>}</Item>
      <Attachment testID="attachment">{on() ? <AttachmentTitle>新</AttachmentTitle> : <AttachmentTitle>旧</AttachmentTitle>}</Attachment>
      <Message testID="message">{on() ? <MessageContent><Text>新</Text></MessageContent> : <MessageContent><Text>旧</Text></MessageContent>}</Message>
      <TraceLine testID="trace">{on() ? <TraceTitle>新</TraceTitle> : <TraceTitle>旧</TraceTitle>}</TraceLine>
      <Avatar name="林晓" testID="avatar">
        <AvatarBadge>{on() ? <Text>新</Text> : <Text>旧</Text>}</AvatarBadge>
      </Avatar>
      <Field invalid={on()}>
        <FieldLabel testID="fruit-label">水果</FieldLabel>
        <Select testID="fruit" items={[{ value: "apple", title: "苹果" }]} placeholder="选择" />
        <If when={on()}>
          <FieldError>请选择</FieldError>
        </If>
      </Field>
      <Field>
        <FieldLabel>城市</FieldLabel>
        <Combobox testID="city" items={[{ value: "bj", title: "北京" }]} placeholder="输入" />
      </Field>
      <Field disabled={on()}>
        <FieldLabel>日期</FieldLabel>
        <DatePicker testID="date" />
      </Field>
      <Checkbox accessibilityLabel="同意" />
    </View>
  );
}

mount(() => <App />);
