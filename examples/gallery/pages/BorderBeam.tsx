import { signal, Text, token, View } from "nsh";
import { BorderBeam, Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Icon, InputGroup, InputGroupAddon, InputGroupButton, InputGroupTextarea } from "tyray-nsh-ui";
import { type GalleryPage, Section } from "./section";

/** AI 对话的输入框，边框上有一道光。 */
function ComposerScene() {
  const draft = signal("");
  const ideas = ["写一封道歉邮件", "总结这份周报", "给新品起名字"];
  return (
    <View class="w-full max-w-xl items-center gap-6">
      <View class="items-center gap-2">
        <Text class="text-2xl font-semibold text-foreground">今天想做点什么？</Text>
        <Text class="text-sm text-muted-foreground">可以直接提问，也可以从下面选一个开始。</Text>
      </View>
      <BorderBeam
        class="w-full"
        rounded="lg"
        size={180}
        colors={[token("chart-4"), token("chart-1"), token("chart-2")]}
      >
        <InputGroup class="bg-card">
          <InputGroupTextarea
            accessibilityLabel="提问"
            placeholder="问点什么……"
            value={draft()}
            onChange={({ value }) => draft.set(value)}
          />
          <InputGroupAddon align="block-end" class="justify-between">
            <InputGroupButton size="icon-xs" accessibilityLabel="添加文件">
              <Icon name="paperclip" />
            </InputGroupButton>
            <InputGroupButton variant="default" size="icon-xs" accessibilityLabel="发送提问" disabled={!draft().trim()}>
              <Icon name="arrow-up" />
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      </BorderBeam>
      <View class="flex-row flex-wrap justify-center gap-2">
        {ideas.map((idea) => (
          <Button variant="outline" size="sm" onPress={() => draft.set(idea)}>
            {idea}
          </Button>
        ))}
      </View>
    </View>
  );
}

function Panel(props: { title: string; detail: string }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{props.title}</CardTitle>
        <CardDescription>{props.detail}</CardDescription>
      </CardHeader>
      <CardContent>
        <View class="h-2 w-2/3 rounded-full bg-muted" />
      </CardContent>
    </Card>
  );
}

function BorderBeams() {
  const over = signal(false);
  return (
    <View class="gap-8">
      <Section title="基本用法">
        <BorderBeam testID="basic" class="max-w-sm">
          <Panel title="工作台概览" detail="任务进度、部署状态和最近的自动化记录。" />
        </BorderBeam>
      </Section>
      <Section title="颜色">
        <View class="flex-row flex-wrap gap-4">
          <BorderBeam class="w-64" colors={[token("chart-2"), token("chart-3")]}>
            <Panel title="海洋" detail="适合数据看板。" />
          </BorderBeam>
          <BorderBeam class="w-64" colors={[token("chart-4"), token("chart-5"), token("chart-1")]}>
            <Panel title="日落" detail="适合升级提示。" />
          </BorderBeam>
        </View>
      </Section>
      <Section title="多条">
        <BorderBeam count={3} size={64} class="max-w-sm">
          <Panel title="三条流光" detail="均匀分布在边框上。" />
        </BorderBeam>
      </Section>
      <Section title="速度、长度和粗细">
        <View class="flex-row flex-wrap gap-4">
          <BorderBeam duration={3} size={56} class="w-64">
            <Panel title="快而短" detail="三秒一圈。" />
          </BorderBeam>
          <BorderBeam duration={12} size={200} lineWidth={3} class="w-64">
            <Panel title="慢而长" detail="十二秒一圈，线宽 3。" />
          </BorderBeam>
        </View>
      </Section>
      <Section title="悬停时才亮">
        <View
          testID="hover-card"
          class="max-w-sm"
          onMouseEnter={() => over.set(true)}
          onMouseLeave={() => over.set(false)}
        >
          <BorderBeam active={over()}>
            <Panel title="把指针移上来" detail={over() ? "亮了。" : "现在没有流光。"} />
          </BorderBeam>
        </View>
      </Section>
    </View>
  );
}

export const borderBeamPage: GalleryPage = {
  id: "border-beam",
  title: "边框流光 BorderBeam",
  description: "一道光沿着边框转，让人先看到这一块。",
  Showcase: ComposerScene,
  Content: BorderBeams,
};
