import { signal, Text, View } from "nsh";
import { Button, Icon, toast, Toaster, type ToasterPlacement } from "tyray-nsh-ui";
import { type GalleryPage, Row, Scene, SceneTitle, Section } from "./section";

const letters: [string, string][] = [
  ["周五的发布安排", "周远"],
  ["新版图标定稿", "林晓"],
  ["上海的会议室订好了", "陈默"],
];

/** 收件箱，归档后在提示里可以撤销。 */
function InboxScene() {
  const kept = signal(letters.map(([subject]) => subject));
  const archive = (subject: string) => {
    kept.update((all) => all.filter((item) => item !== subject));
    toast({
      type: "success",
      title: "已归档",
      description: subject,
      action: { label: "放回来", onPress: () => kept.update((all) => [...all, subject]) },
    });
  };
  return (
    <Scene class="max-w-md">
      <View class="px-5 py-4">
        <SceneTitle title="收件箱" detail={kept().length ? `${kept().length} 封没有处理` : "全部处理完了"} />
      </View>
      <Each of={letters.filter(([subject]) => kept().includes(subject))} key={([subject]) => subject}>
        {(letter) => (
          <View class="flex-row items-center gap-3 border-t border-border py-3 pr-3 pl-5">
            <View class="min-w-0 flex-1">
              <Text class="text-sm font-medium text-card-foreground">{letter()[0]}</Text>
              <Text class="text-xs text-muted-foreground">{letter()[1]}</Text>
            </View>
            <Button variant="ghost" size="sm" iconStart={<Icon name="archive" />} onPress={() => archive(letter()[0])}>
              归档
            </Button>
          </View>
        )}
      </Each>
    </Scene>
  );
}

const placements: [ToasterPlacement, string][] = [
  ["topLeft", "左上"],
  ["topCenter", "上"],
  ["topRight", "右上"],
  ["bottomLeft", "左下"],
  ["bottomCenter", "下"],
  ["bottomRight", "右下"],
];

function Toasts() {
  const restored = signal(false);
  const placement = signal<ToasterPlacement>("bottomRight");
  return (
    <View class="gap-8">
      <Section title="种类">
        <Row>
          <Button variant="outline" testID="show-default" onPress={() => toast({ title: "日程已创建" })}>
            默认
          </Button>
          <Button variant="outline" testID="show-success" onPress={() => toast({ type: "success", title: "资料已保存" })}>
            成功
          </Button>
          <Button variant="outline" onPress={() => toast({ type: "info", title: "请提前 10 分钟到场" })}>
            信息
          </Button>
          <Button variant="outline" onPress={() => toast({ type: "warning", title: "开始时间不能早于 8 点" })}>
            警告
          </Button>
          <Button variant="outline" testID="show-error" onPress={() => toast({ type: "error", title: "上传失败", description: "网络断开了，请稍后再试。" })}>
            错误
          </Button>
          <Button variant="outline" onPress={() => toast({ type: "loading", title: "正在同步", description: "不会自动消失。" })}>
            加载中
          </Button>
        </Row>
      </Section>
      <Section title="说明和操作">
        <Row>
          <Button
            variant="outline"
            testID="show-action"
            onPress={() => {
              restored.set(false);
              toast({
                title: "已删除 3 封邮件",
                description: "30 天内可以在回收站找回。",
                action: { label: "撤销", onPress: () => restored.set(true) },
              });
            }}
          >
            删除邮件
          </Button>
          <Text class="text-sm text-muted-foreground">{restored() ? "邮件已恢复" : "删除后可以在提示里撤销"}</Text>
        </Row>
      </Section>
      <Section title="跟随任务">
        <Row>
          <Button
            variant="outline"
            testID="show-promise"
            onPress={() =>
              toast.promise(new Promise<string>((done) => setTimeout(() => done("三月报表"), 1500)), {
                loading: "正在生成报表…",
                success: (name) => `${name}已生成`,
                error: "生成失败，请重试",
              })
            }
          >
            生成报表
          </Button>
          <Button variant="ghost" testID="close-all" onPress={() => toast.close()}>
            关闭全部
          </Button>
        </Row>
      </Section>
      <Section title="位置">
        <Row>
          {placements.map(([value, label]) => (
            <Button
              variant={placement() === value ? "secondary" : "outline"}
              testID={`place-${value}`}
              onPress={() => {
                placement.set(value);
                toast({ title: "日程已创建", description: "周五上午 9 点。" });
              }}
            >
              {label}
            </Button>
          ))}
        </Row>
      </Section>
      <Toaster placement={placement()} />
    </View>
  );
}

export const toastPage: GalleryPage = {
  id: "toast",
  title: "轻提示 Toast",
  description: "操作后短暂出现的消息，几秒后自动消失。",
  Showcase: InboxScene,
  Content: Toasts,
};
