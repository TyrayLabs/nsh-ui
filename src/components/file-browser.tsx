import { computed, effect, type JSX, keymap, type Modifiers, platform, Scroll, signal, Text, untracked, View } from "nsh";
import { Tree, type TreeRef } from "nsh/base";
import type { IconName } from "../icons";
import {
  crumbs,
  dateText,
  type FileEntry,
  fileIcon,
  type FileSortKey,
  freeName,
  isFolder,
  joinPath,
  modeText,
  parentOf,
  problemOf,
  sizeText,
  sortFiles,
  within,
} from "../lib/files";
import { field } from "../lib/look";
import { RenameField } from "../lib/rename";
import { ownValue } from "../lib/value";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "./alert-dialog";
import { Button } from "./button";
import { Checkbox } from "./checkbox";
import { ContextMenu, ContextMenuItem, ContextMenuSeparator, ContextMenuShortcut } from "./context-menu";
import { Dialog, DialogClose, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "./dialog";
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuItem, DropdownMenuSeparator } from "./dropdown-menu";
import { FileTree, type FileTreeRef } from "./file-tree";
import { Icon } from "./icon";
import { Input, TextControl } from "./input";
import { Skeleton } from "./skeleton";
import { Spinner } from "./spinner";
import { Tooltip } from "./tooltip";

/** 怎么读写一个位置的文件，由应用实现：SFTP、本地磁盘、对象存储都行。没写的功能，界面上就没有。 */
export interface FileSource {
  /** 一个文件夹里直接有哪些。 */
  list: (folder: string) => Promise<FileEntry[]>;
  /** 改名，也用来在同一个位置里移动。 */
  rename?: (from: string, to: string) => Promise<unknown>;
  /** 删除，文件夹连同里面的内容。组件已经问过用户了。 */
  remove?: (paths: string[]) => Promise<unknown>;
  makeFolder?: (path: string) => Promise<unknown>;
  /** 改权限，`mode` 例如 `0o644`。 */
  setMode?: (paths: string[], mode: number) => Promise<unknown>;
}

/** 拖着的文件，从哪个浏览器来。 */
interface Dragged {
  browser: string;
  entries: FileEntry[];
}

export interface FileBrowserRef {
  /** 重新取当前文件夹。 */
  reload: () => void;
  /** 打开一个文件夹。 */
  open: (folder: string) => void;
  /** 当前文件夹。 */
  folder: () => string;
}

export interface FileBrowserProps {
  source: FileSource;
  /** 这个位置的名字，例如“本地”“web-01”。读屏软件也念它，同一个页面里不要重复。 */
  name: string;
  icon?: IconName;
  /** 当前文件夹。不写时组件自己保存。 */
  folder?: string;
  defaultFolder?: string;
  onFolderChange?: (event: { folder: string }) => void;
  /** 双击文件，或选中后按回车。 */
  onOpen?: (entry: FileEntry) => void;
  onSelectionChange?: (event: { selected: FileEntry[] }) => void;
  /** 左边显示文件夹的树，默认不显示。宽度不够时自动收起。 */
  tree?: boolean;
  /** 一开始就显示 `.` 开头的文件，默认不显示。 */
  defaultShowHidden?: boolean;
  /** 从另一个 `FileBrowser` 拖过来的文件，放在了 `folder` 里。写了才接收。 */
  onReceive?: (event: { entries: FileEntry[]; from: string; folder: string }) => void;
  /** 从桌面拖进来的文件，放在了 `folder` 里。写了才接收。 */
  onFileDrop?: (event: { uris: string[]; folder: string }) => void;
  /** 工具栏右边另外加的按钮，拿到选中的文件。 */
  actions?: (selected: FileEntry[]) => JSX.Element;
  /** 右键菜单最上面另外加的几行。 */
  menu?: (selected: FileEntry[]) => JSX.Element;
  ref?: (browser: FileBrowserRef) => void;
  /** 追加的 class。要给高度，例如 `h-96` 或 `flex-1`。 */
  class?: string;
  testID?: string;
}

const columns: { key: FileSortKey; title: string; class: string }[] = [
  { key: "size", title: "大小", class: "w-18 text-right @max-2xs/files:hidden" },
  { key: "modified", title: "修改时间", class: "w-26 @max-md/files:hidden" },
  { key: "mode", title: "权限", class: "w-22 @max-lg/files:hidden" },
];

