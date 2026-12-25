import { signal, Text, View } from "nsh";
import { Button, Icon, type IconName, Progress, ProgressLabel, ProgressValue } from "tyray-nsh-ui";
import { type GalleryPage, Row, Scene, SceneTitle, Section } from "./section";

const uploads: [IconName, string, string, number][] = [
  ["video", "产品介绍.mp4", "84 MB", 72],
  ["image", "首页配图.png", "6 MB", 100],
  ["file-text", "更新说明.docx", "1 MB", 18],
];

/** 正在上传的文件。 */
function UploadScene() {
  return (
    <Scene class="max-w-md gap-5 p-6">
      <SceneTitle title="正在上传" detail="1 个完成，还剩 2 个">
        <Button variant="outline" size="sm">
          全部暂停
        </Button>
      </SceneTitle>
      {uploads.map(([icon, name, size, done]) => (
        <View class="flex-row items-center gap-3">
          <View class="size-9 items-center justify-center rounded-lg bg-muted">
            <Icon name={icon} class="size-4 tint-foreground" />
          </View>
          <View class="min-w-0 flex-1 gap-2">
            <View class="flex-row items-baseline gap-2">
              <Text class="min-w-0 flex-1 truncate text-sm font-medium text-card-foreground">{name}</Text>
              <Text class="text-xs text-muted-foreground tabular-nums">{done === 100 ? `${size}，已完成` : `${size}，${done}%`}</Text>
            </View>
            <Progress value={done} accessibilityLabel={`${name}的上传进度`} />
          </View>
        </View>
      ))}
    </Scene>
  );
}

function Progresses() {
  const value = signal(40);
  return (
    <View class="gap-8">
      <Section title="带文字">
        <Progress value={value()} testID="progress">
          <ProgressLabel>正在上传照片</ProgressLabel>
          <ProgressValue>{`${value()}%`}</ProgressValue>
        </Progress>
        <Row>
          <Button variant="outline" size="sm" testID="less" onPress={() => value.update((v) => Math.max(0, v - 20))}>
            减少
          </Button>
          <Button variant="outline" size="sm" testID="more" onPress={() => value.update((v) => Math.min(100, v + 20))}>
            增加
          </Button>
        </Row>
      </Section>
      <Section title="只有进度条">
        {[0, 33, 66, 100].map((v) => (
          <Progress value={v} accessibilityLabel={`完成 ${v}%`} />
        ))}
      </Section>
      <Section title="不知道还要多久">
        <Progress indeterminate testID="indeterminate">
          <ProgressLabel>正在连接服务器</ProgressLabel>
        </Progress>
      </Section>
    </View>
  );
}

export const progressPage: GalleryPage = {
  id: "progress",
  title: "进度条 Progress",
  description: "显示任务完成了多少。",
  Showcase: UploadScene,
  Content: Progresses,
};
