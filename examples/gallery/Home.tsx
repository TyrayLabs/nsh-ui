// 首页。除了排版，全部用 nsh-ui 自己的组件拼成。
import { Clipboard, cleanup, colorScheme, computed, effect, Image, type JSX, openUrl, Scroll, signal, Text, token, View, windowSize } from "nsh";
import { Link, Radio, RadioGroup } from "nsh/base";
import { Head } from "nsh/web";
import {
  Badge,
  BorderBeam,
  Button,
  CandlestickChart,
  CanvasText,
  Checkbox,
  ChordChart,
  FlipBoard,
  GaugeChart,
  GraphChart,
  Icon,
  type IconName,
  Input,
  Label,
  Progress,
  Rate,
  Separator,
  Slider,
  SquigglyText,
  StreamChart,
  SunburstChart,
  Switch,
  TextFlip,
  TextHighlight,
  ToggleGroup,
  ToggleGroupItem,
  Typewriter,
} from "nsh-ui";
import { Appearance, Logo } from "./bar";
import { groups, pages } from "./pages";
import { quotes } from "./pages/CandlestickChart";
import { CreatureCard, creatures } from "./pages/cards/creatures";
import { brands, moves } from "./pages/ChordChart";
import { houses, people, ties } from "./pages/GraphChart";
import { pageName, Scene } from "./pages/section";
import { heat, topics } from "./pages/StreamChart";
import { flavours } from "./pages/SunburstChart";
import { corner, corners, palette, palettes, restyle } from "./palette";
import { PageLink, Route } from "./route";

const github = "https://github.com/TyrayLabs/nsh-ui";
const command = "nsh add github:TyrayLabs/nsh-ui";
/** 第一页是主题，不算组件。 */
const count = pages.length - 1;
const first = pages[1].id;

const page = "mx-auto w-full max-w-6xl px-4 sm:px-8";
const textLink =
  "rounded-md text-sm text-muted-foreground outline-none transition-colors motion-reduce:transition-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50";

function Header() {
  return (
    <View class="border-b border-border pt-[env(safe-area-inset-top)]">
      <View class={`h-14 flex-row items-center gap-6 ${page}`}>
        <Logo />
        <PageLink page={first} testID="nav-components" class={textLink}>
          <Text>组件</Text>
        </PageLink>
        <Link href={github} class={textLink}>
          <Text>GitHub</Text>
        </Link>
        <View class="flex-1" />
        <Appearance class="-mr-2" />
      </View>
    </View>
  );
}

/** 安装命令，点一下就复制。 */
function Install() {
  const copied = signal(false);
  const copy = async () => {
    await Clipboard.writeText(command);
    copied.set(true);
    setTimeout(() => copied.set(false), 2000);
  };
  return (
    <BorderBeam class="w-full max-w-md" size={140} colors={[token("chart-4"), token("chart-1"), token("chart-2")]}>
      <View class="flex-row items-center gap-3 rounded-xl border border-border bg-card py-2 pr-2 pl-4">
        <Text class="text-sm text-muted-foreground select-none">$</Text>
        <Text class="min-w-0 flex-1 truncate font-mono text-sm text-foreground">
          {command}
        </Text>
        <Button
          variant="ghost"
          size="icon"
          testID="copy"
          accessibilityLabel={copied() ? "已复制" : "复制安装命令"}
          onPress={copy}
        >
          <Icon name={copied() ? "check" : "copy"} />
        </Button>
      </View>
    </BorderBeam>
  );
}

function Hero() {
  const route = Route();
  return (
    <View class={`items-center gap-8 py-16 sm:py-24 ${page}`}>
      <PageLink page="graph-chart" class="rounded-4xl">
        <Badge variant="secondary" iconStart={<Icon name="sparkles" />} iconEnd={<Icon name="arrow-right" />}>
          新增二十多种图表
        </Badge>
      </PageLink>
      <View class="items-center gap-5">
        <Text role="header" class="text-center text-4xl leading-tight font-semibold tracking-tight text-balance text-foreground sm:text-6xl sm:leading-tight">
          {windowSize().width < 640 ? "写 nsh 应用，\n从这里开始" : "写 nsh 应用，从这里开始"}
        </Text>
        <Text class="max-w-xl text-center text-base text-balance text-muted-foreground sm:text-lg">
          {`${count} 个组件，外观照 shadcn/ui，用 TSX 和 Tailwind 写。一套代码，桌面窗口和网页都能用。`}
        </Text>
      </View>
      <Install />
      <View class="flex-row gap-3">
        <Button size="lg" testID="browse" class="px-4" iconEnd={<Icon name="arrow-right" />} onPress={() => route?.go(first)}>
          浏览组件
        </Button>
        <Button size="lg" variant="outline" class="px-4" iconEnd={<Icon name="arrow-up-right" />} onPress={() => void openUrl(github)}>
          GitHub
        </Button>
      </View>
    </View>
  );
}

