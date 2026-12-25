// 首页。除了排版，全部用 tyray-nsh-ui 自己的组件拼成。每一段在 home/ 里。
import { Clipboard, type JSX, Scroll, signal, Text, View } from "nsh";
import { Link } from "nsh/base";
import { Head } from "nsh/web";
import { Button, Icon } from "tyray-nsh-ui";
import { Appearance, Logo } from "./bar";
import { Code } from "./home/Code";
import { Directory } from "./home/Directory";
import { Mosaic } from "./home/Mosaic";
import { Search } from "./home/Search";
import { command, count, first, github, page, textLink } from "./home/shared";
import { Stage } from "./home/Stage";
import { PageLink, Route } from "./route";

function Header() {
  return (
    <View class="border-b border-border pt-[env(safe-area-inset-top)]">
      <View class={`h-14 flex-row items-center gap-6 ${page}`}>
        <Logo />
        <PageLink page={first} testID="nav-components" class={textLink}>
          <Text>组件</Text>
        </PageLink>
        <PageLink page="chart" class={`max-sm:hidden ${textLink}`}>
          <Text>图表</Text>
        </PageLink>
        <PageLink page="theme" class={`max-sm:hidden ${textLink}`}>
          <Text>主题</Text>
        </PageLink>
        <View class="flex-1" />
        <View class="flex-row items-center gap-1">
          <Search />
          <Link href={github} class={`px-3 max-sm:hidden ${textLink}`}>
            <Text>GitHub</Text>
          </Link>
          <Appearance class="-mr-2" />
        </View>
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
    <View class="h-10 min-w-0 flex-row items-center gap-2 rounded-lg border border-border bg-background pr-1 pl-3 max-sm:w-full">
      <Text class="min-w-0 shrink truncate font-mono text-sm text-foreground max-sm:flex-1">{command}</Text>
      <Button variant="ghost" size="icon" testID="copy" accessibilityLabel={copied() ? "已复制" : "复制安装命令"} onPress={copy}>
        <Icon name={copied() ? "check" : "copy"} />
      </Button>
    </View>
  );
}

/** 一句话说清下面是什么。标题在左，说明和按钮在右，矮一点，窗口才能露在第一屏里。 */
function Intro() {
  const route = Route();
  return (
    <View class={`gap-6 py-10 sm:py-14 lg:flex-row lg:items-end lg:gap-16 ${page}`}>
      <Text role="header" class="text-4xl leading-tight font-semibold tracking-tight text-foreground sm:text-5xl sm:leading-tight lg:flex-1">
        {"下面这个应用，\n全是用 tyray-nsh-ui 拼的"}
      </Text>
      <View class="gap-5 lg:w-120">
        <Text class="text-base/relaxed text-muted-foreground">
          {`${count} 个 TSX 组件，外观照 shadcn/ui。同一份代码，桌面窗口、网页和手机都能用。它是真的，随便点。`}
        </Text>
        <View class="flex-row flex-wrap items-center gap-3">
          <Button size="lg" testID="browse" class="h-10 px-4" onPress={() => route?.go(first)}>
            浏览组件
          </Button>
          <Install />
        </View>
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
    <View class="border-t border-border bg-muted/40">
      <View class={`flex-row flex-wrap items-center gap-x-6 gap-y-3 pt-8 pb-[calc(env(safe-area-inset-bottom)+32px)] ${page}`}>
        <Text class="grow text-sm text-muted-foreground">tyray-nsh-ui，MIT 许可</Text>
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
      <Head
        title="tyray-nsh-ui · NSH (Native Shell) 组件库 · UI components"
        description={`给 NSH 用的 ${count} 个组件，外观照 shadcn/ui，用 TSX 和 Tailwind 写。${count} shadcn/ui-style components for NSH (Native Shell), in pure TSX.`}
      />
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
        <Intro />
        <Stage />
        <Code />
        <Mosaic offset={offset()} />
        <Directory />
        <Footer />
      </Scroll>
    </View>
  );
}
