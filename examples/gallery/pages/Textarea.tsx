import { signal, Text, View } from "nsh";
import { Button, Field, FieldDescription, FieldError, FieldGroup, FieldLabel, Textarea } from "tyray-nsh-ui";
import { type GalleryPage, Scene, SceneTitle, Section } from "./section";

/** 反馈问题。 */
function FeedbackScene() {
  const text = signal("打开大文件时，窗口会卡住两三秒。文件大约 80 MB，每次都会这样。");
  return (
    <Scene class="max-w-md gap-5 p-6">
      <SceneTitle title="反馈问题" detail="写得越具体，我们修得越快。" />
      <Field>
        <FieldLabel>发生了什么</FieldLabel>
        <Textarea class="min-h-28" maxLength={300} value={text()} onChange={({ value }) => text.set(value)} />
        <FieldDescription>{`${text().length} / 300`}</FieldDescription>
      </Field>
      <View class="flex-row justify-end gap-2">
        <Button variant="outline" onPress={() => text.set("")}>
          清空
        </Button>
        <Button disabled={!text().trim()}>提交反馈</Button>
      </View>
    </Scene>
  );
}

function Textareas() {
  const message = signal("");
  return (
    <View class="gap-8">
      <Section title="基本">
        <Textarea testID="basic" accessibilityLabel="留言" placeholder="写下你想说的话" />
      </Section>
      <Section title="状态">
        <FieldGroup>
          <Field>
            <FieldLabel>已填写</FieldLabel>
            <Textarea testID="filled" defaultValue={"门牌号在巷子右手边。\n到了请打电话，不要按门铃。"} />
            <FieldDescription>内容多了会自动长高。</FieldDescription>
          </Field>
          <Field disabled>
            <FieldLabel>禁用</FieldLabel>
            <Textarea testID="disabled" defaultValue="订单已发货，备注不能再修改。" />
          </Field>
          <Field invalid>
            <FieldLabel>出错</FieldLabel>
            <Textarea testID="invalid" defaultValue="不好用" />
            <FieldError>请至少写 10 个字，方便我们定位问题。</FieldError>
          </Field>
        </FieldGroup>
      </Section>
      <Section title="限制高度">
        <Textarea
          testID="limited"
          accessibilityLabel="会议记录"
          class="max-h-24"
          defaultValue={"一、确认发布时间\n二、检查安装包\n三、更新说明文档\n四、通知测试同事\n五、准备回退方案\n六、发布后观察两小时"}
        />
        <Text class="text-sm text-muted-foreground">最高 96，超出的部分滚动查看。</Text>
      </Section>
      <Section title="配合按钮">
        <View class="gap-2">
          <Textarea
            testID="message"
            accessibilityLabel="消息"
            placeholder="输入消息"
            value={message()}
            onChange={({ value }) => message.set(value)}
          />
          <Button testID="send" disabled={!message().trim()} onPress={() => message.set("")}>
            发送
          </Button>
        </View>
      </Section>
    </View>
  );
}

export const textareaPage: GalleryPage = {
  id: "textarea",
  title: "多行输入框 Textarea",
  description: "填写较长的文字，跟着内容长高。",
  Showcase: FeedbackScene,
  Content: Textareas,
};
