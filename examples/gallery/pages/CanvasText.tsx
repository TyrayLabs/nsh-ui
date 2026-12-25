import { signal, Text, token, View } from "nsh";
import { Button, CanvasText, Icon } from "tyray-nsh-ui";
import { type GalleryPage, Section } from "./section";

/** 设计大会的主视觉。 */
function PosterScene() {
  return (
    <View class="w-full max-w-3xl items-center gap-8 py-4">
      <View class="flex-row items-center gap-2">
        <Text class="text-sm font-medium text-foreground">夜航设计大会</Text>
        <Text class="text-sm text-muted-foreground">11 月 21 日，杭州</Text>
      </View>
      <View class="items-center gap-1 sm:gap-3">
        <Text class="text-center text-4xl font-bold tracking-tight text-foreground sm:text-6xl sm:leading-tight">把灵感</Text>
        <CanvasText
          testID="poster"
          class="text-center text-6xl leading-tight font-black tracking-tight sm:text-8xl sm:leading-tight"
          text="变成作品"
          gap={9}
          lineWidth={4}
        />
      </View>
      <Text class="max-w-md text-center text-base text-balance text-muted-foreground">
        二十四位设计师，讲一件他们差点放弃、最后做成了的事。
      </Text>
      <View class="flex-row gap-3">
        <Button size="lg" class="px-4" iconEnd={<Icon name="arrow-right" />}>
          订早鸟票
        </Button>
        <Button size="lg" variant="outline" class="px-4">
          看日程
        </Button>
      </View>
    </View>
  );
}

function CanvasTexts() {
  const running = signal(true);
  const big = "text-5xl leading-tight font-black tracking-tight";
  return (
    <View class="gap-8">
      <Section title="默认的颜色">
        <CanvasText testID="basic" class={big} text="Lightning 闪电" />
      </Section>
      <Section title="自己配色">
        <View class="gap-4">
          <CanvasText class={big} text="薄荷汽水" colors={[token("chart-2"), token("background"), token("foreground")]} />
          <CanvasText class={big} text="黑白电影" colors={[token("foreground"), token("background")]} gap={5} lineWidth={1} />
          <CanvasText class={big} text="霓虹灯牌" colors={[token("chart-4"), token("chart-1"), token("chart-5")]} gap={12} lineWidth={7} />
        </View>
      </Section>
      <Section title="线的疏密和弯曲">
        <View class="gap-4">
          <CanvasText class={big} text="细密的直线" gap={4} lineWidth={1.5} curve={0} />
          <CanvasText class={big} text="翻涌的大浪" gap={10} lineWidth={5} curve={44} duration={14} />
        </View>
      </Section>
      <Section title="可以换行">
        <CanvasText testID="wrap" class="max-w-sm text-4xl leading-snug font-black" text="长一点的标题会自己换到下一行" />
      </Section>
      <Section title="暂停">
        <View class="items-start gap-4">
          <CanvasText class={big} text="停在这里" active={running()} />
          <Button variant="outline" size="sm" testID="toggle" onPress={() => running.set(!running())}>
            {running() ? "停下" : "继续流动"}
          </Button>
        </View>
      </Section>
    </View>
  );
}

export const canvasTextPage: GalleryPage = {
  id: "canvas-text",
  title: "流动曲线 CanvasText",
  description: "彩色的曲线在字里流动，用在最大的那个标题上。",
  Showcase: PosterScene,
  Content: CanvasTexts,
};
