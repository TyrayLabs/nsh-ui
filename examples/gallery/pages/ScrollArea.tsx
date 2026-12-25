import { Text, View } from "nsh";
import { Avatar, ScrollArea, Separator } from "tyray-nsh-ui";
import { portrait } from "./sample";
import { type GalleryPage, Row, Scene, SceneTitle, Section } from "./section";

const doings = ["修改了首页文案", "上传了 3 张图片", "回复了你的评论", "完成了“更新版本号”", "新建了任务“整理素材”", "加入了项目"];
const actors: [string, string][] = [
  ["林晓", "#7d8fa8"],
  ["周远", "#a58b74"],
  ["陈默", "#7f9a86"],
];

/** 项目动态，内容多时在卡片里滚动。 */
function ActivityScene() {
  return (
    <Scene class="max-w-md">
      <View class="border-b border-border px-5 py-4">
        <SceneTitle title="项目动态" detail="最近 7 天" />
      </View>
      <ScrollArea class="h-72">
        <View class="gap-4 p-5">
          {Array.from({ length: 18 }, (_, i) => (
            <View class="flex-row items-center gap-3">
              <Avatar size="sm" name={actors[i % 3][0]} src={portrait(actors[i % 3][1])} />
              <Text class="min-w-0 flex-1 truncate text-sm text-card-foreground">{`${actors[i % 3][0]}${doings[i % 6]}`}</Text>
              <Text class="text-xs text-muted-foreground">{i < 6 ? `${i + 1} 小时前` : `${Math.floor(i / 3) - 1} 天前`}</Text>
            </View>
          ))}
        </View>
      </ScrollArea>
    </Scene>
  );
}

const versions = Array.from({ length: 40 }, (_, i) => `v1.${40 - i}.0`);
const albums = ["城市夜景", "山间清晨", "海边黄昏", "雨后街道", "雪地小屋", "沙漠星空"];
const seats = Array.from({ length: 20 }, (_, row) => Array.from({ length: 16 }, (_, seat) => `${row + 1} 排 ${seat + 1} 座`));

function ScrollAreas() {
  return (
    <View class="gap-8">
      <Section title="纵向">
        <Row>
          <ScrollArea testID="vertical" class="h-72 w-48 rounded-md border border-border">
            <View class="p-4">
              <Text class="mb-4 text-sm font-medium text-foreground">历史版本</Text>
              {versions.map((version) => (
                <>
                  <Text class="text-sm text-foreground">{version}</Text>
                  <Separator class="my-2" />
                </>
              ))}
            </View>
          </ScrollArea>
          <ScrollArea testID="short" class="h-72 w-64 rounded-md border border-border">
            <Text class="p-4 text-sm text-foreground">内容放得下时，不出现滚动条。</Text>
          </ScrollArea>
        </Row>
      </Section>
      <Section title="横向">
        <ScrollArea testID="horizontal" orientation="horizontal" class="w-full max-w-md rounded-md border border-border">
          <View class="flex-row gap-4 p-4">
            {albums.map((name) => (
              <View class="gap-2">
                <View class="h-40 w-32 rounded-md bg-muted" />
                <Text class="text-xs text-muted-foreground">{name}</Text>
              </View>
            ))}
          </View>
        </ScrollArea>
      </Section>
      <Section title="两个方向">
        <ScrollArea testID="both" orientation="both" class="h-56 w-full max-w-md rounded-md border border-border">
          <View class="gap-2 p-4">
            {seats.map((row) => (
              <View class="flex-row gap-4">
                {row.map((seat) => (
                  <Text class="w-20 text-sm text-foreground">{seat}</Text>
                ))}
              </View>
            ))}
          </View>
        </ScrollArea>
      </Section>
    </View>
  );
}

export const scrollAreaPage: GalleryPage = {
  id: "scroll-area",
  title: "滚动区域 ScrollArea",
  description: "内容超出时滚动，用应用自己的细滚动条。",
  Showcase: ActivityScene,
  Content: ScrollAreas,
};
