import { signal, View } from "nsh";
import { Button, Progress, ProgressLabel, ProgressValue } from "nsh-ui";
import { type GalleryPage, Row, Section } from "./section";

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
  Content: Progresses,
};
