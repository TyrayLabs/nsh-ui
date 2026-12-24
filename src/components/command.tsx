import { platform, split, Text, View } from "nsh";
import { Command as BaseCommand, type CommandEntry, type CommandItem as BaseCommandItem, type CommandProps as BaseCommandProps, Dialog } from "nsh/base";
import type { IconName } from "../icons";
import { backdrop } from "../lib/look";
import { emptyText } from "../lib/picker";
import { Icon } from "./icon";

/** 一条命令。在 nsh/base 的 `CommandItem` 上多了图标。 */
export interface CommandItem extends BaseCommandItem {
  /** 名字前的图标。 */
  icon?: IconName;
}

export interface CommandProps extends Omit<BaseCommandProps, "items" | "empty"> {
  /** 命令，按顺序。`group` 相同的相邻命令归为一组。 */
  items: CommandItem[];
  /** 没有匹配时显示的文字，默认“没有找到”。 */
  empty?: string;
}

/** 一行：图标、名字，右边是快捷键或对勾。 */
function CommandRow(props: { entry: CommandEntry; icon?: IconName }) {
  return (
    <View class="flex-1 flex-row items-center gap-2">
      <If when={props.icon}>{(icon) => <Icon name={icon()} class="size-4 tint-foreground" />}</If>
      <Text class="flex-1 truncate">{props.entry.label}</Text>
      <If
        when={props.entry.shortcutLabel}
        else={<Icon name="check" class="size-4 tint-foreground opacity-0 group-checked:opacity-100" />}
      >
        {(keys) => (
          <Text class="text-xs tracking-widest text-muted-foreground group-focus:text-foreground">{keys()}</Text>
        )}
      </If>
    </View>
  );
}

/**
 * 命令面板：一个搜索框，下面是按输入筛选的命令。直接放在页面里用。
 * 行为来自 nsh/base 的 `Command`，其余属性原样传给它。
 */
export function Command(props: CommandProps) {
  const [own, rest] = split(props, ["class", "empty"]);
  return (
    <BaseCommand
      placeholder="输入命令或搜索"
      accessibilityLabel="命令"
      searchBarClass="mx-1 mt-1 min-h-8 flex-row items-center gap-1.5 rounded-lg border border-input/30 bg-input/30 px-2"
      searchPrefix={<Icon name="search" class="size-4 tint-foreground opacity-50" />}
      searchClass="flex-1 text-sm text-foreground placeholder:text-muted-foreground"
      listClass="max-h-72 p-1"
      groupClass="px-2 py-1.5 text-xs font-medium text-muted-foreground"
      separatorClass="-mx-1 my-1 h-px bg-border"
      itemClass={`group flex-row items-center rounded-sm px-2 py-1.5 text-sm text-foreground select-none focus:bg-muted disabled:opacity-50 ${platform.desktop ? "" : "min-h-11"}`}
      renderItem={(entry) => (
        <CommandRow entry={entry} icon={props.items.find((item) => item.id === entry.id)?.icon} />
      )}
      {...rest}
      class={`overflow-hidden rounded-xl bg-popover p-1 text-popover-foreground ${own.class ?? ""}`}
      empty={emptyText(own.empty ?? "没有找到")}
    />
  );
}

export interface CommandDialogProps extends CommandProps {
  /** 是否打开，由应用控制。 */
  open: boolean;
  /** 打开状态要变：选了命令、按 Esc、点遮罩。在这里更新 `open`。 */
  onOpenChange: (event: { open: boolean }) => void;
  /** 读屏软件念的标题，默认“命令面板”。 */
  title?: string;
  /** 读屏软件念的说明，默认“搜索要执行的命令”。 */
  description?: string;
}

/**
 * 放在对话框里的命令面板。快捷键由应用绑定：`keymap.bind("mod+k", …)`。
 * 选中命令后先关闭，再触发 `onSelect`。
 */
export function CommandDialog(props: CommandDialogProps) {
  const [own, rest] = split(props, ["open", "onOpenChange", "title", "description", "onSelect", "onCancel"]);
  const close = () => own.onOpenChange({ open: false });
  return (
    <Dialog
      open={own.open}
      animation="fade"
      onOpenChange={close}
      accessibilityLabel={own.title ?? "命令面板"}
      accessibilityDescription={own.description ?? "搜索要执行的命令"}
      backdropClass={backdrop}
      class={`absolute inset-x-4 mx-auto max-w-sm rounded-xl ring-1 ring-foreground/10 ${platform.desktop ? "top-1/3" : "top-4 mt-[env(safe-area-inset-top)]"}`}
    >
      <Command
        autoFocus
        {...rest}
        onCancel={() => {
          own.onCancel?.();
          close();
        }}
        onSelect={(event) => {
          close();
          own.onSelect?.(event);
        }}
      />
    </Dialog>
  );
}