/** 工具栏上的图标按钮，指着时写出名字。 */
export function ToolButton(props: { icon: IconName; label: string; disabled?: boolean; pressed?: boolean; onPress: () => void; testID?: string }) {
  return (
    <Tooltip
      trigger={
        <Button
          testID={props.testID}
          variant="ghost"
          size="icon-sm"
          disabled={props.disabled}
          accessibilityLabel={props.label}
          accessibilityState={props.pressed === undefined ? undefined : { selected: props.pressed }}
          onPress={() => props.onPress()}
          class={props.pressed ? "bg-muted" : ""}
        >
          <Icon name={props.icon} />
        </Button>
      }
    >
      {props.label}
    </Tooltip>
  );
}

/** 列表的地方没有列表时：为什么，能做什么。比 `Empty` 紧凑；地方再小也不会盖住别处，放不下就滚动。 */
export function Notice(props: { icon: IconName; title: string; detail?: string; children?: JSX.Element }) {
  return (
    <Scroll class="flex-1" contentClass="grow justify-center p-3">
      <View class="items-center gap-3">
        <View class="max-w-sm items-center gap-1">
          <View class="mb-1 size-8 items-center justify-center rounded-lg bg-muted">
            <Icon name={props.icon} />
          </View>
          <Text class="text-center text-sm font-medium text-foreground">{props.title}</Text>
          <If when={props.detail}>
            <Text class="text-center text-sm text-muted-foreground">{props.detail}</Text>
          </If>
        </View>
        <View class="flex-row flex-wrap justify-center gap-2">{props.children}</View>
      </View>
    </Scroll>
  );
}

