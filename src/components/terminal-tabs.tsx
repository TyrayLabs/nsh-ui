import { cleanup, computed, effect, type JSX, keymap, platform, Scroll, signal, Text, untracked, View } from "nsh";
import { ResizablePanel, Tab, Tabs } from "nsh/base";
import type { IconName } from "../icons";
import { focusRing } from "../lib/look";
import { RenameField } from "../lib/rename";
import type { TerminalConnect, TerminalStatus } from "../lib/terminal";
import { Button } from "./button";
import { ContextMenu, ContextMenuItem, ContextMenuSeparator } from "./context-menu";
import { DropdownMenu, DropdownMenuItem } from "./dropdown-menu";
import { Notice, ToolButton } from "./file-browser";
import { Icon } from "./icon";
import { ResizablePanelGroup } from "./resizable";
import { StatusDot, Terminal, type TerminalRef } from "./terminal";

/** 能连的一个地方：一台服务器，或者本机的命令行。 */
export interface TerminalHost {
  id: string;
  /** 标签上的名字。同一个地方开第二个时，后面自动加数字。 */
  name: string;
  detail?: string;
  icon?: IconName;
  connect: TerminalConnect;
}

/** 一个打开着的终端。 */
export interface TerminalTab {
  id: string;
  host: string;
  name: string;
}

export interface TerminalTabsRef {
  /** 打开一个新的终端，不写时开第一个地方。 */
  open: (host?: string) => void;
  /** 现在用着的终端。 */
  current: () => TerminalRef | undefined;
}

export interface TerminalTabsProps {
  /** 能连的地方。只有一个时，按“新终端”直接打开；多个时先选。 */
  hosts: TerminalHost[];
  /** 一开始打开哪几个，写 `hosts` 里的 `id`。默认打开第一个。 */
  defaultOpen?: string[];
  /** 一开始并排显示几个，默认 1。 */
  defaultSplit?: number;
  /** 打开的终端变了，存起来下次可以接着用。 */
  onTabsChange?: (event: { tabs: TerminalTab[] }) => void;
  onStatusChange?: (event: { tab: TerminalTab; status: TerminalStatus; problem?: string }) => void;
  /** 所有终端一起用的配色、字号和背景图片，说明见 `Terminal`。 */
  defaultScheme?: string;
  defaultFontSize?: number;
  defaultBackground?: string;
  onBackgroundChange?: (event: { background: string; file?: File }) => void;
  /** 读屏软件念的名字，默认“终端”。 */
  accessibilityLabel?: string;
  ref?: (tabs: TerminalTabsRef) => void;
  /** 追加的 class。要给高度，例如 `h-120` 或 `flex-1`。 */
  class?: string;
  testID?: string;
}

/** 最多并排几个，再多每个都太窄。 */
const widest = 3;

