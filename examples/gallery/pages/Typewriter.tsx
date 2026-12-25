import { signal, Text, View } from "nsh";
import { Button, Icon, Kbd, Typewriter } from "tyray-nsh-ui";
import { type GalleryPage, Scene, Section } from "./section";

const questions = ["上季度哪个城市卖得最好？", "把退货超过三次的客户列出来", "写一封延期发货的道歉邮件"];

/** 数据助手的搜索框，没输入时轮流打出可以问的问题。 */
function AskScene() {
  return (
    <View class="w-full max-w-xl gap-5">
      <View class="gap-1.5">
        <Text class="text-center text-2xl font-semibold tracking-tight text-foreground">问问你的数据</Text>
        <Text class="text-center text-sm text-muted-foreground">不用写公式，像问同事一样问就行。</Text>
      </View>
      <Scene>
        <View class="flex-row items-center gap-3 px-4 py-4">
          <Icon name="sparkles" class="size-5 tint-muted-foreground" />
          <Typewriter testID="ask" class="min-w-0 flex-1 text-base text-muted-foreground sm:text-lg" text={questions} />
          <Kbd>/</Kbd>
        </View>
        <View class="flex-row flex-wrap items-center gap-x-4 gap-y-2 border-t border-border bg-muted/40 px-4 py-2.5">
          {["销售订单", "客户", "库存"].map((source) => (
            <View class="flex-row items-center gap-1.5">
              <Icon name="table" class="size-3.5 tint-muted-foreground" />
              <Text class="text-xs text-muted-foreground">{source}</Text>
            </View>
          ))}
          <Text class="ml-auto text-xs text-muted-foreground">已连接 3 张表</Text>
        </View>
      </Scene>
    </View>
  );
}

function Typewriters() {
  const active = signal(false);
  return (
    <View class="gap-8">
      <Section title="只打一句">
        <Typewriter testID="single" level={3} class="text-2xl font-semibold tracking-tight" text="你好，今天想写点什么？" />
      </Section>
      <Section title="几句轮流">
        <View class="flex-row items-center gap-2">
          <Text class="text-2xl font-semibold text-foreground">我是</Text>
          <Typewriter testID="several" class="text-2xl font-semibold text-primary" text={["设计师", "开发者", "写故事的人"]} />
        </View>
      </Section>
      <Section title="长的会换行">
        <Typewriter
          testID="long"
          class="max-w-md text-base leading-7"
          speed={45}
          text="第一次打开编辑器的时候，我只想改一行字。三个小时后，整篇文章都不一样了，那一行字也没有留下来。"
        />
      </Section>
      <Section title="光标">
        <View class="gap-3">
          <Typewriter class="font-mono text-sm" cursorClass="bg-chart-2" text={["nsh check", "nsh test", "nsh run --target web"]} speed={60} />
          <Typewriter class="text-sm text-muted-foreground" cursor={false} text={["没有光标", "也可以"]} />
        </View>
      </Section>
      <Section title="什么时候开始">
        <View class="flex-row items-center gap-4">
          <Button variant="outline" size="sm" testID="start" onPress={() => active.set(!active())}>
            {active() ? "清空" : "开始打"}
          </Button>
          <Typewriter testID="held" class="text-base" text="按了按钮才开始。" active={active()} />
        </View>
      </Section>
    </View>
  );
}

export const typewriterPage: GalleryPage = {
  id: "typewriter",
  title: "打字机 Typewriter",
  description: "一个字一个字打出来，打完可以删掉换下一句。",
  Showcase: AskScene,
  Content: Typewriters,
};