/** 闪卡后面的环境光：三团颜色。画成图片，比大阴影省事得多。 */
const ambient = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice"><defs>${[
    ["#7c6cff", 0.22, 0.42],
    ["#f5b52e", 0.5, 0.5],
    ["#4cc9f0", 0.78, 0.42],
  ]
    .map(([color, x, y], i) => `<radialGradient id="g${i}" cx="${x}" cy="${y}" r=".42"><stop stop-color="${color}" stop-opacity=".3"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`)
    .join("")}</defs>${[0, 1, 2].map((i) => `<rect width="1200" height="700" fill="url(#g${i})"/>`).join("")}</svg>`,
)}`;

/** 三张闪卡，扇形摆开；手机上只放一张。 */
function Foils(props: { visible: boolean }) {
  const fan = [
    { creature: creatures[0], look: "-rotate-6 translate-y-5" },
    { creature: creatures[5], look: "z-10" },
    { creature: creatures[3], look: "rotate-6 translate-y-5" },
  ];
  const shown = () => (windowSize().width < 720 ? fan.slice(1, 2) : fan);
  return (
    <View testID="foils" class="overflow-hidden bg-[#08080d]">
      <Image src={ambient} class="pointer-events-none absolute inset-0 size-full object-cover" />
      <View class={`items-center gap-12 py-16 sm:py-20 ${page}`}>
        <View class="flex-row justify-center gap-2">
          <Each of={shown()} key={(card) => card.creature.id}>
            {(card) => (
              <View class={card().look}>
                <CreatureCard creature={card().creature} idle={props.visible && card().creature === creatures[5]} class="w-60 lg:w-64" />
              </View>
            )}
          </Each>
        </View>
        <View class="items-center gap-3">
          <Text role="header" class="text-center text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            会反光的卡片，也是组件
          </Text>
          <Text class="max-w-lg text-center text-base text-balance text-white/60">
            把指针移上去看看。六种闪膜、四种金属边框，能翻面，会员卡和成就徽章也能用。
          </Text>
          <PageLink page="holo-card" testID="see-foils" class="flex-row items-center gap-1.5 rounded-md px-2 py-1">
            <Text class="text-sm font-medium text-white">看 HoloCard</Text>
            <Icon name="arrow-right" class="size-4 tint-white" />
          </PageLink>
        </View>
      </View>
    </View>
  );
}

