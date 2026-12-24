import { View } from "nsh";
import {
  Avatar,
  Bubble,
  BubbleContent,
  BubbleGroup,
  Marker,
  Message,
  MessageAvatar,
  MessageContent,
  MessageFooter,
  MessageHeader,
} from "nsh-ui";
import { portrait } from "./sample";
import { type GalleryPage, Section } from "./section";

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
  Content: Messages,
};
