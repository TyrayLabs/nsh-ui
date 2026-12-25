// “不只是按钮和输入框”：挑几个别家少见的，大小不一地拼在一起。快滚到时才放上去，离开就停。
import { cleanup, colorScheme, computed, effect, type JSX, signal, Text, token, View, windowSize } from "nsh";
import { CandlestickChart, CanvasText, ChordChart, FlipBoard, GaugeChart, GraphChart, Icon, Slider } from "tyray-nsh-ui";
import { pages } from "../pages";
import { quotes } from "../pages/CandlestickChart";
import { CreatureCard, creatures } from "../pages/cards/creatures";
import { brands, moves } from "../pages/ChordChart";
import { houses, people, ties } from "../pages/GraphChart";
import { pageName } from "../pages/section";
import { PageLink } from "../route";
import { page, Title } from "./shared";

/** 翻页板上轮流出现的话。 */
const phrases = ["一套代码\n桌面和网页都能用", "HELLO NSH\n很高兴见到你", "换个主题\n颜色自动跟着变"];

/** 一块：上面是真的组件，左下角的名字是去它那一页的链接。 */
function Tile(props: { id: string; class?: string; dark?: boolean; children?: JSX.Element }) {
  const { name, chinese } = pageName(pages.find((each) => each.id === props.id)!);
  return (
    <View class={`min-w-0 overflow-hidden rounded-2xl ${props.dark ? "bg-[#08080d]" : "bg-muted/60 dark:bg-muted/40"} ${props.class ?? ""}`}>
      <View class="flex-1 justify-center p-5 pb-2">{props.children}</View>
      <PageLink page={props.id} testID={`tile-${props.id}`} class="m-3 flex-row items-center gap-1.5 self-start rounded-md px-2 py-1">
        <Text class={`text-sm font-medium ${props.dark ? "text-white" : "text-foreground"}`}>{chinese}</Text>
        <Text class={`text-sm ${props.dark ? "text-white/60" : "text-muted-foreground"}`}>{name}</Text>
        <Icon name="arrow-up-right" class={`size-3.5 ${props.dark ? "tint-white" : "tint-muted-foreground"}`} />
      </PageLink>
    </View>
  );
}

export function Mosaic(props: { offset: number }) {
  const box = signal({ top: Infinity, height: 0 });
  const seen = signal(false);
  const visible = computed(() => props.offset + windowSize().height > box().top + 120 && props.offset < box().top + box().height);
  effect(() => {
    if (visible()) seen.set(true);
  });
  const at = signal(0);
  effect(() => {
    if (!visible()) return;
    const timer = setInterval(() => at.update((n) => (n + 1) % phrases.length), 6500);
    cleanup(() => clearInterval(timer));
  });
  const speed = signal(86);
  const later = (height: string, content: () => JSX.Element) => (
    <If when={seen()} else={<View class={height} />}>
      {content()}
    </If>
  );
  return (
    <View
      testID="mosaic"
      class={`gap-10 pb-20 sm:pb-28 ${page}`}
      onLayout={({ bounds }) => box.set({ top: bounds.origin.y, height: bounds.size.height })}
    >
      <Title title="不只是按钮和输入框" detail="二十多种图表、会动的文字、会反光的卡片，也都是装上就能用的组件。鼠标移上去试试。" />
      <View class="grid grid-cols-1 gap-4 lg:grid-cols-6">
        <Tile id="graph-chart" class="lg:col-span-4">
          {later("h-88", () => (
            <GraphChart accessibilityLabel="三国人物关系" nodes={people} links={ties} config={houses} legend={false} class="aspect-auto h-88" />
          ))}
        </Tile>
        <Tile id="holo-card" dark class="lg:col-span-2">
          <View class="h-88 items-center justify-center">
            <CreatureCard creature={creatures[5]} idle={visible()} class="w-56" />
          </View>
        </Tile>
        <Tile id="chord-chart" class="lg:col-span-2">
          {later("h-72", () => (
            <ChordChart accessibilityLabel="四个品牌之间的换机人数" nodes={brands} links={moves} class="aspect-auto h-72" />
          ))}
        </Tile>
        <Tile id="candlestick-chart" class="lg:col-span-4">
          {later("h-72", () => (
            <CandlestickChart accessibilityLabel="示例股份的走势" data={quotes} xKey="date" averages={[5, 10]} class="aspect-auto h-72" />
          ))}
        </Tile>
        <Tile id="flip-board" class="lg:col-span-4">
          <FlipBoard
            testID="words-board"
            variant={colorScheme() === "dark" ? "default" : "inverse"}
            columns={windowSize().width < 640 ? 10 : 18}
            rows={4}
            text={visible() ? phrases[at()] : ""}
            colors={[token("chart-1"), token("chart-2"), token("chart-4"), token("chart-5")]}
          />
        </Tile>
        <Tile id="gauge-chart" class="lg:col-span-2">
          <View class="items-center gap-6">
            <GaugeChart
              variant="dial"
              accessibilityLabel="首页的时速表"
              value={speed()}
              max={200}
              label="km/h"
              segments={[
                { to: 160, color: "muted" },
                { to: 200, color: "destructive" },
              ]}
              class="w-52"
            />
            <Slider class="w-full max-w-52" accessibilityLabel="首页的时速滑块" value={speed()} max={200} onChange={({ value }) => speed.set(value as number)} />
          </View>
        </Tile>
        <Tile id="canvas-text" class="lg:col-span-6">
          <CanvasText class="py-6 text-center text-5xl font-black tracking-tight sm:text-7xl" text="连字也能流动" active={visible()} />
        </Tile>
      </View>
    </View>
  );
}
