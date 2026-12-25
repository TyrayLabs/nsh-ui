import { signal, Text, View } from "nsh";
import { Button, Slider, SquigglyText } from "tyray-nsh-ui";
import { type GalleryPage, Scene, Section } from "./section";

const menu = [
  { name: "桂花乌龙拿铁", detail: "今年的新桂花，不加糖也香", price: "28" },
  { name: "海盐柠檬气泡", detail: "冰的，适合走了很远的路", price: "22" },
  { name: "焦糖布丁", detail: "每天只做二十份", price: "18" },
];

/** 小店门口的手写菜单。 */
function MenuScene() {
  return (
    <Scene class="max-w-md gap-7 p-6 sm:p-9">
      <View class="items-center gap-2">
        <SquigglyText testID="menu-title" class="text-center text-4xl font-black tracking-tight sm:text-5xl" text="今天喝点什么" strength={3} />
        <Text class="text-sm text-muted-foreground">转角咖啡，八点开到日落</Text>
      </View>
      <View class="gap-5">
        {menu.map(({ name, detail, price }) => (
          <View class="flex-row items-center gap-4">
            <View class="min-w-0 flex-1 gap-0.5">
              <SquigglyText class="text-xl font-bold" text={name} strength={1.4} scale={10} />
              <Text class="text-sm text-muted-foreground">{detail}</Text>
            </View>
            <SquigglyText class="text-2xl font-black" text={price} strength={1.6} scale={10} />
          </View>
        ))}
      </View>
    </Scene>
  );
}

function SquigglyTexts() {
  const strength = signal(3);
  const running = signal(true);
  const big = "text-4xl font-black tracking-tight";
  return (
    <View class="gap-8">
      <Section title="基本用法">
        <SquigglyText testID="basic" class={big} text="How many drinks? 再来一杯" />
      </Section>
      <Section title="幅度">
        <View class="gap-4">
          <SquigglyText class={big} text="站都站不稳" strength={strength()} />
          <Slider class="max-w-xs" accessibilityLabel="抖动幅度" min={0} max={8} step={0.5} value={strength()} onChange={({ value }) => strength.set(value as number)} />
        </View>
      </Section>
      <Section title="起伏的大小">
        <View class="gap-3">
          <SquigglyText class={big} text="细碎的毛边" scale={5} strength={2} />
          <SquigglyText class={big} text="软软的波浪" scale={32} strength={6} />
        </View>
      </Section>
      <Section title="快慢">
        <View class="gap-3">
          <SquigglyText class={big} text="慢悠悠" speed={3} />
          <SquigglyText class={big} text="有点紧张" speed={16} />
        </View>
      </Section>
      <Section title="停下">
        <View class="items-start gap-4">
          <SquigglyText class={big} text="站好别动" active={running()} />
          <Button variant="outline" size="sm" testID="toggle" onPress={() => running.set(!running())}>
            {running() ? "别抖了" : "接着抖"}
          </Button>
        </View>
      </Section>
    </View>
  );
}

export const squigglyTextPage: GalleryPage = {
  id: "squiggly-text",
  title: "手绘抖动 SquigglyText",
  description: "字的边缘像手绘动画一样抖，轻松一点的场合用。",
  Showcase: MenuScene,
  Content: SquigglyTexts,
};
