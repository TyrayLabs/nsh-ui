// nsh-ui 的展示程序：左边选组件，右边列出它的所有种类、大小和状态。
import { colorScheme, mount, Scroll, setColorScheme, signal, Text, View } from "nsh";
import { Tab, Tabs } from "nsh/base";
import { displays, Window } from "nsh/desktop";
import { applyTheme, Button, Icon } from "nsh-ui";
import { groups, pages } from "./pages";

function PageRow(props: { title: string; selected: boolean; testID: string; onPress: () => void }) {
  return (
    <Tab
      testID={props.testID}
      selected={props.selected}
      onPress={props.onPress}
      class="min-h-8 justify-center rounded-lg border border-transparent px-2.5 outline-none hover:bg-muted selected:bg-muted focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <Text class="text-sm font-medium text-foreground">{props.title}</Text>
    </Tab>
  );
}

export function App() {
  const current = signal(pages[0].id);
  const dark = () => colorScheme() === "dark";
  return (
    <View class="flex-1 flex-row bg-background">
      <View class="w-56 border-r border-border">
        <View class="flex-row items-center justify-between py-3 pr-3 pl-5.5">
          <Text class="text-sm font-semibold text-foreground">nsh-ui</Text>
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
        <Scroll class="flex-1">
          <Tabs orientation="vertical" accessibilityLabel="组件" class="gap-5 px-3 pb-6">
            <Each of={groups} key={(g) => g.title}>
              {(group) => (
                <View class="gap-0.5">
                  <Text class="ml-px px-2.5 pb-1 text-xs font-medium text-muted-foreground">{group().title}</Text>
                  <Each of={group().pages} key={(p) => p.id}>
                    {(page) => (
                      <PageRow
                        title={page().title}
                        testID={`page-${page().id}`}
                        selected={current() === page().id}
                        onPress={() => current.set(page().id)}
                      />
                    )}
                  </Each>
                </View>
              )}
            </Each>
          </Tabs>
        </Scroll>
      </View>
      <Each of={pages.filter((p) => p.id === current())} key={(p) => p.id}>
        {(page) => {
          const { title, description, Content } = page();
          return (
            <Scroll class="flex-1" testID="page">
              <View class="mx-auto w-full max-w-3xl gap-8 px-8 pt-8 pb-16">
                <View class="gap-1.5">
                  <Text role="header" class="text-2xl font-semibold text-foreground">
                    {title}
                  </Text>
                  <Text class="text-base text-muted-foreground">{description}</Text>
                </View>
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
