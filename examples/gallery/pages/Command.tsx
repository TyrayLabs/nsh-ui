import { keymap, signal, Text, View } from "nsh";
import { Button, Command, CommandDialog, type CommandItem, Kbd } from "nsh-ui";
import { type GalleryPage, Row, Section } from "./section";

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
  Content: Commands,
};
