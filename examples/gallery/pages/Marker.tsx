import { signal, Text, View } from "nsh";
import { Icon, Marker, Spinner } from "nsh-ui";
import { type GalleryPage, Section } from "./section";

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
  Content: Markers,
};
