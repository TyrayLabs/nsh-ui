// 首页和组件页。
import { computed, Scroll, signal, Text, View, windowSize } from "nsh";
import { Tab, Tabs } from "nsh/base";
import { Head } from "nsh/web";
import { Button, Icon, InputGroup, InputGroupAddon, InputGroupInput, Sheet } from "tyray-nsh-ui";
import { Appearance, Logo } from "./bar";
import { Home } from "./Home";
import { groups, pages } from "./pages";
import { type GalleryPage, pageName, Stage } from "./pages/section";
import { createRoute, HOME, Route } from "./route";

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

/** 搜索框和组件列表。 */
function PageList(props: { current: string; onSelect: (id: string) => void }) {
  const query = signal("");
  const found = computed(() => {
    const word = query().trim().toLowerCase();
    return groups
      .map((group) => ({ title: group.title, pages: group.pages.filter((p) => p.title.toLowerCase().includes(word)) }))
      .filter((group) => group.pages.length > 0);
  });
  return (
    <>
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
              if (first) props.onSelect(first.id);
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
                    <PageRow
                      page={page()}
                      selected={props.current === page().id}
                      onPress={() => props.onSelect(page().id)}
                    />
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
    </>
  );
}

/** 组件页：左边选组件，右边是它的内容。窗口窄时，列表收进左上角的菜单。 */
function Components(props: { current: string; onSelect: (id: string) => void }) {
  const narrow = computed(() => windowSize().width < 640);
  const menu = signal(false);
  return (
    <View class={`flex-1 bg-background ${narrow() ? "" : "flex-row"}`}>
      <If
        when={narrow()}
        else={
          <View class="w-60 border-r border-sidebar-border bg-sidebar">
            <View class="flex-row items-center justify-between pt-3 pr-3 pb-2 pl-5.5">
              <Logo />
              <Appearance />
            </View>
            <PageList current={props.current} onSelect={props.onSelect} />
          </View>
        }
      >
        <View class="flex-row items-center gap-1 border-b border-border px-3 pt-[calc(env(safe-area-inset-top)+8px)] pb-2">
          <Button variant="ghost" size="icon" testID="menu" accessibilityLabel="组件列表" onPress={() => menu.set(true)}>
            <Icon name="menu" />
          </Button>
          <View class="flex-1 items-start">
            <Logo />
          </View>
          <Appearance />
        </View>
        <Sheet
          side="left"
          open={menu()}
          onOpenChange={({ open }) => menu.set(open)}
          accessibilityLabel="组件列表"
          showCloseButton={false}
          popupClass="gap-0 bg-sidebar pt-[calc(env(safe-area-inset-top)+12px)]"
        >
          <PageList
            current={props.current}
            onSelect={(id) => {
              menu.set(false);
              props.onSelect(id);
            }}
          />
        </Sheet>
      </If>
      <Each of={pages.filter((p) => p.id === props.current)} key={(p) => p.id}>
        {(page) => {
          const { description, Showcase, Content } = page();
          const { name, chinese } = pageName(page());
          return (
            <Scroll class="flex-1" testID="page">
              <Head title={`${name} ${chinese} · tyray-nsh-ui`} description={description} />
              <View class="mx-auto w-full max-w-4xl gap-10 px-4 pt-8 pb-20 sm:px-8 sm:pt-12">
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

/** 整个网站。`start` 是一开始在哪一页，不写时看网址。 */
export function Site(props: { start?: string }) {
  const route = createRoute(props.start);
  return (
    <Route.Provider value={route}>
      <If when={route.current() === HOME} else={<Components current={route.current()} onSelect={(id) => route.go(id)} />}>
        <Home />
      </If>
    </Route.Provider>
  );
}