/** 文件浏览：看一个位置里的文件，能多选、排序、改名、删除、改权限，也能和另一个 `FileBrowser` 互相拖。 */
export function FileBrowser(props: FileBrowserProps) {
  const [folder, keepFolder] = ownValue(() => props.folder, props.defaultFolder ?? "/");
  const entries = signal<FileEntry[]>([]);
  const state = signal<"loading" | "ready" | "failed">("loading");
  /** 已经画出来的是哪个文件夹的内容。 */
  const shownFolder = signal<string | undefined>(undefined);
  const problem = signal("");
  let list: TreeRef | undefined;
  let side: FileTreeRef | undefined;

  // 取内容。来不及回来的旧请求不算数。
  let turn = 0;
  const fetch = async (path: string, then?: () => void) => {
    const mine = ++turn;
    state.set("loading");
    try {
      const found = await untracked(() => props.source).list(path);
      if (mine !== turn) return;
      entries.set(found);
      shownFolder.set(path);
      const still = new Set(found.map((entry) => entry.path));
      pick(new Set([...untracked(picked)].filter((each) => still.has(each))));
      state.set("ready");
      then?.();
    } catch (error) {
      if (mine !== turn) return;
      problem.set(problemOf(error));
      state.set("failed");
    }
  };
  effect(() => {
    void props.source;
    const path = folder();
    untracked(() => void fetch(path));
  });
  const reload = (then?: () => void) => {
    side?.reload();
    return fetch(untracked(folder), then);
  };

  // 左边的树展开着哪些。一开始展开到当前文件夹，包括它自己；之后走到哪里，就把上级展开。
  // 换位置时不展开文件夹自己：在树里点一个展开着的，是要收起它。
  const unfolded = signal(crumbs(untracked(folder)).map((crumb) => crumb.path));
  let top = untracked(unfolded)[0];
  effect(() => {
    const path = folder();
    untracked(() => {
      const all = crumbs(path).map((crumb) => crumb.path);
      // 换到另一个盘时，树是新的，和一开始一样。
      const need = (all[0] === top ? all.slice(0, -1) : all).filter((each) => !unfolded().includes(each));
      top = all[0];
      if (need.length) unfolded.update((open) => [...open, ...need]);
      side?.reveal(path);
    });
  });

  // 前进和后退。
  const past = signal<string[]>([]);
  const future = signal<string[]>([]);
  const show = (path: string) => {
    picked.set(new Set());
    cursor.set(null);
    word.set("");
    keepFolder(path);
    props.onFolderChange?.({ folder: path });
  };
  const go = (path: string) => {
    if (path === folder()) return void reload();
    past.update((all) => [...all, folder()]);
    future.set([]);
    show(path);
  };
  const back = () => {
    const to = past().at(-1);
    if (to === undefined) return;
    past.update((all) => all.slice(0, -1));
    future.update((all) => [folder(), ...all]);
    show(to);
  };
  const forward = () => {
    const [to, ...rest] = future();
    if (to === undefined) return;
    past.update((all) => [...all, folder()]);
    future.set(rest);
    show(to);
  };
  const up = () => {
    const from = folder();
    const to = parentOf(from);
    if (to !== undefined) go(to);
  };

  // 排序和筛选。
  const sort = signal<{ key: FileSortKey; descending: boolean }>({ key: "name", descending: false });
  const hidden = signal(props.defaultShowHidden ?? false);
  const searching = signal(false);
  const word = signal("");
  const visible = computed(() => {
    const text = word().trim().toLowerCase();
    return sortFiles(
      entries().filter((entry) => (hidden() || !entry.name.startsWith(".")) && (!text || entry.name.toLowerCase().includes(text))),
      sort().key,
      sort().descending,
    );
  });
  const byPath = computed(() => new Map(visible().map((entry) => [entry.path, entry])));
  const names = () => entries().map((entry) => entry.name);

  // 选中：`cursor` 是键盘走到的那一行，`picked` 是选中的全部，`anchor` 是按住 Shift 时从哪一行算起。
  const cursor = signal<string | null>(null);
  const picked = signal<ReadonlySet<string>>(new Set());
  let anchor: string | null = null;
  /** 按下之前的样子：选了哪些，从哪一行算起。 */
  let before: { picked: ReadonlySet<string>; anchor: string | null } | undefined;
  const selected = computed(() => visible().filter((entry) => picked().has(entry.path)));
  const pick = (next: Set<string>) => {
    picked.set(next);
    props.onSelectionChange?.({ selected: untracked(visible).filter((entry) => next.has(entry.path)) });
  };
  const range = (from: string | null, to: string) => {
    const paths = visible().map((entry) => entry.path);
    const [a, b] = [Math.max(0, paths.indexOf(from ?? to)), paths.indexOf(to)];
    return new Set(paths.slice(Math.min(a, b), Math.max(a, b) + 1));
  };
  const alone = (path: string) => {
    cursor.set(path);
    anchor = path;
    pick(new Set([path]));
  };
  // 树的按下事件不带修饰键，用鼠标最近一次报告的。松开时也报告一次，正好在按下的事件之前。
  let keys = { shift: false, many: false };
  const hold = (modifiers: Modifiers) => {
    keys = { shift: modifiers.shift, many: platform.os === "macos" ? modifiers.platform : modifiers.control };
  };
  const press = (path: string, was: { picked: ReadonlySet<string>; anchor: string | null }) => {
    cursor.set(path);
    anchor = was.anchor;
    if (keys.shift) pick(range(anchor, path));
    else if (keys.many) {
      const next = new Set(was.picked);
      if (!next.delete(path)) next.add(path);
      anchor = path;
      pick(next);
    } else alone(path);
  };
  const extend = (by: 1 | -1) => {
    const paths = visible().map((entry) => entry.path);
    const next = paths[Math.min(paths.length - 1, Math.max(0, paths.indexOf(cursor() ?? paths[0]) + by))];
    if (next === undefined) return;
    anchor ??= cursor() ?? next;
    cursor.set(next);
    pick(range(anchor, next));
  };

  // 要做的事。失败时在底部写一句，不打断。
  const busy = signal(false);
  const failure = signal<string | undefined>(undefined);
  const run = async (work: () => Promise<unknown>, then?: () => void) => {
    busy.set(true);
    failure.set(undefined);
    try {
      await work();
    } catch (error) {
      failure.set(problemOf(error));
    } finally {
      busy.set(false);
      await reload(then);
    }
  };
  const editing = signal<string | undefined>(undefined);
  const rename = (entry: FileEntry, name: string) => {
    const to = joinPath(folder(), name);
    void run(
      () => props.source.rename!(entry.path, to),
      () => byPath().has(to) && alone(to),
    );
  };
  const newFolder = () => {
    const path = joinPath(folder(), freeName("新建文件夹", names()));
    void run(
      () => props.source.makeFolder!(path),
      () => {
        if (!byPath().has(path)) return;
        alone(path);
        list?.revealItem(path);
        if (props.source.rename) editing.set(path);
      },
    );
  };
  const moveInto = (items: FileEntry[], to: string) =>
    void run(async () => {
      for (const item of items) await props.source.rename!(item.path, joinPath(to, item.name));
    });
  const doomed = signal<FileEntry[]>([]);
  const modes = signal<FileEntry[]>([]);
  const open = (entry: FileEntry) => (isFolder(entry) ? go(entry.path) : props.onOpen?.(entry));

  props.ref?.({ reload: () => void reload(), open: go, folder: () => untracked(folder) });

  // 快捷键，焦点在列表上时有效。
  const focused = signal(false);
  effect(() => {
    if (!focused() || editing()) return;
    const mine = { forFocus: true, overFocused: true } as const;
    keymap.bind(
      {
        "shift+down": () => extend(1),
        "shift+up": () => extend(-1),
        "mod+a": () => pick(new Set(visible().map((entry) => entry.path))),
        backspace: up,
        "alt+left": back,
        "alt+right": forward,
        f5: () => void reload(),
      },
      mine,
    );
    if (selected().length === 0) return;
    if (props.source.rename) keymap.bind("f2", () => cursor() && editing.set(cursor()!), mine);
    if (props.source.remove) keymap.bind({ delete: () => doomed.set(selected()), "mod+backspace": () => doomed.set(selected()) }, mine);
  });

  /** 拖过来的东西能不能放进这个文件夹。 */
  const accepts = (to: string) => (value: unknown) => {
    const dragged = value as Dragged | undefined;
    if (!dragged?.entries) return false;
    if (dragged.browser !== props.name) return !!props.onReceive;
    return !!props.source.rename && dragged.entries.every((entry) => !within(to, entry.path) && parentOf(entry.path) !== to);
  };
  const receive = (to: string) => (event: { value: unknown }) => {
    const { browser, entries: items } = event.value as Dragged;
    if (browser === props.name) moveInto(items, to);
    else props.onReceive?.({ entries: items, from: browser, folder: to });
  };

  const total = () => visible().reduce((all, entry) => all + (entry.size ?? 0), 0);
  const chosen = () => selected().reduce((all, entry) => all + (entry.size ?? 0), 0);

  return (
    <View
      testID={props.testID}
      role="group"
      accessible={false}
      accessibilityLabel={props.name}
      class={`@container/files min-h-0 min-w-0 bg-background ${props.class ?? ""}`}
      onMouseMove={({ modifiers }) => hold(modifiers)}
      onMouseUp={({ modifiers }) => hold(modifiers)}
    >
      <View class="gap-1.5 border-b border-border p-2">
        <View class="flex-row items-center gap-1">
          <If when={props.icon}>{(icon) => <Icon name={icon()} class="ml-1 tint-muted-foreground" />}</If>
          <Text class="min-w-0 flex-1 truncate px-1 text-sm font-medium text-foreground">{props.name}</Text>
          {props.actions?.(selected())}
        </View>
        <View class="flex-row items-center gap-0.5">
          <ToolButton icon="arrow-left" label="后退" disabled={!past().length} onPress={back} />
          <ToolButton icon="arrow-right" label="前进" disabled={!future().length} onPress={forward} />
          <ToolButton icon="arrow-up" label="上一级" disabled={parentOf(folder()) === undefined} onPress={up} />
          <PathBar folder={folder()} name={props.name} onGo={go} />
          <ToolButton icon="refresh-cw" label="刷新" onPress={() => void reload()} />
          <If when={props.source.makeFolder}>
            <ToolButton icon="folder-plus" label="新建文件夹" disabled={state() !== "ready"} onPress={newFolder} />
          </If>
          <DropdownMenu
            popupClass="w-48"
            trigger={
              <Button variant="ghost" size="icon-sm" accessibilityLabel={`${props.name}：更多`}>
                <Icon name="ellipsis" />
              </Button>
            }
          >
            <DropdownMenuItem onSelect={() => searching.set(true)}>
              <Icon name="search" />
              在这里查找
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => pick(new Set(visible().map((entry) => entry.path)))}>
              <Icon name="list" />
              全选
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuCheckboxItem checked={hidden()} onChange={({ checked }) => hidden.set(checked)}>
              <Icon name="eye" />
              显示隐藏的文件
            </DropdownMenuCheckboxItem>
          </DropdownMenu>
        </View>
        <If when={searching()}>
          <View class="flex-row items-center gap-1">
            <Input
              autoFocus
              accessibilityLabel={`在${props.name}查找`}
              placeholder="按名字查找"
              value={word()}
              onChange={(event) => word.set(event.value)}
              class="min-h-7 flex-1"
            />
            <ToolButton
              icon="x"
              label="关闭查找"
              onPress={() => {
                word.set("");
                searching.set(false);
              }}
            />
          </View>
        </If>
      </View>

      <View class="min-h-0 flex-1 flex-row">
        <If when={props.tree}>
          <View class="w-48 border-r border-border bg-muted/30 @max-xl/files:hidden">
            <FileTree
              testID={props.testID && `${props.testID}-tree`}
              class="flex-1"
              accessibilityLabel={`${props.name}的文件夹`}
              foldersOnly
              items={[{ path: crumbs(folder())[0].path, name: crumbs(folder())[0].name, kind: "folder" }]}
              load={(node) => props.source.list(node.path)}
              expanded={unfolded()}
              onExpandedChange={(event) => unfolded.set(event.expanded)}
              selected={folder()}
              onSelectedChange={(event) => event.selected !== folder() && go(event.selected)}
              ref={(tree) => {
                side = tree;
                tree.reveal(untracked(folder));
              }}
            />
          </View>
        </If>
        <View class="min-w-0 flex-1">
          {/* 没有列表时不留表头，把地方让给说明。 */}
          <If when={state() !== "failed"}>
            <View class="h-8 flex-row items-center gap-3 border-b border-border pr-3 pl-9">
              <Title name="名字" by="name" class="flex-1" />
              {columns.map((column) => (
                <Title name={column.title} by={column.key} class={column.class} />
              ))}
            </View>
          </If>
          {/* 右键点在某一行上时，只弹出那一行自己的菜单。 */}
          <ContextMenu
            class="min-h-0 flex-1"
            popupClass="w-44"
            onOpenChange={(event) => event.open && picked().size > 0 && pick(new Set())}
            trigger={<Area />}
          >
            <ContextMenuItem onSelect={() => void reload()}>
              <Icon name="refresh-cw" />
              刷新
              <ContextMenuShortcut>F5</ContextMenuShortcut>
            </ContextMenuItem>
            <If when={props.source.makeFolder}>
              <ContextMenuItem disabled={state() !== "ready"} onSelect={newFolder}>
                <Icon name="folder-plus" />
                新建文件夹
              </ContextMenuItem>
            </If>
          </ContextMenu>
        </View>
      </View>

      <If when={state() !== "failed" || failure()}>
        <View class="min-h-7 flex-row items-center gap-2 border-t border-border px-3 py-1">
          <If
            when={failure()}
            else={
              <Text class="min-w-0 flex-1 truncate text-xs text-muted-foreground tabular-nums">
                {selected().length
                  ? `已选 ${selected().length} 项${chosen() ? `，${sizeText(chosen())}` : ""}`
                  : `${visible().length} 项${total() ? `，${sizeText(total())}` : ""}`}
              </Text>
            }
          >
            <Text role="alert" class="min-w-0 flex-1 truncate text-xs text-destructive">
              {failure()}
            </Text>
            <ToolButton icon="x" label="关闭提示" onPress={() => failure.set(undefined)} />
          </If>
          <If when={busy() || (state() === "loading" && shownFolder() !== undefined)}>
            <Spinner class="size-3.5 tint-muted-foreground" />
          </If>
        </View>
      </If>

      <AlertDialog open={doomed().length > 0} onOpenChange={(event) => !event.open && doomed.set([])}>
        <AlertDialogHeader>
          <AlertDialogTitle>{doomed().length === 1 ? `删除“${doomed()[0]?.name}”？` : `删除这 ${doomed().length} 项？`}</AlertDialogTitle>
          <AlertDialogDescription>
            {`${doomed().length > 1 ? `${doomed().slice(0, 3).map((entry) => entry.name).join("、")}${doomed().length > 3 ? " 等" : ""}。` : ""}${doomed().some(isFolder) ? "文件夹里的内容也会一起删除。" : ""}删除后不能恢复。`}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>取消</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            onPress={() => {
              const paths = doomed().map((entry) => entry.path);
              void run(() => props.source.remove!(paths));
            }}
          >
            删除
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialog>
      <ModeDialog entries={modes()} onClose={() => modes.set([])} onSave={(mode) => void run(() => props.source.setMode!(modes().map((entry) => entry.path), mode))} />
    </View>
  );

  /** 一列的标题，按一下排序，再按反过来。 */
  function Title(own: { name: string; by: FileSortKey; class: string }) {
    const on = () => sort().key === own.by;
    return (
      <View
        role="button"
        accessibilityLabel={`按${own.name}排序${on() ? (sort().descending ? "，现在从大到小" : "，现在从小到大") : ""}`}
        onPress={() => sort.set({ key: own.by, descending: on() && !sort().descending })}
        class={`min-w-0 flex-row items-center gap-1 rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50 ${own.class.includes("text-right") ? "justify-end" : ""} ${own.class}`}
      >
        <Text class={`text-xs ${on() ? "font-medium text-foreground" : "text-muted-foreground"}`}>{own.name}</Text>
        <If when={on()}>
          <Icon name={sort().descending ? "chevron-down" : "chevron-up"} class="size-3 tint-foreground" />
        </If>
      </View>
    );
  }

  /** 表头下面的整块地方：列表，或者打不开的原因。 */
  function Area() {
    return (
      <View
        testID={props.testID && `${props.testID}-list`}
        class="group/area min-h-0 flex-1 data-drag-over:bg-accent/50 data-drag-over:inset-ring-2 data-drag-over:inset-ring-ring/50"
        canDrop={accepts(folder())}
        onDrop={receive(folder())}
        onFileDrop={props.onFileDrop ? (event) => props.onFileDrop?.({ uris: event.uris, folder: folder() }) : undefined}
        onFocusIn={() => focused.set(true)}
        onFocusOut={() => focused.set(false)}
      >
        <If when={state() === "failed"} else={<Content />}>
          <Notice icon="circle-alert" title="打不开这个文件夹" detail={problem()}>
            <If when={past().length}>
              <Button variant="outline" size="sm" onPress={back}>
                返回
              </Button>
            </If>
            <Button size="sm" onPress={() => void reload()}>
              重试
            </Button>
          </Notice>
        </If>
      </View>
    );
  }

  function Content() {
    return (
      <If
        when={shownFolder() !== undefined}
        else={
          <View class="gap-3 p-3">
            {["w-40", "w-52", "w-32", "w-44", "w-36"].map((width) => (
              <View class="flex-row items-center gap-2">
                <Skeleton class="size-4" />
                <Skeleton class={`h-3.5 ${width}`} />
              </View>
            ))}
          </View>
        }
      >
        <Tree
          ref={(node) => (list = node)}
          class={`flex-1 transition-opacity motion-reduce:transition-none ${state() === "loading" && shownFolder() !== folder() ? "opacity-40" : ""}`}
          listClass="p-1"
          accessibilityLabel={`${props.name}：${folder()}`}
          items={visible().map((entry) => ({ id: entry.path, label: entry.name }))}
          selected={cursor()}
          onSelectedChange={({ selected: path }) => {
            // 按下时也会先来这里，记住之前选了哪些，等按下的事件再算。
            before = { picked: picked(), anchor };
            alone(path);
          }}
          onItemPress={({ id, clicks }) => {
            const was = before ?? { picked: picked(), anchor };
            before = undefined;
            if (clicks < 2) press(id, was);
          }}
          onAction={({ id }) => {
            const entry = byPath().get(id);
            if (entry && !editing()) open(entry);
          }}
          itemClass="group h-8 rounded-md hover:bg-accent focus-visible:inset-ring-2 focus-visible:inset-ring-ring/50 pointer-coarse:h-11"
          renderItem={(entry) => <Row path={entry.id} />}
          empty={
            <View class="items-center gap-1 p-8">
              <Icon name="folder-open" class="size-6 tint-muted-foreground" />
              <Text class="text-sm text-muted-foreground">{word() ? `没有找到“${word()}”` : "这个文件夹是空的"}</Text>
            </View>
          }
        />
      </If>
    );
  }

  function Row(own: { path: string }) {
    // 同一行会留着用，内容按路径重新找；刚被删掉、还没收走的一瞬间用最后一次的样子。
    let last = untracked(byPath).get(own.path) ?? { path: own.path, name: "", kind: "file" as const };
    const entry = () => (last = byPath().get(own.path) ?? last);
    const on = () => picked().has(own.path);
    /** 拖选中的其中一个，就是拖全部。 */
    const carried = () => (on() ? selected() : [entry()]);
    const line = () => (
      <View
        testID={props.testID && `${props.testID}:${own.path}`}
        dragValue={{ browser: props.name, entries: carried() }}
        dragPreview={
          <View class="flex-row items-center gap-1.5 rounded-md border border-border bg-popover px-2 py-1 shadow-md">
            <Icon name={fileIcon(entry())} class="tint-muted-foreground" />
            <Text class="text-sm text-popover-foreground">{carried().length > 1 ? `${carried().length} 项` : entry().name}</Text>
          </View>
        }
        canDrop={(value) => isFolder(untracked(entry)) && accepts(own.path)(value)}
        onDrop={isFolder(untracked(entry)) ? receive(own.path) : undefined}
        class={`h-8 flex-1 flex-row items-center gap-3 rounded-md pr-2 pl-2 pointer-coarse:h-11 data-dragging:opacity-40 data-drag-over:inset-ring-2 data-drag-over:inset-ring-ring ${on() ? "bg-primary/10" : ""}`}
      >
        <View class="min-w-0 flex-1 flex-row items-center gap-2">
          <Icon name={fileIcon(entry())} class={isFolder(entry()) ? "tint-foreground" : "tint-muted-foreground"} />
          <If when={editing() === own.path} else={<Text class="min-w-0 shrink truncate text-sm text-foreground">{entry().name}</Text>}>
            <RenameField
              name={untracked(entry).name}
              others={untracked(names).filter((name) => name !== untracked(entry).name)}
              onDone={(name) => {
                editing.set(undefined);
                if (name) rename(entry(), name);
              }}
            />
          </If>
        </View>
        {columns.map((column) => (
          <Text class={`truncate text-xs text-muted-foreground tabular-nums ${column.key === "mode" ? "font-mono" : ""} ${column.class}`}>
            {column.key === "size" ? (isFolder(entry()) ? "–" : sizeText(entry().size)) : column.key === "modified" ? dateText(entry().modified) : modeText(entry().mode)}
          </Text>
        ))}
      </View>
    );
    return (
      <ContextMenu class="flex-1" popupClass="w-48" onOpenChange={(event) => event.open && !on() && alone(own.path)} trigger={line()}>
        <ContextMenuItem onSelect={() => open(entry())} disabled={!isFolder(entry()) && !props.onOpen}>
          <Icon name={isFolder(entry()) ? "folder-open" : "external-link"} />
          打开
        </ContextMenuItem>
        {props.menu?.(selected())}
        <If when={props.source.rename || props.source.setMode || props.source.remove}>
          <ContextMenuSeparator />
        </If>
        <If when={props.source.rename}>
          <ContextMenuItem disabled={selected().length > 1} onSelect={() => editing.set(own.path)}>
            <Icon name="pencil" />
            改名
            <ContextMenuShortcut>F2</ContextMenuShortcut>
          </ContextMenuItem>
        </If>
        <If when={props.source.setMode}>
          <ContextMenuItem onSelect={() => modes.set(selected())}>
            <Icon name="key-round" />
            权限
          </ContextMenuItem>
        </If>
        <If when={props.source.remove}>
          <ContextMenuItem variant="destructive" onSelect={() => doomed.set(selected())}>
            <Icon name="trash-2" />
            {selected().length > 1 ? `删除 ${selected().length} 项` : "删除"}
          </ContextMenuItem>
        </If>
      </ContextMenu>
    );
  }
}

