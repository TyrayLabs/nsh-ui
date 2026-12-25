// nsh-ui 的展示程序：左边选组件，右边列出它的所有种类、大小和状态。
import { colorScheme, computed, mount, Scroll, setColorScheme, signal, Text, View } from "nsh";
import { Tab, Tabs } from "nsh/base";
import { displays, Window } from "nsh/desktop";
import { applyTheme, Button, Icon, InputGroup, InputGroupAddon, InputGroupInput } from "nsh-ui";
import { groups, pages } from "./pages";
import { type GalleryPage, pageName, Stage } from "./pages/section";

function PageRow(props: { page: GalleryPage; selected: boolean; onPress: () => void }) {
  const label = pageName(props.page);
  return (
    <Tab
      testID={`page-${props.page.id}`}
      accessibilityLabel={props.page.title}
      selected={props.selected}
      onPress={props.onPress}
      class="min-h-8 flex-row items-center justify-between gap-2 rounded-lg border border-transparent px-2.5 outline-none transition-colors motion-reduce:transition-none hover:bg-foreground/5 selected:bg-foreground/10 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <Text class={`text-sm text-sidebar-foreground ${props.selected ? "font-medium" : ""}`}>{label.name}</Text>
      <Text class="min-w-0 shrink truncate text-xs text-muted-foreground">{label.chinese}</Text>
    </Tab>
  );
}

export function App() {
  const current = signal(pages[0].id);
  const query = signal("");
  const dark = () => colorScheme() === "dark";
  const found = computed(() => {
    const word = query().trim().toLowerCase();
    return groups
      .map((group) => ({ title: group.title, pages: group.pages.filter((p) => p.title.toLowerCase().includes(word)) }))
      .filter((group) => group.pages.length > 0);
  });
  return (
    <View class="flex-1 flex-row bg-background">
      <View class="w-60 border-r border-sidebar-border bg-sidebar">
        <View class="flex-row items-center justify-between pt-3 pr-3 pb-2 pl-5.5">
          <Text class="text-sm font-semibold text-sidebar-foreground">nsh-ui</Text>
          <Button
            variant="ghost"
            size="icon"
            testID="appearance"
            accessibilityLabel={dark() ? "切换到浅色" : "切换到深色"}
            onPress={() => setColorScheme(dark() ? "light" : "dark")}
          >
            <Icon name={dark() ? "sun" : "moon"} />
          </Button>
        </View>
        <View class="px-3 pb-3">
          <InputGroup class="bg-background">
            <InputGroupInput
              testID="find"
              accessibilityLabel="搜索组件"
              placeholder="搜索组件"
              autoCapitalize="none"
              autoCorrect={false}
              value={query()}
              onChange={({ value }) => query.set(value)}
              onSubmit={() => {
                const first = found()[0]?.pages[0];
                if (first) current.set(first.id);
              }}
            />
            <InputGroupAddon>
              <Icon name="search" />
            </InputGroupAddon>
          </InputGroup>
        </View>
        <Scroll class="flex-1" fadingEdgeLength={{ start: 12 }}>
          <Tabs orientation="vertical" accessibilityLabel="组件" class="gap-5 px-3 pt-1 pb-6">
            <Each of={found()} key={(g) => g.title}>
              {(group) => (
                <View class="gap-0.5">
                  <Text class="ml-px px-2.5 pb-1 text-xs font-medium text-muted-foreground">{group().title}</Text>
                  <Each of={group().pages} key={(p) => p.id}>
                    {(page) => (
                      <PageRow page={page()} selected={current() === page().id} onPress={() => current.set(page().id)} />
                    )}
                  </Each>
                </View>
              )}
            </Each>
          </Tabs>
          <If when={found().length === 0}>
            <Text class="px-5.5 text-sm text-muted-foreground">没有找到这个组件</Text>
          </If>
        </Scroll>
      </View>
      <Each of={pages.filter((p) => p.id === current())} key={(p) => p.id}>
        {(page) => {
          const { description, Showcase, Content } = page();
          const { name, chinese } = pageName(page());
          return (
            <Scroll class="flex-1" testID="page">
              <View class="mx-auto w-full max-w-4xl gap-10 px-8 pt-12 pb-20">
                <View class="gap-2">
                  <View class="flex-row flex-wrap items-baseline gap-3">
                    <Text role="header" class="text-3xl font-semibold tracking-tight text-foreground">
                      {name}
                    </Text>
                    <Text class="text-lg text-muted-foreground">{chinese}</Text>
                  </View>
                  <Text class="text-base text-muted-foreground">{description}</Text>
                </View>
                <Stage>
                  <Showcase />
                </Stage>
                <Content />
              </View>
            </Scroll>
          );
        }}
      </Each>
    </View>
  );
}

applyTheme();

mount(() => (
  // 有副屏就开在副屏，不占正在用的主屏。
  <Window id="main" display={displays().find((d) => !d.primary)?.id} defaultPosition="center">
    <App />
  </Window>
));
