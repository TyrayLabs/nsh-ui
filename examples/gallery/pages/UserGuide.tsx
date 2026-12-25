import type { ViewRef } from "nsh";
import { signal, Text, View } from "nsh";
import { Badge, Button, Icon, Input, Switch, UserGuide, type UserGuideStep } from "tyray-nsh-ui";
import { type GalleryPage, Row, Scene, Section } from "./section";

/** 第一次打开笔记应用。 */
function NotesScene() {
  const open = signal(false);
  let find: ViewRef | undefined;
  let create: ViewRef | undefined;
  let share: ViewRef | undefined;
  const notes = ["十二月复盘", "读书笔记：设计心理学", "周末采购清单"];
  return (
    <Scene class="max-w-xl">
      <View class="flex-row items-center gap-2 border-b border-border p-3">
        <View ref={find} class="min-w-0 flex-1">
          <Input accessibilityLabel="查找笔记" placeholder="查找笔记" />
        </View>
        <View ref={share}>
          <Button variant="outline" size="icon" accessibilityLabel="共享笔记本">
            <Icon name="share" />
          </Button>
        </View>
        <View ref={create}>
          <Button iconStart={<Icon name="plus" />}>写笔记</Button>
        </View>
      </View>
      <View class="p-2">
        {notes.map((note, i) => (
          <View class="flex-row items-center gap-3 rounded-lg px-3 py-2.5">
            <Icon name="file-text" class="size-4 tint-muted-foreground" />
            <Text class="flex-1 text-sm text-card-foreground">{note}</Text>
            <Text class="text-xs text-muted-foreground">{["刚刚", "昨天", "12 月 20 日"][i]}</Text>
          </View>
        ))}
      </View>
      <View class="flex-row items-center justify-between border-t border-border bg-muted/50 px-4 py-3">
        <Text class="text-sm text-muted-foreground">第一次来？花半分钟认识一下。</Text>
        <Button size="sm" variant="outline" testID="tour" onPress={() => open.set(true)}>
          带我看看
        </Button>
      </View>
      <UserGuide
        testID="tour-card"
        open={open()}
        onClose={() => open.set(false)}
        steps={[
          { title: "欢迎来到笔记本", description: "三步带你认识常用的功能，随时可以跳过。" },
          { target: () => create, title: "从这里开始写", description: "新笔记会自动保存，不用管它。" },
          { target: () => find, title: "什么都能搜到", description: "标题、正文和图片里的文字都算。" },
          { target: () => share, title: "和别人一起写", description: "把笔记本共享给同事，改动会实时出现。" },
        ]}
      />
    </Scene>
  );
}

/** 三个被介绍的控件和一个开始按钮。 */
function Demo(props: {
  id: string;
  variant?: "default" | "primary";
  mask?: boolean;
  spotlightPadding?: number;
  labels?: Partial<Record<"next" | "finish", string>>;
}) {
  const open = signal(false);
  const result = signal("");
  let toggle: ViewRef | undefined;
  let badge: ViewRef | undefined;
  let save: ViewRef | undefined;
  const steps: UserGuideStep[] = [
    { target: () => toggle, title: "打开提醒", description: "开着才会收到通知。" },
    { target: () => badge, title: "当前版本", description: "点开能看更新内容。", placement: "top" },
    { target: () => save, title: "别忘了保存", description: "离开前按一下这里。", placement: "right" },
  ];
  return (
    <Row>
      <Button testID={`${props.id}-start`} variant="outline" onPress={() => open.set(true)}>
        开始引导
      </Button>
      <View ref={toggle} testID={`${props.id}-toggle`}>
        <Switch defaultChecked accessibilityLabel="提醒" />
      </View>
      <View ref={badge}>
        <Badge variant="secondary">2.4.0</Badge>
      </View>
      <View ref={save}>
        <Button size="sm">保存设置</Button>
      </View>
      <Text class="text-sm text-muted-foreground">{result()}</Text>
      <UserGuide
        testID={`${props.id}-card`}
        open={open()}
        onClose={({ reason }) => {
          open.set(false);
          result.set(reason === "finish" ? "看完了" : "跳过了");
        }}
        steps={steps}
        variant={props.variant}
        mask={props.mask}
        spotlightPadding={props.spotlightPadding}
        labels={props.labels}
      />
    </Row>
  );
}

function Cover() {
  const open = signal(false);
  const cover = (name: "palette" | "sparkles") => (
    <View class="h-40 items-center justify-center bg-muted">
      <Icon name={name} class="size-12 tint-muted-foreground" />
    </View>
  );
  return (
    <Row>
      <Button testID="cover-start" variant="outline" onPress={() => open.set(true)}>
        看看新功能
      </Button>
      <UserGuide
        testID="cover-card"
        open={open()}
        onClose={() => open.set(false)}
        steps={[
          { cover: cover("palette"), title: "换上你的颜色", description: "选一个主色，整套界面都会跟着变。" },
          { cover: cover("sparkles"), title: "自动整理", description: "把零散的内容归到合适的地方。" },
        ]}
      />
    </Row>
  );
}

function UserGuides() {
  return (
    <View class="gap-8">
      <Section title="基本用法">
        <Demo id="basic" />
      </Section>
      <Section title="主色">
        <Demo id="primary" variant="primary" />
      </Section>
      <Section title="在窗口中间，带图片">
        <Cover />
      </Section>
      <Section title="没有遮罩">
        <Demo id="clear" mask={false} />
      </Section>
      <Section title="高亮区大小和按钮文字">
        <Demo id="wide" spotlightPadding={12} labels={{ next: "继续", finish: "知道了" }} />
      </Section>
    </View>
  );
}

export const userGuidePage: GalleryPage = {
  id: "user-guide",
  title: "用户引导 UserGuide",
  description: "一步一步介绍页面上的功能。",
  Showcase: NotesScene,
  Content: UserGuides,
};
