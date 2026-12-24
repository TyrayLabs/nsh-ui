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
  Icon,
  Spinner,
} from "nsh-ui";
import { landscape } from "./sample";
import { type GalleryPage, Section } from "./section";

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
  Content: Attachments,
};
