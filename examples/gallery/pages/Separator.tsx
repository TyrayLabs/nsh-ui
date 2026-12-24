import { Text, View } from "nsh";
import { Separator } from "nsh-ui";
import { type GalleryPage, Section } from "./section";

function Separators() {
  return (
    <View class="gap-8">
      <Section title="横向">
        <View class="gap-4">
          <View class="gap-1">
            <Text class="text-sm font-medium text-foreground">账单</Text>
            <Text class="text-sm text-muted-foreground">每月 1 日自动扣款。</Text>
          </View>
          <Separator testID="horizontal" />
          <Text class="text-sm text-foreground">下次扣款：1 月 1 日，39 元</Text>
        </View>
      </Section>
      <Section title="竖向">
        <View class="h-5 flex-row items-center gap-4">
          <Text class="text-sm text-foreground">文档</Text>
          <Separator orientation="vertical" testID="vertical" />
          <Text class="text-sm text-foreground">源码</Text>
          <Separator orientation="vertical" />
          <Text class="text-sm text-foreground">更新记录</Text>
        </View>
      </Section>
    </View>
  );
}

export const separatorPage: GalleryPage = {
  id: "separator",
  title: "分隔线 Separator",
  description: "分开两组内容。",
  Content: Separators,
};
