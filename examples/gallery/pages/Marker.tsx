import { signal, Text, View } from "nsh";
import { Bubble, BubbleContent, Icon, Marker, Spinner } from "tyray-nsh-ui";
import { type GalleryPage, Scene, Section } from "./section";

/** 对话里穿插的日期和系统消息。 */
function HistoryScene() {
  return (
    <Scene class="max-w-md gap-4 p-6">
      <Marker variant="separator">昨天</Marker>
      <Bubble variant="muted">
        <BubbleContent>合同我看完了，第 4 条要改一下付款时间。</BubbleContent>
      </Bubble>
      <Marker icon={<Icon name="users" />}>林晓邀请陈默加入了对话</Marker>
      <Marker variant="separator">上午 9:12</Marker>
      <Bubble align="end">
        <BubbleContent>已经改成收货后 30 天，新版放在附件里。</BubbleContent>
      </Bubble>
      <Marker icon={<Icon name="file-pen" />}>合同更新到了第 3 版</Marker>
      <Marker active icon={<Spinner />}>
        陈默正在查看合同…
      </Marker>
    </Scene>
  );
}

function Markers() {
  const undone = signal(false);
  return (
    <View class="gap-8">
      <Section title="外观">
        <Marker testID="marker-default" icon={<Icon name="git-branch" />}>
          切换到了新分支
        </Marker>
        <Marker variant="separator" testID="marker-separator">
          今天
        </Marker>
        <Marker variant="border" testID="marker-border" icon={<Icon name="search" />}>
          看了 4 个文件
        </Marker>
      </Section>
      <Section title="正在进行">
        <Marker active testID="marker-active" icon={<Spinner />}>
          正在思考…
        </Marker>
      </Section>
      <Section title="能点击">
        <Marker testID="marker-press" icon={<Icon name="rotate-ccw" />} onPress={() => undone.set(true)}>
          撤销刚才的修改
        </Marker>
        <Text class="text-sm text-muted-foreground">{undone() ? "已撤销" : "还没有撤销"}</Text>
      </Section>
    </View>
  );
}

export const markerPage: GalleryPage = {
  id: "marker",
  title: "标记 Marker",
  description: "对话里的状态、系统消息和日期分隔。",
  Showcase: HistoryScene,
  Content: Markers,
};
