import { Image, signal, Text, View } from "nsh";
import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentGroup,
  AttachmentMedia,
  type AttachmentState,
  AttachmentTitle,
  AttachmentTrigger,
  Button,
  Icon,
  Spinner,
  Textarea,
} from "tyray-nsh-ui";
import { landscape } from "./sample";
import { type GalleryPage, Scene, Section } from "./section";

/** 写邮件，附件排在正文下面。 */
function ComposerScene() {
  const files = signal(["发布说明.docx", "安装步骤.pdf"]);
  return (
    <Scene class="max-w-lg">
      {[
        ["收件人", "客服组"],
        ["主题", "2.4.0 版本的更新说明"],
      ].map(([name, value]) => (
        <View class="flex-row items-center gap-3 border-b border-border px-5 py-3">
          <Text class="w-14 text-sm text-muted-foreground">{name}</Text>
          <Text class="flex-1 text-sm text-card-foreground">{value}</Text>
        </View>
      ))}
      <View class="gap-4 p-5">
        <Textarea
          class="min-h-24"
          accessibilityLabel="邮件正文"
          defaultValue={"大家好，新版本明天上午十点发布。\n用户可能会问到深色模式和离线草稿，常见问题写在附件里了。"}
        />
        <Each of={files()}>
          {(name) => (
            <Attachment size="sm" class="w-full">
              <AttachmentMedia>
                <Icon name="file-text" />
              </AttachmentMedia>
              <AttachmentContent>
                <AttachmentTitle>{name()}</AttachmentTitle>
                <AttachmentDescription>已上传</AttachmentDescription>
              </AttachmentContent>
              <AttachmentActions>
                <AttachmentAction
                  accessibilityLabel={`去掉${name()}`}
                  onPress={() => files.update((all) => all.filter((item) => item !== name()))}
                >
                  <Icon name="x" />
                </AttachmentAction>
              </AttachmentActions>
            </Attachment>
          )}
        </Each>
      </View>
      <View class="flex-row items-center gap-2 border-t border-border px-5 py-3">
        <Button
          variant="ghost"
          iconStart={<Icon name="paperclip" />}
          onPress={() => files.update((all) => [...all, `截图 ${all.length + 1}.png`])}
        >
          添加附件
        </Button>
        <View class="flex-1" />
        <Button>发送邮件</Button>
      </View>
    </Scene>
  );
}

const states: [AttachmentState, string, string][] = [
  ["idle", "合同扫描件.pdf", "等待上传"],
  ["uploading", "年度报告.pdf", "正在上传 64%"],
  ["processing", "采访录音.mp3", "正在转成文字"],
  ["error", "产品视频.mp4", "上传失败，文件超过 200 MB"],
  ["done", "报价单.xlsx", "表格，24 KB"],
];

function Attachments() {
  const log = signal("还没有操作");
  return (
    <View class="gap-8">
      <Section title="状态">
        {states.map(([state, name, detail]) => (
          <Attachment state={state} class="w-full" testID={`file-${state}`}>
            <AttachmentMedia>
              {state === "uploading" || state === "processing" ? (
                <Spinner />
              ) : (
                <Icon name={state === "error" ? "file-warning" : "file-text"} />
              )}
            </AttachmentMedia>
            <AttachmentContent>
              <AttachmentTitle>{name}</AttachmentTitle>
              <AttachmentDescription>{detail}</AttachmentDescription>
            </AttachmentContent>
            <AttachmentActions>
              <AttachmentAction accessibilityLabel={`移除${name}`}>
                <Icon name="x" />
              </AttachmentAction>
            </AttachmentActions>
          </Attachment>
        ))}
      </Section>
      <Section title="大小">
        {(["default", "sm", "xs"] as const).map((size) => (
          <Attachment size={size} testID={`size-${size}`}>
            <AttachmentMedia>
              <Icon name="file-code" />
            </AttachmentMedia>
            <AttachmentContent>
              <AttachmentTitle>button.tsx</AttachmentTitle>
              <If when={size !== "xs"}>
                <AttachmentDescription>代码，5 KB</AttachmentDescription>
              </If>
            </AttachmentContent>
          </Attachment>
        ))}
      </Section>
      <Section title="图片，能点开和移除">
        <AttachmentGroup>
          {["山顶.jpg", "营地.jpg", "湖边的清晨.jpg"].map((name) => (
            <Attachment orientation="vertical">
              <AttachmentMedia variant="image">
                <Image src={landscape} class="size-full object-cover" />
              </AttachmentMedia>
              <AttachmentContent>
                <AttachmentTitle>{name}</AttachmentTitle>
                <AttachmentDescription>2.1 MB</AttachmentDescription>
              </AttachmentContent>
              <AttachmentTrigger label={`打开${name}`} onPress={() => log.set(`打开了${name}`)} />
              <AttachmentActions>
                <AttachmentAction variant="secondary" accessibilityLabel={`移除${name}`} onPress={() => log.set(`移除了${name}`)}>
                  <Icon name="x" />
                </AttachmentAction>
              </AttachmentActions>
            </Attachment>
          ))}
        </AttachmentGroup>
        <Text class="text-sm text-muted-foreground">{log()}</Text>
      </Section>
    </View>
  );
}

export const attachmentPage: GalleryPage = {
  id: "attachment",
  title: "附件 Attachment",
  description: "文件或图片，带上传状态和操作。",
  Showcase: ComposerScene,
  Content: Attachments,
};
