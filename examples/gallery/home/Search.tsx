import { keymap, platform, signal, Text, View } from "nsh";
import { Button, CommandDialog, type CommandItem, Icon, Kbd } from "tyray-nsh-ui";
import { groups } from "../pages";
import { pageName } from "../pages/section";
import { Route } from "../route";

const items: CommandItem[] = groups.flatMap((group) =>
  group.pages.map((page) => {
    const { name, chinese } = pageName(page);
    return { id: page.id, label: [name, chinese].filter(Boolean).join(" "), group: group.title, keywords: [page.id, page.description] };
  }),
);

/** 顶栏的搜索：按名字、中文名或用途找组件，回车打开。 */
export function Search() {
  const route = Route();
  const open = signal(false);
  keymap.bind("mod+k", () => open.set(true));
  return (
    <>
      {/* 窄屏只剩图标。 */}
      <Button variant="ghost" size="icon" class="sm:hidden" accessibilityLabel="搜索组件" onPress={() => open.set(true)}>
        <Icon name="search" />
      </Button>
      <Button variant="outline" testID="search" class="hidden w-56 justify-start gap-2 px-2.5 sm:flex" accessibilityLabel="搜索组件" onPress={() => open.set(true)}>
        <Icon name="search" class="tint-muted-foreground" />
        <Text class="flex-1 text-left text-sm font-normal text-muted-foreground">搜索组件</Text>
        <If when={platform.desktop || platform.os === "web"}>
          <View accessibilityElementsHidden>
            <Kbd>{keymap.label("mod+k")}</Kbd>
          </View>
        </If>
      </Button>
      <CommandDialog
        testID="search-dialog"
        items={items}
        placeholder="搜索组件，例如“日期”“table”"
        open={open()}
        onOpenChange={(event) => open.set(event.open)}
        onSelect={({ id }) => {
          open.set(false);
          route?.go(id);
        }}
      />
    </>
  );
}
