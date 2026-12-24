import { signal, Text, View } from "nsh";
import { Avatar, Button, Skeleton } from "nsh-ui";
import { type GalleryPage, Section } from "./section";

function Skeletons() {
  const loaded = signal(false);
  return (
    <View class="gap-8">
      <Section title="头像和文字">
        <If
          when={loaded()}
          else={
            <View class="flex-row items-center gap-4" testID="loading">
              <Skeleton class="size-10 rounded-full" />
              <View class="gap-2">
                <Skeleton class="h-4 w-40" />
                <Skeleton class="h-4 w-28" />
              </View>
            </View>
          }
        >
          <View class="flex-row items-center gap-4">
            <Avatar size="lg" name="林晓" />
            <View>
              <Text class="text-sm font-medium text-foreground">林晓</Text>
              <Text class="text-sm text-muted-foreground">产品设计师</Text>
            </View>
          </View>
        </If>
        <Button variant="outline" size="sm" class="self-start" testID="toggle" onPress={() => loaded.update((v) => !v)}>
          {loaded() ? "看占位块" : "看加载后的内容"}
        </Button>
      </Section>
      <Section title="卡片">
        <View class="w-64 gap-3">
          <Skeleton class="h-32 rounded-xl" />
          <Skeleton class="h-4" />
          <Skeleton class="h-4 w-48" />
        </View>
      </Section>
    </View>
  );
}

export const skeletonPage: GalleryPage = {
  id: "skeleton",
  title: "骨架屏 Skeleton",
  description: "内容加载时先占住位置。",
  Content: Skeletons,
};
