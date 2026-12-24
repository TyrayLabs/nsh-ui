import { View } from "nsh";
import { Button, Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle, Icon } from "nsh-ui";
import { type GalleryPage, Section } from "./section";

function Empties() {
  return (
    <View class="gap-8">
      <Section title="带操作">
        <Empty testID="empty">
          <EmptyHeader>
            <EmptyMedia variant="icon" testID="empty-media">
              <Icon name="folder-plus" />
            </EmptyMedia>
            <EmptyTitle>还没有项目</EmptyTitle>
            <EmptyDescription>新建一个项目，或者导入已有的文件夹。</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <View class="flex-row gap-2">
              <Button>新建项目</Button>
              <Button variant="outline">导入</Button>
            </View>
          </EmptyContent>
        </Empty>
      </Section>
      <Section title="虚线框">
        <Empty class="border border-dashed border-border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Icon name="upload" />
            </EmptyMedia>
            <EmptyTitle>没有上传过文件</EmptyTitle>
            <EmptyDescription>单个文件最大 200 MB。</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button variant="outline" size="sm">
              选择文件
            </Button>
          </EmptyContent>
        </Empty>
      </Section>
      <Section title="只有文字">
        <Empty>
          <EmptyHeader>
            <EmptyTitle>没有找到“月度报表”</EmptyTitle>
            <EmptyDescription>换个关键词，或者检查有没有打错字。</EmptyDescription>
          </EmptyHeader>
        </Empty>
      </Section>
    </View>
  );
}

export const emptyPage: GalleryPage = {
  id: "empty",
  title: "空状态 Empty",
  description: "没有内容时，说明原因和下一步。",
  Content: Empties,
};