/** 路径栏：点一级跳过去，点空的地方直接输入。 */
function PathBar(props: { folder: string; name: string; onGo: (path: string) => void }) {
  const typing = signal(false);
  const text = signal("");
  const all = () => crumbs(props.folder);
  /** 太深时，中间的几级收进“…”。 */
  const hidden = () => (all().length > 4 ? all().slice(1, -2) : []);
  const shown = () => all().slice(hidden().length ? -2 : 1);
  const close = () => typing.set(false);
  effect(() => {
    if (typing()) keymap.bind("escape", close, { when: "always", forFocus: true, overFocused: true });
  });
  const crumb = (name: string, path: string, last: boolean) => (
    <Button variant="ghost" size="xs" accessibilityLabel={`打开 ${path}`} onPress={() => props.onGo(path)} class={`min-w-0 shrink px-1.5 ${last ? "" : "font-normal"}`}>
      <Text class={`min-w-0 truncate text-xs ${last ? "font-medium text-foreground" : "text-muted-foreground"}`}>{name}</Text>
    </Button>
  );
  const slash = () => <Icon name="chevron-right" class="size-3 tint-muted-foreground" />;
  return (
    <If
      when={typing()}
      else={
        <View
          role="button"
          accessibilityLabel={`${props.name}的路径，按下后输入`}
          onPress={() => {
            text.set(props.folder);
            typing.set(true);
          }}
          class="mx-1 h-7 min-w-0 flex-1 flex-row items-center overflow-hidden rounded-md border border-border px-0.5 outline-none hover:border-input focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {crumb(all()[0].name, all()[0].path, all().length === 1)}
          <If when={hidden().length}>
            {slash()}
            <DropdownMenu
              trigger={
                <Button variant="ghost" size="xs" class="px-1" accessibilityLabel="中间的几级">
                  <Icon name="ellipsis" class="size-3.5 tint-muted-foreground" />
                </Button>
              }
            >
              <Each of={hidden()} key={(one) => one.path}>
                {(one) => (
                  <DropdownMenuItem onSelect={() => props.onGo(one().path)}>
                    <Icon name="folder" />
                    {one().name}
                  </DropdownMenuItem>
                )}
              </Each>
            </DropdownMenu>
          </If>
          <Each of={shown()} key={(one) => one.path}>
            {(one, i) => (
              <>
                {slash()}
                {crumb(one().name, one().path, i() === shown().length - 1)}
              </>
            )}
          </Each>
        </View>
      }
    >
      <TextControl
        autoFocus
        selectTextOnFocus
        accessibilityLabel={`${props.name}的路径`}
        value={text()}
        onChange={(event) => text.set(event.value)}
        onSubmit={() => {
          close();
          const path = text().trim();
          if (path) props.onGo(path.length > 1 ? path.replace(/\/+$/, "") : path);
        }}
        onBlur={close}
        class={`mx-1 min-h-7 min-w-0 flex-1 px-2 py-0 font-mono text-xs ${field}`}
      />
    </If>
  );
}

