import { cleanup, effect, signal, Text, View } from "nsh";
import { Button, Icon, TextReveal } from "tyray-nsh-ui";
import { type GalleryPage, Scene, Section } from "./section";

const answers = [
  "先把标题删掉，再读一遍正文。如果读者仍然知道你在说什么，说明标题没有帮上忙；如果读不懂，说明正文缺了一句开场。\n\n第二段里有三个“非常”，留一个就够了。",
  "这篇的问题不在长，在于重点出现得太晚。把第四段的结论挪到最前面，后面的例子只留最有说服力的那一个。\n\n改完大约能少三分之一，读起来反而更完整。",
];

/** 写作助手的回答，一边收到一边淡入。 */
function AnswerScene() {
  const round = signal(0);
  const got = signal("");
  const busy = () => got().length < answers[round()].length;
  effect(() => {
    const whole = answers[round()];
    got.set("");
    // 像真的回答一样，一小段一小段地到。
    const timer = setInterval(() => {
      got.update((text) => whole.slice(0, text.length + 6));
      if (!busy()) clearInterval(timer);
    }, 180);
    cleanup(() => clearInterval(timer));
  });
  return (
    <Scene class="max-w-xl">
      <View class="flex-row items-center gap-3 border-b border-border px-5 py-3">
        <Icon name="file-text" class="size-4 tint-muted-foreground" />
        <Text class="min-w-0 flex-1 truncate text-sm font-medium text-card-foreground">发布会开场稿，第三版</Text>
        <Text class="text-xs text-muted-foreground">{busy() ? "正在写建议" : "写完了"}</Text>
      </View>
      <View class="min-h-60 gap-4 p-5">
        <View class="max-w-xs self-end rounded-xl bg-primary px-3.5 py-2">
          <Text class="text-sm text-primary-foreground">帮我看看，读起来是不是有点啰嗦？</Text>
        </View>
        <TextReveal testID="answer" class="text-base leading-7" text={got()} />
      </View>
      <View class="flex-row items-center gap-1 border-t border-border px-3 py-2">
        <Button variant="ghost" size="sm" testID="again" iconStart={<Icon name="refresh-cw" />} disabled={busy()} onPress={() => round.set((round() + 1) % answers.length)}>
          换个说法
        </Button>
      </View>
    </Scene>
  );
}

function TextReveals() {
  const active = signal(true);
  return (
    <View class="gap-8">
      <Section title="基本用法">
        <TextReveal testID="basic" class="max-w-lg text-lg leading-8" text="好的界面不会一次把所有东西都摆出来，它知道你下一眼会看哪里。" />
      </Section>
      <Section title="标题">
        <TextReveal level={3} stagger={90} duration={700} class="text-3xl font-semibold tracking-tight" text="慢一点，反而更清楚。" />
      </Section>
      <Section title="英文按词">
        <TextReveal testID="english" class="max-w-lg text-lg leading-8" text="Good tools disappear. You notice the work, not the thing you did it with." />
      </Section>
      <Section title="居中">
        <TextReveal class="max-w-md text-center text-xl leading-8 font-medium" text="写给第一次来的人看，也写给十年后的自己看。" />
      </Section>
      <Section title="再放一遍">
        <View class="items-start gap-4">
          <TextReveal testID="replay" class="text-base" text="变成 false 会藏起来，变成 true 再放一遍。" active={active()} />
          <Button variant="outline" size="sm" testID="toggle" onPress={() => active.set(!active())}>
            {active() ? "藏起来" : "放一遍"}
          </Button>
        </View>
      </Section>
    </View>
  );
}

export const textRevealPage: GalleryPage = {
  id: "text-reveal",
  title: "逐词淡入 TextReveal",
  description: "一个词接一个词浮上来，回答变长时接着往下。",
  Showcase: AnswerScene,
  Content: TextReveals,
};
