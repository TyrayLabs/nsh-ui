import { keymap, signal, Text, View } from "nsh";
import { Button, Command, CommandDialog, type CommandItem, Icon, Kbd } from "tyray-nsh-ui";
import { type GalleryPage, Row, Scene, Section } from "./section";

const actions: CommandItem[] = [
  { id: "new", label: "新建文档", icon: "file-plus", group: "常用", shortcut: "mod+n" },
  { id: "find", label: "在项目里查找", icon: "folder-search", group: "常用", shortcut: "mod+shift+f" },
  { id: "invite", label: "邀请同事", icon: "users", group: "常用" },
  { id: "roadmap", label: "产品路线图", icon: "file-text", group: "最近打开" },
  { id: "notes", label: "周会记录", icon: "file-text", group: "最近打开" },
];

/** 应用里的快速启动。 */
function LauncherScene() {
  const last = signal("");
  return (
    <Scene class="max-w-lg">
      <Command
        items={actions}
        placeholder="想做什么？"
        accessibilityLabel="快速启动"
        onSelect={({ id }) => last.set(actions.find((a) => a.id === id)?.label ?? "")}
      />
      <View class="flex-row items-center gap-2 border-t border-border bg-muted/50 px-4 py-2.5">
        <Icon name="corner-down-left" class="size-3.5 tint-muted-foreground" />
        <Text class="text-xs text-muted-foreground">{last() ? `刚刚打开了${last()}` : "上下键选择，回车打开"}</Text>
      </View>
    </Scene>
  );
}

const commands: CommandItem[] = [
  { id: "calendar", label: "日历", icon: "calendar", group: "建议", keywords: ["rili"] },
  { id: "emoji", label: "搜索表情", icon: "smile", group: "建议" },
  { id: "calculator", label: "计算器", icon: "calculator", group: "建议", disabled: true },
  { id: "profile", label: "个人资料", icon: "user", group: "设置", shortcut: "mod+p" },
  { id: "billing", label: "账单", icon: "credit-card", group: "设置", shortcut: "mod+b" },
  { id: "settings", label: "偏好设置", icon: "settings", group: "设置", shortcut: "mod+," },
];
const themes = [
  { id: "light", label: "浅色" },
  { id: "dark", label: "深色" },
  { id: "system", label: "跟随系统" },
];

function Commands() {
  const chosen = signal("");
  const theme = signal("system");
  const open = signal(false);
  keymap.bind("mod+k", () => open.update((value) => !value));
  const run = (id: string) => chosen.set(commands.find((c) => c.id === id)?.label ?? "");
  return (
    <View class="gap-8">
      <Section title="放在页面里">
        <Command testID="inline" items={commands} onSelect={({ id }) => run(id)} class="max-w-sm border border-border" />
        <Text class="text-sm text-muted-foreground">{chosen() ? `执行了：${chosen()}` : "还没有执行命令"}</Text>
      </Section>
      <Section title="放在对话框里">
        <Row>
          <Button variant="outline" testID="open" hasPopup onPress={() => open.set(true)}>
            打开命令面板
          </Button>
          <Kbd>{keymap.label("mod+k")}</Kbd>
        </Row>
        <CommandDialog
          testID="dialog"
          items={commands}
          open={open()}
          onOpenChange={(event) => open.set(event.open)}
          onSelect={({ id }) => run(id)}
        />
      </Section>
      <Section title="当前选中的项，不带搜索框">
        <Command
          testID="themes"
          searchable={false}
          accessibilityLabel="外观"
          items={themes.map((t) => ({ ...t, checked: t.id === theme() }))}
          onSelect={({ id }) => theme.set(id)}
          class="max-w-sm border border-border"
        />
      </Section>
      <Section title="没有结果">
        <Command
          testID="empty"
          items={commands}
          defaultQuery="天气"
          empty="没有找到这个命令"
          class="max-w-sm border border-border"
        />
      </Section>
    </View>
  );
}

export const commandPage: GalleryPage = {
  id: "command",
  title: "命令面板 Command",
  description: "搜索并执行命令。",
  Showcase: LauncherScene,
  Content: Commands,
};