const people = ["所有者", "同组", "其他人"];
const rights = ["读", "写", "执行"];

/** 改权限：勾九个格子，或者直接写三位数。 */
function ModeDialog(props: { entries: FileEntry[]; onClose: () => void; onSave: (mode: number) => void }) {
  const mode = signal(0);
  const text = signal("");
  effect(() => {
    const first = props.entries[0];
    if (!first) return;
    mode.set((first.mode ?? 0o644) & 0o777);
    text.set(untracked(mode).toString(8).padStart(3, "0"));
  });
  const set = (next: number) => {
    mode.set(next);
    text.set(next.toString(8).padStart(3, "0"));
  };
  const valid = () => /^[0-7]{3}$/.test(text());
  return (
    <Dialog open={props.entries.length > 0} onOpenChange={(event) => !event.open && props.onClose()}>
      <DialogHeader>
        <DialogTitle>权限</DialogTitle>
        <DialogDescription>{props.entries.length > 1 ? `一起改这 ${props.entries.length} 项` : (props.entries[0]?.path ?? "")}</DialogDescription>
      </DialogHeader>
      <View class="gap-1">
        <View class="flex-row pb-1">
          <View class="w-20" />
          {rights.map((name) => (
            <Text class="flex-1 text-center text-xs text-muted-foreground">{name}</Text>
          ))}
        </View>
        {people.map((who, i) => (
          <View class="h-8 flex-row items-center">
            <Text class="w-20 text-sm text-foreground">{who}</Text>
            {rights.map((name, j) => {
              const bit = 0o400 >> (i * 3 + j);
              return (
                <View class="flex-1 items-center">
                  <Checkbox accessibilityLabel={`${who}可以${name}`} checked={(mode() & bit) !== 0} onChange={() => set(mode() ^ bit)} />
                </View>
              );
            })}
          </View>
        ))}
      </View>
      <View class="flex-row items-center gap-3">
        <Text class="w-17 text-sm text-foreground">数字</Text>
        <Input
          accessibilityLabel="权限的数字"
          value={text()}
          invalid={!valid()}
          onChange={(event) => {
            text.set(event.value);
            if (/^[0-7]{3}$/.test(event.value)) mode.set(Number.parseInt(event.value, 8));
          }}
          class="w-20 font-mono"
        />
        <Text class="font-mono text-sm text-muted-foreground">{modeText(mode())}</Text>
      </View>
      <DialogFooter>
        <DialogClose>取消</DialogClose>
        <Button
          disabled={!valid()}
          onPress={() => {
            props.onSave(mode());
            props.onClose();
          }}
        >
          保存
        </Button>
      </DialogFooter>
    </Dialog>
  );
}