/** 多标签终端：同时开几个，可以并排看，后台有新输出时标签上有小圆点。 */
export function TerminalTabs(props: TerminalTabsProps) {
  const label = () => props.accessibilityLabel ?? "终端";
  const hostOf = (tab: TerminalTab) => props.hosts.find((host) => host.id === tab.host);
  const terminals = new Map<string, TerminalRef>();

  let count = 0;
  /** 同名的后面加数字。 */
  const fresh = (host: TerminalHost, all: TerminalTab[]): TerminalTab => {
    const used = new Set(all.map((tab) => tab.name));
    let name = host.name;
    for (let n = 2; used.has(name); n++) name = `${host.name} ${n}`;
    return { id: `${++count}`, host: host.id, name };
  };
  const first = untracked(() => (props.defaultOpen ?? props.hosts.slice(0, 1).map((host) => host.id)).map((id) => props.hosts.find((host) => host.id === id)).filter((host) => !!host));
  const tabs = signal<TerminalTab[]>(first.reduce<TerminalTab[]>((all, host) => [...all, fresh(host, all)], []));
  const change = (next: TerminalTab[]) => {
    tabs.set(next);
    props.onTabsChange?.({ tabs: next });
  };
  /** 正显示着的，按标签的顺序并排。最后一个是正在用的。 */
  const shown = signal<string[]>(untracked(tabs).slice(0, Math.min(widest, props.defaultSplit ?? 1)).map((tab) => tab.id).reverse());
  const current = () => shown().at(-1);
  // 太窄时一次只显示正在用的那个，变宽后再并排。
  const width = signal(0);
  const narrow = () => width() > 0 && width() < 480;
  const visible = (id: string) => (narrow() ? current() === id : shown().includes(id));
  const status = signal<Record<string, TerminalStatus>>({});
  /** 不在眼前时来了新输出的。 */
  const news = signal<ReadonlySet<string>>(new Set());
  const seen = (id: string) => news().has(id) && news.update((all) => new Set([...all].filter((each) => each !== id)));
  const focus = (id: string | undefined) => id && setTimeout(() => terminals.get(id)?.focus(), 0);

  /** 换到这个标签。已经在旁边显示着的，就只把焦点移过去。 */
  const show = (id: string) => {
    shown.update((all) => (all.includes(id) ? [...all.filter((each) => each !== id), id] : [...all.slice(0, -1), id]));
    seen(id);
  };
  /** 在旁边再显示一个。 */
  const beside = (id: string) => {
    shown.update((all) => [...all.filter((each) => each !== id), id].slice(-widest));
    seen(id);
    focus(id);
  };
  const alone = () => shown.update((all) => all.slice(-1));
  const open = (id?: string) => {
    const host = props.hosts.find((each) => each.id === id) ?? props.hosts[0];
    if (!host) return;
    const tab = fresh(host, tabs());
    change([...tabs(), tab]);
    show(tab.id);
    focus(tab.id);
    return tab.id;
  };
  const close = (ids: string[]) => {
    const all = tabs();
    const left = all.filter((tab) => !ids.includes(tab.id));
    const still = shown().filter((id) => !ids.includes(id));
    if (!still.length && left.length) {
      // 关掉的是正在看的：换到它右边的，没有就左边的。
      const from = all.findIndex((tab) => tab.id === current());
      const next = all.slice(from + 1).find((tab) => left.includes(tab)) ?? left.at(-1)!;
      still.push(next.id);
      seen(next.id);
    }
    shown.set(still);
    change(left);
    for (const id of ids) terminals.delete(id);
    focus(still.at(-1));
  };
  const editing = signal<string | undefined>(undefined);
  const split = () => {
    if (shown().length > 1) return alone();
    // 旁边放下一个标签；只有一个标签时，在同一个地方再开一个。
    const now = current();
    const other = tabs().find((tab) => tab.id !== now);
    if (other) return beside(other.id);
    const only = tabs()[0];
    if (!only) return;
    const host = hostOf(only) ?? props.hosts[0];
    const tab = fresh(host, tabs());
    change([...tabs(), tab]);
    beside(tab.id);
  };
  props.ref?.({ open: (host) => void open(host), current: () => terminals.get(untracked(current) ?? "") });

  // 所有终端用同一套外观，改一个全都变。
  const scheme = signal(props.defaultScheme ?? "theme");
  const fontSize = signal(props.defaultFontSize ?? 13);
  const background = signal(props.defaultBackground ?? "");

  // 浏览器自己用着这几个快捷键，所以只在桌面上有。
  const focused = signal(false);
  effect(() => {
    if (!focused() || !platform.desktop) return;
    const mine = { when: "always", forFocus: true, overFocused: true } as const;
    const key = platform.os === "macos" ? "cmd" : "ctrl+shift";
    const go = (by: 1 | -1) => () => {
      const at = tabs().findIndex((tab) => tab.id === current());
      const next = tabs()[(at + by + tabs().length) % tabs().length];
      show(next.id);
      focus(next.id);
    };
    keymap.bind({ [`${key}+t`]: () => void open(), [`${key}+w`]: () => current() && close([current()!]), "ctrl+tab": go(1), "ctrl+shift+tab": go(-1) }, mine);
  });

  const Add = (own: { children: (press: (() => void) | undefined) => JSX.Element }) => (
    <If when={props.hosts.length > 1} else={own.children(() => void open())}>
      <DropdownMenu popupClass="w-56" trigger={own.children(undefined)}>
        <Each of={props.hosts} key={(host) => host.id}>
          {(host) => (
            <DropdownMenuItem onSelect={() => void open(host().id)}>
              <Icon name={host().icon ?? "server"} />
              <Text class="min-w-0 flex-1 truncate">{host().name}</Text>
              <If when={host().detail}>
                <Text class="max-w-28 truncate text-xs text-muted-foreground">{host().detail}</Text>
              </If>
            </DropdownMenuItem>
          )}
        </Each>
      </DropdownMenu>
    </If>
  );

  return (
    <View
      testID={props.testID}
      class={`min-h-0 w-full overflow-hidden rounded-lg border border-border bg-background ${props.class ?? ""}`}
      onLayout={({ bounds }) => width.set(bounds.size.width)}
      onFocusIn={() => focused.set(true)}
      onFocusOut={() => focused.set(false)}
    >
      <View class="min-h-10 flex-row items-center gap-1 border-b border-border bg-muted/40 pr-1.5">
        <Scroll horizontal scrollbar={false} class="min-w-0 shrink" contentClass="p-1">
          <Tabs accessibilityLabel={label()} orientation="horizontal" class="flex-row gap-1">
            <Each of={tabs()} key={(tab) => tab.id}>
              {(tab) => <Label tab={tab()} />}
            </Each>
          </Tabs>
        </Scroll>
        <Add>
          {(press) => (
            <Button variant="ghost" size="icon-sm" accessibilityLabel="新终端" testID={props.testID && `${props.testID}-new`} onPress={press}>
              <Icon name="plus" />
            </Button>
          )}
        </Add>
        <View class="flex-1" />
        <If when={!narrow()}>
          <ToolButton
            icon="columns-2"
            label={shown().length > 1 ? "不再并排" : "并排显示"}
            pressed={shown().length > 1}
            disabled={!tabs().length}
            onPress={split}
            testID={props.testID && `${props.testID}-split`}
          />
        </If>
      </View>
      <If
        when={tabs().length}
        else={
          <Notice icon="terminal" title="没有打开的终端">
            <Each of={props.hosts} key={(host) => host.id}>
              {(host) => (
                <Button variant="outline" size="sm" iconStart={<Icon name={host().icon ?? "server"} />} onPress={() => void open(host().id)}>
                  {host().name}
                </Button>
              )}
            </Each>
          </Notice>
        }
      >
        {/* 每个终端一块面板，看不见的藏起来但还在，切回来时内容不会丢。 */}
        <ResizablePanelGroup class="min-h-0 flex-1" handleAccessibilityLabel="并排终端的宽度">
          <Each of={tabs()} key={(tab) => tab.id}>
            {(tab) => (
              <ResizablePanel minSize={160} visible={visible(tab().id)}>
                <Pane tab={tab()} />
              </ResizablePanel>
            )}
          </Each>
        </ResizablePanelGroup>
      </If>
    </View>
  );

  function Label(own: { tab: TerminalTab }) {
    const id = untracked(() => own.tab.id);
    const on = () => current() === id;
    const others = () => tabs().filter((tab) => tab.id !== id);
    const line = () => (
      <View
        class={`group h-8 flex-row items-center rounded-md border pr-1 ${on() ? "border-border bg-background shadow-xs" : visible(id) ? "border-transparent bg-background/60" : "border-transparent hover:bg-accent"}`}
        onAuxClick={(event) => event.button === "middle" && close([id])}
      >
        <If
          when={editing() === id}
          else={
            <Tab
              testID={props.testID && `${props.testID}-tab-${own.tab.name}`}
              selected={on()}
              accessibilityLabel={`${own.tab.name}${news().has(id) ? "，有新输出" : ""}`}
              onPress={() => {
                show(id);
                focus(id);
              }}
              class={`h-full max-w-48 min-w-0 flex-row items-center gap-2 rounded-md border border-transparent pr-1 pl-2.5 ${focusRing}`}
            >
              <StatusDot status={status()[id] ?? "connecting"} />
              <Text class={`min-w-0 shrink truncate text-sm ${on() ? "font-medium text-foreground" : "text-muted-foreground"}`}>{own.tab.name}</Text>
              <If when={news().has(id)}>
                <View testID={props.testID && `${props.testID}-news-${own.tab.name}`} class="size-1.5 shrink-0 rounded-full bg-chart-1" />
              </If>
            </Tab>
          }
        >
          <View class="w-36 px-1">
            <RenameField
              name={untracked(() => own.tab.name)}
              others={untracked(others).map((tab) => tab.name)}
              onDone={(name) => {
                editing.set(undefined);
                if (name) change(tabs().map((tab) => (tab.id === id ? { ...tab, name } : tab)));
              }}
            />
          </View>
        </If>
        <Button variant="ghost" size="icon-xs" accessibilityLabel={`关闭 ${own.tab.name}`} onPress={() => close([id])}>
          <Icon name="x" class="size-3.5 tint-muted-foreground" />
        </Button>
      </View>
    );
    return (
      <ContextMenu popupClass="w-48" trigger={line()}>
        <ContextMenuItem onSelect={() => editing.set(id)}>
          <Icon name="pencil" />
          改名
        </ContextMenuItem>
        <ContextMenuItem onSelect={() => void open(own.tab.host)}>
          <Icon name="copy" />
          再开一个
        </ContextMenuItem>
        <ContextMenuItem disabled={narrow() || visible(id)} onSelect={() => beside(id)}>
          <Icon name="columns-2" />
          在旁边显示
        </ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem onSelect={() => close([id])}>
          <Icon name="x" />
          关闭
        </ContextMenuItem>
        <ContextMenuItem inset disabled={!others().length} onSelect={() => close(others().map((tab) => tab.id))}>
          关闭其他的
        </ContextMenuItem>
      </ContextMenu>
    );
  }

  function Pane(own: { tab: TerminalTab }) {
    const { id } = untracked(() => own.tab);
    const host = computed(() => hostOf(own.tab));
    cleanup(() => terminals.delete(id));
    const side = () => shown().length > 1 && !narrow();
    return (
      <View
        // 点到哪个，哪个就是正在用的。
        onFocusIn={() => current() !== id && shown().includes(id) && show(id)}
        class={`min-h-0 flex-1 ${side() && current() === id ? "border-t-2 border-primary" : side() ? "border-t-2 border-transparent" : ""}`}
      >
        <Terminal
          testID={props.testID && `${props.testID}-${own.tab.name}`}
          name={own.tab.name}
          connect={untracked(host)?.connect}
          bar={false}
          ref={(terminal) => terminals.set(id, terminal)}
          onStatusChange={(event) => {
            status.update((all) => ({ ...all, [id]: event.status }));
            props.onStatusChange?.({ tab: untracked(() => own.tab), ...event });
          }}
          onOutput={() => untracked(() => !visible(id) && !news().has(id) && news.update((all) => new Set(all).add(id)))}
          scheme={scheme()}
          onSchemeChange={(event) => scheme.set(event.scheme)}
          fontSize={fontSize()}
          defaultFontSize={props.defaultFontSize}
          onFontSizeChange={(event) => fontSize.set(event.fontSize)}
          background={background()}
          onBackgroundChange={(event) => {
            background.set(event.background);
            props.onBackgroundChange?.(event);
          }}
          class="flex-1"
        />
      </View>
    );
  }
}
