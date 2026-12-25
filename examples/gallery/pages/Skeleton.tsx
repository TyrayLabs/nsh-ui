import { Image, signal, Text, View } from "nsh";
import { Avatar, Button, Icon, Skeleton } from "tyray-nsh-ui";
import { landscape, portrait } from "./sample";
import { type GalleryPage, Scene, SceneTitle, Section } from "./section";

/** 文章列表，加载时先占好位置，内容出来后不跳动。 */
function FeedScene() {
  const ready = signal(false);
  const articles: [string, string, string][] = [
    ["山里的一周", "林晓", "#7d8fa8"],
    ["第一次一个人出门", "周远", "#a58b74"],
  ];
  return (
    <Scene class="max-w-lg gap-5 p-6">
      <SceneTitle title="推荐阅读">
        <Button
          variant="outline"
          size="sm"
          iconStart={<Icon name={ready() ? "refresh-cw" : "eye"} />}
          onPress={() => ready.update((on) => !on)}
        >
          {ready() ? "重新加载" : "显示内容"}
        </Button>
      </SceneTitle>
      <View class="flex-row gap-4">
        {articles.map(([title, author, tone]) => (
          <View class="flex-1 gap-3">
            {ready() ? (
              <>
                <Image src={landscape} accessibilityLabel={`${title}的配图`} class="aspect-video w-full rounded-lg object-cover" />
                <Text class="h-5 text-sm font-medium text-card-foreground">{title}</Text>
                <View class="flex-row items-center gap-2">
                  <Avatar size="sm" name={author} src={portrait(tone)} />
                  <Text class="text-xs text-muted-foreground">{author}</Text>
                </View>
              </>
            ) : (
              <>
                <Skeleton class="aspect-video w-full rounded-lg" />
                <Skeleton class="h-5 w-3/4" />
                <View class="flex-row items-center gap-2">
                  <Skeleton class="size-6 rounded-full" />
                  <Skeleton class="h-4 w-12" />
                </View>
              </>
            )}
          </View>
        ))}
      </View>
    </Scene>
  );
}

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
  Showcase: FeedScene,
  Content: Skeletons,
};
