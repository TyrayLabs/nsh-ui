import { signal, Text, token, View } from "nsh";
import { Button, Icon, TextHighlight } from "tyray-nsh-ui";
import { type GalleryPage, Scene, Section } from "./section";

/** 读书应用里的一页，按一下划出重点。 */
function ReadingScene() {
  const marked = signal(true);
  return (
    <Scene class="max-w-xl">
      <View class="flex-row items-center gap-3 border-b border-border px-5 py-3">
        <View class="min-w-0 flex-1">
          <Text class="text-sm font-medium text-card-foreground">散步的方法</Text>
          <Text class="text-xs text-muted-foreground">第二章，第 31 页</Text>
        </View>
        <Button testID="mark" variant="outline" size="sm" iconStart={<Icon name="pencil" />} onPress={() => marked.set(!marked())}>
          {marked() ? "擦掉" : "划重点"}
        </Button>
      </View>
      <View class="gap-5 px-6 py-7 sm:px-9">
        <TextHighlight
          testID="page-one"
          class="text-lg leading-9"
          marks={["不要带目的地", "走到第三个路口再决定"]}
          text="出门的时候不要带目的地。带了目的地，你走的就是一条路；没带，你走的才是一座城。我的办法是走到第三个路口再决定往哪边拐。"
          duration={1800}
          active={marked()}
        />
        <TextHighlight
          class="text-lg leading-9"
          marks="回来时要能说出三样没见过的东西"
          text="回来时要能说出三样没见过的东西，哪怕只是一扇刚漆过的门。"
          delay={1900}
          active={marked()}
        />
      </View>
    </Scene>
  );
}

function TextHighlights() {
  const active = signal(true);
  const text = "写作的秘诀是删掉你最得意的那一句。";
  const mark = "删掉你最得意的那一句";
  return (
    <View class="gap-8">
      <Section title="基本用法">
        <TextHighlight testID="basic" class="text-xl" text={text} marks={mark} />
      </Section>
      <Section title="三种笔迹">
        <View class="gap-4">
          <TextHighlight testID="marker" class="text-lg" text="盖住整个字的荧光笔" marks="荧光笔" />
          <TextHighlight testID="half" class="text-lg" text="只划下半截的荧光笔" marks="下半截" variant="half" />
          <TextHighlight testID="underline" class="text-lg" text="一条利落的下划线" marks="下划线" variant="underline" />
        </View>
      </Section>
      <Section title="颜色">
        <View class="gap-4">
          <TextHighlight class="text-lg" text="今年的收入比去年多了两成" marks="多了两成" color={token("chart-2")} />
          <TextHighlight class="text-lg" text="合同在本月三十号到期" marks="三十号到期" color={token("destructive")} variant="underline" />
          <TextHighlight class="text-lg" text="重点本身也可以加粗" marks="加粗" color={token("chart-1")} markClass="font-bold" />
        </View>
      </Section>
      <Section title="标题，居中">
        <TextHighlight
          testID="centered"
          level={3}
          class="max-w-md text-center text-3xl leading-snug font-bold tracking-tight"
          text="少做一点，把留下的那一点做到最好"
          marks={["少做一点", "做到最好"]}
          variant="half"
        />
      </Section>
      <Section title="再划一遍">
        <View class="items-start gap-4">
          <TextHighlight testID="replay" class="text-lg" text="按一下擦掉，再按一下重新划" marks={["擦掉", "重新划"]} active={active()} />
          <Button variant="outline" size="sm" testID="toggle" onPress={() => active.set(!active())}>
            {active() ? "擦干净" : "重新划一遍"}
          </Button>
        </View>
      </Section>
    </View>
  );
}

export const textHighlightPage: GalleryPage = {
  id: "text-highlight",
  title: "荧光笔 TextHighlight",
  description: "从左到右划过句子里的重点，换行也接得上。",
  Showcase: ReadingScene,
  Content: TextHighlights,
};