/** 六种图表，都能指着看。快滚到时才放上去，进场的动画才看得到。 */
function Charts(props: { offset: number }) {
  const top = signal(Infinity);
  const seen = signal(false);
  effect(() => {
    if (props.offset + windowSize().height > top() + 200) seen.set(true);
  });
  const speed = signal(86);
  const tiles: [id: string, wide: boolean, chart: () => JSX.Element][] = [
    ["graph-chart", true, () => <GraphChart accessibilityLabel="三国人物关系" nodes={people} links={ties} config={houses} legend={false} class="aspect-auto h-80" />],
    ["sunburst-chart", false, () => <SunburstChart accessibilityLabel="咖啡风味的占比" data={flavours} class="aspect-auto h-80" />],
    ["chord-chart", false, () => <ChordChart accessibilityLabel="四个品牌之间的换机人数" nodes={brands} links={moves} class="aspect-auto h-72" />],
    ["stream-chart", true, () => <StreamChart accessibilityLabel="四个旅行话题一年的热度" data={heat} xKey="when" config={topics} class="aspect-auto h-72" />],
    ["candlestick-chart", true, () => <CandlestickChart accessibilityLabel="示例股份的走势" data={quotes} xKey="date" averages={[5, 10]} class="aspect-auto h-72" />],
    [
      "gauge-chart",
      false,
      () => (
        <View class="h-72 items-center justify-between">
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
            class="w-60"
          />
          <Slider class="w-full max-w-60" accessibilityLabel="首页的时速滑块" value={speed()} max={200} onChange={({ value }) => speed.set(value as number)} />
        </View>
      ),
    ],
  ];
  return (
    <View testID="charts" class={`gap-10 py-16 sm:py-20 ${page}`} onLayout={({ bounds }) => top.set(bounds.origin.y)}>
      <Title title="二十多种图表" detail="柱状、折线、K 线、桑基、关系、旭日……颜色跟着主题，鼠标、手指和键盘都能逐个查看。" />
      <View class="-m-2 flex-row flex-wrap">
        {tiles.map(([id, wide, chart], i) => {
          const { name, chinese } = pageName(pages.find((each) => each.id === id)!);
          return (
            <View class={`w-full p-2 ${wide ? "lg:w-2/3" : "lg:w-1/3"}`}>
              <View class="gap-4 rounded-xl border border-border bg-card p-4">
                <PageLink page={id} testID={`chart-${id}`} class="flex-row items-center gap-1.5 self-start rounded-md">
                  <Text class="text-sm font-medium text-foreground">{chinese}</Text>
                  <Text class="text-sm text-muted-foreground">{name}</Text>
                  <Icon name="arrow-right" class="size-3.5 tint-muted-foreground" />
                </PageLink>
                <If when={seen()} else={<View class={i < 2 ? "h-80" : "h-72"} />}>
                  {chart()}
                </If>
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
}

/** 翻页板上轮流出现的话。 */
const phrases = ["一套代码\n桌面和网页都能用", "HELLO NSH\n很高兴见到你", "换个主题\n颜色自动跟着变"];

/** 会动的文字：一块翻页板，下面四种小的，点了去看用法。滚到这里才开始动，离开就停。 */
function Words(props: { offset: number }) {
  const box = signal({ top: Infinity, height: 0 });
  const visible = computed(() => props.offset + windowSize().height > box().top + 160 && props.offset < box().top + box().height);
  const at = signal(0);
  effect(() => {
    if (!visible()) return;
    const timer = setInterval(() => at.update((n) => (n + 1) % phrases.length), 6500);
    cleanup(() => clearInterval(timer));
  });
  const big = "text-center text-2xl font-bold tracking-tight";
  const samples: [id: string, sample: () => JSX.Element][] = [
    ["canvas-text", () => <CanvasText class="text-center text-3xl font-black tracking-tight sm:text-4xl" text="流动的字" active={visible()} />],
    ["squiggly-text", () => <SquigglyText class="text-center text-3xl font-black tracking-tight sm:text-4xl" text="手绘的字" active={visible()} />],
    ["typewriter", () => <Typewriter class={big} text={["正在打字", "删掉重来"]} active={visible()} />],
    ["text-flip", () => <TextFlip variant="box" class={big} words={["早上好", "下午好", "晚安"]} active={visible()} />],
  ];
  return (
    <View
      testID="words"
      class={`gap-10 py-16 sm:py-20 ${page}`}
      onLayout={({ bounds }) => box.set({ top: bounds.origin.y, height: bounds.size.height })}
    >
      <View class="items-center gap-3">
        <TextHighlight
          level={2}
          class="text-center text-2xl font-semibold tracking-tight sm:text-3xl"
          text="标题不一定要站着不动"
          marks="不一定"
          variant="half"
          active={visible()}
        />
        <Text class="max-w-lg text-center text-base text-balance text-muted-foreground">
          八种文字动效，读屏软件仍然只读一遍完整的句子，关掉动态效果时直接显示结果。
        </Text>
      </View>
      <FlipBoard
        testID="words-board"
        class="mx-auto w-full max-w-4xl"
        variant={colorScheme() === "dark" ? "default" : "inverse"}
        columns={windowSize().width < 640 ? 10 : 18}
        rows={4}
        text={visible() ? phrases[at()] : ""}
        colors={[token("chart-1"), token("chart-2"), token("chart-4"), token("chart-5")]}
      />
      <View class="flex-row flex-wrap gap-4">
        {samples.map(([id, sample]) => {
          const { name } = pageName(pages.find((each) => each.id === id)!);
          return (
            <PageLink page={id} testID={`word-${id}`} label={`看 ${name}`} class="grow basis-36 gap-4 rounded-xl border border-border bg-card p-4 transition-colors motion-reduce:transition-none hover:bg-muted/50">
              <View class="h-20 items-center justify-center">{sample()}</View>
              <View class="flex-row items-center justify-center gap-1.5">
                <Text class="text-sm text-muted-foreground">{name}</Text>
                <Icon name="arrow-right" class="size-3.5 tint-muted-foreground" />
              </View>
            </PageLink>
          );
        })}
      </View>
    </View>
  );
}

/** 组件墙上的场景，和它们大约的高度，用来把几列排得差不多高。 */
const wall: [id: string, height: number][] = [
  ["calendar", 625],
  ["rate", 400],
  ["cascader", 421],
  ["chart", 420],
  ["radio-group", 379],
  ["timeline", 488],
  ["input-otp", 332],
  ["message", 300],
];

function Wall() {
  const columns = computed(() => {
    const width = windowSize().width;
    const list = Array.from({ length: width < 720 ? 1 : width < 1080 ? 2 : 3 }, () => ({ height: 0, ids: [] as string[] }));
    for (const [id, height] of wall) {
      const shortest = list.reduce((a, b) => (b.height < a.height ? b : a));
      shortest.ids.push(id);
      shortest.height += height;
    }
    return list.map((column) => column.ids);
  });
  return (
    <View testID="wall" class="border-y border-border bg-muted/50 py-12 sm:py-16 dark:bg-muted/20">
      <View class={`gap-10 ${page}`}>
        <Title title="都是真的，随便点" detail="下面不是图片。打个分、选个地址、挑个日期，感受一下。" />
        <View class="flex-row items-start gap-6">
          <Each of={columns()}>
            {(ids) => (
              <View class="min-w-0 flex-1 gap-6">
                <Each of={ids()} key={(id) => id}>
                  {(id) => <Exhibit id={id()} />}
                </Each>
              </View>
            )}
          </Each>
        </View>
      </View>
    </View>
  );
}

/** 墙上的一块：组件的真实场景，下面是去组件页的链接。 */
function Exhibit(props: { id: string }) {
  const found = pages.find((each) => each.id === props.id)!;
  const { name, chinese } = pageName(found);
  return (
    <View class="gap-2">
      <found.Showcase />
      <PageLink page={props.id} label={`看 ${name} 的全部用法`} class="flex-row items-center gap-1.5 self-start rounded-md px-1">
        <Text class="text-sm font-medium text-foreground">{name}</Text>
        <Text class="text-sm text-muted-foreground">{chinese}</Text>
        <Icon name="arrow-right" class="size-3.5 tint-muted-foreground" />
      </PageLink>
    </View>
  );
}

function Title(props: { title: string; detail: string }) {
  return (
    <View class="gap-2">
      <Text role="header" class="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
        {props.title}
      </Text>
      <Text class="text-base text-muted-foreground">{props.detail}</Text>
    </View>
  );
}

const features: [IconName, string, string][] = [
  ["layout-grid", `${count} 个组件`, "shadcn/ui 目录里的 66 个全都有，再加二十多种图表、闪卡、二维码、文字动效等 44 个。"],
  ["palette", "跟着主题变", "颜色、圆角、字号都来自主题，自动适应浅色和深色。"],
  ["keyboard", "键盘也能用", "方向键、焦点和弹出位置交给 nsh/base，读屏软件也照顾到。"],
  ["code", "纯 TSX", "不用写 Rust。样式就是 Tailwind，打开就能看懂，拿去就能改。"],
];

function Features() {
  return (
    <View class={`flex-row flex-wrap gap-y-10 py-16 sm:py-20 ${page}`}>
      {features.map(([icon, title, detail]) => (
        <View class="w-full gap-3 pr-8 sm:w-1/2 lg:w-1/4">
          <View class="size-9 items-center justify-center rounded-lg border border-border bg-card">
            <Icon name={icon} class="size-4.5 tint-foreground" />
          </View>
          <Text class="text-base font-medium text-foreground">{title}</Text>
          <Text class="text-sm leading-relaxed text-muted-foreground">{detail}</Text>
        </View>
      ))}
    </View>
  );
}

/** 换主色和圆角，整个网站一起变。 */
function Restyle() {
  const volume = signal(60);
  const swatch = (id: string) => {
    const { light, dark } = palettes[id];
    const tone = colorScheme() === "dark" ? dark : light;
    return tone ? { backgroundColor: tone.primary } : undefined;
  };
  return (
    <View class="border-y border-border bg-muted/50 py-16 sm:py-20 dark:bg-muted/20">
      <View class={`gap-10 lg:flex-row lg:items-center lg:gap-16 ${page}`}>
        <View class="gap-8 lg:flex-1">
          <Title title="换个颜色试试" detail="点一下，整个网站都会变。你的应用也只要改这几个值。" />
          <RadioGroup accessibilityLabel="主色" axis="horizontal" class="flex-row flex-wrap gap-3">
            {Object.entries(palettes).map(([id, { name }]) => (
              <Radio
                testID={`palette-${id}`}
                checked={palette() === id}
                onChange={() => restyle({ palette: id })}
                accessibilityLabel={name}
                class="group items-center gap-2 rounded-lg p-1 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <View class="size-10 items-center justify-center rounded-full border-2 border-transparent transition-colors motion-reduce:transition-none group-checked:border-foreground">
                  <View class="size-8 rounded-full bg-foreground" style={swatch(id)} />
                </View>
                <Text class="text-xs text-muted-foreground group-checked:text-foreground">{name}</Text>
              </Radio>
            ))}
          </RadioGroup>
          <ToggleGroup
            variant="outline"
            spacing={0}
            accessibilityLabel="圆角"
            value={[corner()]}
            onChange={({ value }) => value[0] && restyle({ corner: value[0] })}
          >
            {Object.entries(corners).map(([id, { name }]) => (
              <ToggleGroupItem value={id} testID={`corner-${id}`}>
                {name}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </View>
        <Scene class="gap-5 p-6 lg:flex-1">
          <View class="flex-row flex-wrap gap-2">
            <Button testID="sample">保存</Button>
            <Button variant="secondary">稍后</Button>
            <Button variant="outline">取消</Button>
            <Button variant="destructive">删除</Button>
            <Badge class="self-center">新功能</Badge>
          </View>
          <Input accessibilityLabel="示例输入框" placeholder="点进来看焦点的颜色" />
          <View class="flex-row flex-wrap items-center gap-x-8 gap-y-3">
            <Label>
              <Switch defaultChecked />
              自动更新
            </Label>
            <Label>
              <Checkbox defaultChecked />
              记住我
            </Label>
            <Rate defaultValue={4} accessibilityLabel="示例评分" />
          </View>
          <Slider value={volume()} onChange={({ value }) => volume.set(value as number)} accessibilityLabel="示例滑块" />
          <Progress value={volume()} accessibilityLabel="示例进度" />
        </Scene>
      </View>
    </View>
  );
}

function Index() {
  return (
    <View class={`gap-10 py-16 sm:py-20 ${page}`}>
      <Title title="全部组件" detail="点名字看种类、大小、状态，以及怎么用。" />
      <View class="flex-row flex-wrap gap-y-8">
        {groups.map((group) => (
          <View class="w-full gap-3 pr-6 sm:w-1/2 lg:w-1/4">
            <Text class="text-sm font-medium text-foreground">{group.title}</Text>
            <View class="items-start gap-1.5">
              {group.pages.map((each) => (
                <PageLink page={each.id} testID={`index-${each.id}`} class={`flex-row gap-2 ${textLink}`}>
                  <Text class="text-foreground">{pageName(each).name}</Text>
                  <Text>{pageName(each).chinese}</Text>
                </PageLink>
              ))}
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

const footer: [string, string][] = [
  ["GitHub", github],
  ["更新和说明", `${github}#readme`],
  ["nsh 官网", "https://nsh.dev"],
  ["shadcn/ui", "https://ui.shadcn.com"],
];

function Footer() {
  return (
    <View class={`pb-[calc(env(safe-area-inset-bottom)+32px)] ${page}`}>
      <Separator />
      <View class="flex-row flex-wrap items-center gap-x-6 gap-y-3 pt-8">
        <Text class="grow text-sm text-muted-foreground">nsh-ui，MIT 许可</Text>
        {footer.map(([name, href]) => (
          <Link href={href} class={textLink}>
            <Text>{name}</Text>
          </Link>
        ))}
      </View>
    </View>
  );
}

export function Home(): JSX.Element {
  const route = Route();
  const start = route?.homeOffset ?? 0;
  const offset = signal(start);
  return (
    <View class="flex-1 bg-background">
      <Head title="nsh-ui · nsh 的组件库" description={`${count} 个组件，外观照 shadcn/ui，用 TSX 和 Tailwind 写。`} />
      <Header />
      <Scroll
        testID="home-page"
        class="flex-1"
        contentOffset={{ y: start }}
        onScroll={({ offset: at }) => {
          if (route) route.homeOffset = at.y;
          offset.set(at.y);
        }}
      >
        <Hero />
        <Foils visible={offset() < 1000} />
        <Charts offset={offset()} />
        <Words offset={offset()} />
        <Wall />
        <Features />
        <Restyle />
        <Index />
        <Footer />
      </Scroll>
    </View>
  );
}
