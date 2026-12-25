import { Text, View } from "nsh";
import { Avatar, Button, Separator } from "tyray-nsh-ui";
import { portrait } from "./sample";
import { type GalleryPage, Scene, Section } from "./section";

/** 作者主页，用细线分开数字和内容。 */
function AuthorScene() {
  const numbers: [string, string][] = [
    ["128", "文章"],
    ["3,420", "关注者"],
    ["96", "正在关注"],
  ];
  return (
    <Scene class="max-w-md gap-5 p-6">
      <View class="flex-row items-center gap-4">
        <Avatar size="lg" name="林晓" src={portrait("#7d8fa8")} />
        <View class="min-w-0 flex-1">
          <Text class="text-base font-semibold text-card-foreground">林晓</Text>
          <Text class="text-sm text-muted-foreground">写山，也写人。</Text>
        </View>
        <Button>关注</Button>
      </View>
      <Separator />
      <View class="flex-row items-center">
        {numbers.map(([value, name], i) => (
          <>
            {i > 0 ? <Separator orientation="vertical" class="h-8 self-center" /> : null}
            <View class="flex-1 items-center">
              <Text class="text-lg font-semibold text-card-foreground tabular-nums">{value}</Text>
              <Text class="text-xs text-muted-foreground">{name}</Text>
            </View>
          </>
        ))}
      </View>
      <Separator />
      <Text class="text-sm text-card-foreground">最近在写一组关于清晨的文章，每周三更新。</Text>
    </Scene>
  );
}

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
  Showcase: AuthorScene,
  Content: Separators,
};
