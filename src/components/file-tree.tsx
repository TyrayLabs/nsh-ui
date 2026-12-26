import { cleanup, computed, effect, type JSX, keymap, signal, Text, untracked, View } from "nsh";
import { Tree, type TreeEntry, type TreeItem, type TreeRef } from "nsh/base";
import { type FileEntry, fileIcon, isFolder, parentOf, problemOf, sortFiles, within } from "../lib/files";
import { RenameField } from "../lib/rename";
import { ownValue } from "../lib/value";
import { ContextMenu, ContextMenuItem, ContextMenuSeparator, ContextMenuShortcut } from "./context-menu";
import { Icon } from "./icon";
import { Spinner } from "./spinner";

/** 树上的一个文件或文件夹。 */
export interface FileNode extends FileEntry {
  /** 文件夹里的内容。不写时，展开后用 `load` 去取。 */
  children?: FileNode[];
}

/** 名字后面的小标记，例如 Git 的 M、A、D。 */
export interface FileMark {
  text: string;
  /** 读屏软件念的内容，例如“已修改”。 */
  label: string;
  /** 默认 `muted`；`destructive` 用于删除、冲突。 */
  tone?: "muted" | "destructive";
}

export interface FileTreeRef {
  /** 重新取一个文件夹的内容，不写路径时把取过的都重新取一遍。只对用 `load` 取的有用。 */
  reload: (path?: string) => void;
  /** 展开到这个文件，滚到看得见。还没取到的，取到以后再滚。 */
  reveal: (path: string) => void;
  /** 让它进入改名状态。 */
  rename: (path: string) => void;
}

export interface FileTreeProps {
  /** 最上面一层。 */
  items: FileNode[];
  /** 取一个文件夹的内容，第一次展开时调用。失败时那一行会写出原因，点一下重试。 */
  load?: (folder: FileNode) => Promise<FileNode[]>;
  /** 展开的文件夹的路径。不写时组件自己保存。 */
  expanded?: string[];
  defaultExpanded?: string[];
  onExpandedChange?: (event: { expanded: string[] }) => void;
  /** 选中的路径。不写时组件自己保存。 */
  selected?: string | null;
  defaultSelected?: string;
  onSelectedChange?: (event: { selected: string; node: FileNode }) => void;
  /** 双击文件，或选中后按回车。 */
  onOpen?: (node: FileNode) => void;
  /** 改名。写了才有改名：右键菜单，或按 F2。返回 Promise 时，做完会重新取这个文件夹。 */
  onRename?: (node: FileNode, name: string) => void | Promise<unknown>;
  /** 删除。写了才有删除：右键菜单，或按 Delete。要不要先问一句由你决定。 */
  onDelete?: (node: FileNode) => void | Promise<unknown>;
  /** 新建。写了才有新建：在文件夹上按右键。 */
  onCreate?: (folder: FileNode, name: string, kind: "file" | "folder") => void | Promise<unknown>;
  /** 拖到另一个文件夹里。写了才能拖。 */
  onMove?: (node: FileNode, folder: FileNode) => void | Promise<unknown>;
  /** 右键菜单里另外加的几行，放在最上面。 */
  menu?: (node: FileNode) => JSX.Element;
  /** 名字后面的小标记。 */
  mark?: (node: FileNode) => FileMark | undefined;
  /** 只显示名字里有这几个字的，和它们所在的文件夹。只找已经取到的内容。 */
  filter?: string;
  /** 只显示文件夹。 */
  foldersOnly?: boolean;
  /** 画出每一层的竖线，默认画。 */
  guides?: boolean;
  /** 文件夹在前、按名字排，默认是。写 `false` 就按给的顺序。 */
  sorted?: boolean;
  accessibilityLabel?: string;
  ref?: (tree: FileTreeRef) => void;
  /** 追加的 class。要给高度，例如 `h-80` 或 `flex-1`，内容在里面滚动。 */
  class?: string;
  testID?: string;
}

/** 不是真的文件的几行：正在加载、加载失败、正在新建。放在路径后面，不会和真的路径重名。 */
const LOADING = "\n加载";
const FAILED = "\n失败";
const NEW = "\n新建";

/** 每一层缩进多少。 */
const step = 16;

/** 文件树。文件再多也只画看得见的几行；方向键、输入开头几个字都能找，和系统的文件树一样。 */
export function FileTree(props: FileTreeProps) {
  let tree: TreeRef | undefined;
  const [expanded, keepExpanded] = ownValue(() => props.expanded, props.defaultExpanded ?? []);
  const [selected, keepSelected] = ownValue<string | null>(() => props.selected, props.defaultSelected ?? null);

  // 用 `load` 取到的内容，按路径存。
  const loaded = signal<Record<string, FileNode[]>>({});
  const failed = signal<Record<string, string>>({});
  const loading = new Set<string>();
  const childrenOf = (node: FileNode) => node.children ?? loaded()[node.path];
  const load = async (node: FileNode) => {
    if (!props.load || node.children || loading.has(node.path)) return;
    loading.add(node.path);
    failed.update(({ [node.path]: _, ...rest }) => rest);
    try {
      const list = await props.load(node);
      loaded.update((all) => ({ ...all, [node.path]: list }));
    } catch (error) {
      failed.update((all) => ({ ...all, [node.path]: problemOf(error) }));
    } finally {
      loading.delete(node.path);
    }
  };

  const order = (nodes: FileNode[]) => (props.sorted === false ? nodes : sortFiles(nodes));
  const word = () => (props.filter ?? "").trim().toLowerCase();
  const editing = signal<string | undefined>(undefined);
  const creating = signal<{ folder: string; kind: "file" | "folder" } | undefined>(undefined);

  /** 每个路径对应的节点，和交给 nsh 的树。 */
  const model = computed(() => {
    const byPath = new Map<string, FileNode>();
    const open: string[] = [];
    const build = (nodes: FileNode[]): TreeItem[] =>
      order(nodes).flatMap((node): TreeItem[] => {
        if (props.foldersOnly && !isFolder(node)) return [];
        byPath.set(node.path, node);
        if (!isFolder(node)) return !word() || node.name.toLowerCase().includes(word()) ? [{ id: node.path, label: node.name }] : [];
        const inside = childrenOf(node);
        const children = inside ? build(inside) : [];
        if (word()) {
          if (children.length) open.push(node.path);
          else if (!node.name.toLowerCase().includes(word())) return [];
          return [{ id: node.path, label: node.name, children, expandable: true }];
        }
        if (creating()?.folder === node.path) children.unshift({ id: node.path + NEW, label: "新建" });
        if (!inside && props.load)
          children.push(
            failed()[node.path] ? { id: node.path + FAILED, label: `${failed()[node.path]}，点这里重试` } : { id: node.path + LOADING, label: "正在加载", disabled: true },
          );
        return [{ id: node.path, label: node.name, children, expandable: true }];
      });
    const items = build(props.items);
    return { items, byPath, open };
  });
  const nodeOf = (path: string) => model().byPath.get(path);
  /** 筛选时，有结果的文件夹都展开，但不改用户自己展开的。 */
  const opened = () => (word() ? [...new Set([...model().open, ...expanded()])] : expanded());
  const setExpanded = (next: string[]) => {
    keepExpanded(next);
    props.onExpandedChange?.({ expanded: next });
  };

  // 展开着、还没有内容的文件夹去取一次。
  effect(() => {
    const [paths, current] = [expanded(), model()];
    untracked(() => {
      for (const path of paths) {
        const node = current.byPath.get(path);
        if (node && isFolder(node) && !childrenOf(node) && !failed()[path]) void load(node);
      }
    });
  });

  // 要看的那一项可能还没取到，等它出现再滚过去。
  const wanted = signal<string | undefined>(undefined);
  effect(() => {
    const path = wanted();
    if (path === undefined || !nodeOf(path)) return;
    tree?.revealItem(path);
    wanted.set(undefined);
  });

  const folderOf = (path: string) => parentOf(path) ?? path;
  /** 做完一件事，重新取受影响的文件夹。自己写在 `items` 里的不用取，由应用更新。 */
  const reload = (path?: string) => {
    const paths = path === undefined ? Object.keys(untracked(loaded)) : [path];
    for (const each of paths) {
      const node = untracked(() => nodeOf(each));
      if (node && untracked(loaded)[each]) void load(node);
    }
  };
  const after = async (work: void | Promise<unknown>, ...folders: string[]) => {
    await work;
    for (const folder of new Set(folders)) reload(folder);
  };
  const choose = (path: string) => {
    const node = nodeOf(path);
    if (!node) return;
    keepSelected(path);
    props.onSelectedChange?.({ selected: path, node });
  };
  const startNew = (folder: FileNode, kind: "file" | "folder") => {
    if (!expanded().includes(folder.path)) setExpanded([...expanded(), folder.path]);
    creating.set({ folder: folder.path, kind });
  };
  const siblings = (path: string) => {
    const parent = nodeOf(folderOf(path));
    const list = parent && parent.path !== path ? (childrenOf(parent) ?? []) : props.items;
    return list.filter((node) => node.path !== path).map((node) => node.name);
  };

  props.ref?.({
    reload,
    reveal: (path) => wanted.set(path),
    rename: (path) => props.onRename && editing.set(path),
  });

  // 焦点在树上时的快捷键。改名时键盘归输入框。
  const focused = signal(false);
  effect(() => {
    const current = selected();
    const node = current ? nodeOf(current) : undefined;
    if (!focused() || editing() || creating() || !node) return;
    const mine = { forFocus: true, overFocused: true, repeat: false } as const;
    if (props.onRename) keymap.bind("f2", () => editing.set(node.path), mine);
    if (props.onDelete) keymap.bind({ delete: () => void after(props.onDelete?.(node), folderOf(node.path)), "mod+backspace": () => void after(props.onDelete?.(node), folderOf(node.path)) }, mine);
  });

  const row = (entry: TreeEntry) => {
    const indent = 8 + entry.depth * step;
    const guides = (
      <If when={props.guides !== false}>
        {Array.from({ length: entry.depth }, (_, i) => (
          <View class="pointer-events-none absolute -inset-y-px w-px bg-border" style={{ left: 15 + i * step }} />
        ))}
      </If>
    );
    if (entry.id.endsWith(LOADING) || entry.id.endsWith(FAILED))
      return (
        <View class="relative h-7 flex-1 pointer-coarse:h-11 flex-row items-center gap-1.5" style={{ paddingLeft: indent + 20 }}>
          {guides}
          <If when={entry.id.endsWith(LOADING)} else={<Icon name="circle-alert" class="size-4 tint-destructive" />}>
            <Spinner class="size-3.5 tint-muted-foreground" />
          </If>
          <Text class={`min-w-0 flex-1 truncate text-sm ${entry.id.endsWith(FAILED) ? "text-destructive" : "text-muted-foreground"}`}>{entry.label}</Text>
        </View>
      );
    if (entry.id.endsWith(NEW)) {
      const { folder, kind } = untracked(creating)!;
      return (
        <View class="relative h-7 flex-1 pointer-coarse:h-11 flex-row items-center gap-1.5 pr-2" style={{ paddingLeft: indent + 20 }}>
          {guides}
          <Icon name={kind === "folder" ? "folder" : "file"} class="tint-muted-foreground" />
          <RenameField
            name=""
            label={kind === "folder" ? "新文件夹的名字" : "新文件的名字"}
            others={untracked(() => childrenOf(nodeOf(folder)!) ?? []).map((node) => node.name)}
            onDone={(name) => {
              const parent = nodeOf(folder);
              creating.set(undefined);
              if (name && parent) void after(props.onCreate?.(parent, name, kind), folder);
            }}
          />
        </View>
      );
    }
    return <Row entry={entry} indent={indent} guides={guides} />;
  };

  function Row(own: { entry: TreeEntry; indent: number; guides: JSX.Element }) {
    const path = own.entry.id;
    // 数据换了，同一行接着用，所以每次都按路径去找。
    const node = () => nodeOf(path) ?? ({ path, name: own.entry.label, kind: own.entry.folder ? "folder" : "file" } as FileNode);
    const over = signal(false);
    // 拖着停在一个收起的文件夹上，过一会儿自动展开。
    effect(() => {
      if (!over() || untracked(expanded).includes(path)) return;
      const timer = setTimeout(() => setExpanded([...expanded(), path]), 700);
      cleanup(() => clearTimeout(timer));
    });
    const accepts = (value: unknown) => {
      const from = (value as { tree?: string } | undefined)?.tree;
      return !!from && !within(path, from) && folderOf(from) !== path;
    };
    const parts = () => {
      const name = node().name;
      const at = word() ? name.toLowerCase().indexOf(word()) : -1;
      return at < 0 ? [name, "", ""] : [name.slice(0, at), name.slice(at, at + word().length), name.slice(at + word().length)];
    };
    const line = () => (
      <View
        testID={props.testID && `${props.testID}:${path}`}
        dragValue={props.onMove ? { tree: path } : undefined}
        dragPreview={
          <View class="flex-row items-center gap-1.5 rounded-md border border-border bg-popover px-2 py-1 shadow-md">
            <Icon name={fileIcon(node())} class="tint-muted-foreground" />
            <Text class="text-sm text-popover-foreground">{node().name}</Text>
          </View>
        }
        canDrop={accepts}
        onDragEnter={() => over.set(true)}
        onDragLeave={() => over.set(false)}
        onDrop={
          props.onMove && own.entry.folder
            ? ({ value }) => {
                over.set(false);
                const from = nodeOf((value as { tree: string }).tree);
                if (from) void after(props.onMove?.(from, node()), folderOf(from.path), path);
              }
            : undefined
        }
        class="relative h-7 flex-1 pointer-coarse:h-11 flex-row items-center gap-1.5 rounded-md pr-2 data-dragging:opacity-40 data-drag-over:bg-accent data-drag-over:inset-ring-2 data-drag-over:inset-ring-ring/50"
        style={{ paddingLeft: own.indent }}
      >
        {own.guides}
        <View class="size-3.5 shrink-0">
          <If when={own.entry.folder}>
            <Icon name="chevron-right" class="size-3.5 tint-muted-foreground transition-transform motion-reduce:transition-none group-aria-expanded:rotate-90" />
          </If>
        </View>
        <If when={own.entry.folder} else={<Icon name={fileIcon(node())} class="tint-muted-foreground" />}>
          <Icon name="folder" class="tint-foreground group-aria-expanded:hidden" />
          <Icon name="folder-open" class="hidden tint-foreground group-aria-expanded:flex" />
        </If>
        <If
          when={editing() === path}
          else={
            <>
              <Text class="min-w-0 shrink truncate text-sm text-foreground">
                {parts()[0]}
                <Text class="bg-primary/15 font-medium">{parts()[1]}</Text>
                {parts()[2]}
              </Text>
              <View class="flex-1" />
              <If when={props.mark?.(node())}>
                {(mark) => (
                  <Text accessibilityLabel={mark().label} class={`font-mono text-xs font-medium ${mark().tone === "destructive" ? "text-destructive" : "text-muted-foreground"}`}>
                    {mark().text}
                  </Text>
                )}
              </If>
            </>
          }
        >
          <RenameField
            name={untracked(node).name}
            others={untracked(() => siblings(path))}
            onDone={(name) => {
              editing.set(undefined);
              if (name) void after(props.onRename?.(node(), name), folderOf(path));
            }}
          />
        </If>
      </View>
    );
    // 一项都没有时不放右键菜单，免得弹出一个空的。
    if (!props.menu && !props.onRename && !props.onDelete && !props.onCreate) return line();
    return (
      <ContextMenu class="flex-1" popupClass="w-44" onOpenChange={(event) => event.open && choose(path)} trigger={line()}>
        {props.menu?.(node())}
        <If when={props.onCreate && own.entry.folder}>
          <ContextMenuItem onSelect={() => startNew(node(), "file")}>
            <Icon name="file-plus" />
            新建文件
          </ContextMenuItem>
          <ContextMenuItem onSelect={() => startNew(node(), "folder")}>
            <Icon name="folder-plus" />
            新建文件夹
          </ContextMenuItem>
          <ContextMenuSeparator />
        </If>
        <If when={props.onRename}>
          <ContextMenuItem onSelect={() => editing.set(path)}>
            <Icon name="pencil" />
            改名
            <ContextMenuShortcut>F2</ContextMenuShortcut>
          </ContextMenuItem>
        </If>
        <If when={props.onDelete}>
          <ContextMenuItem variant="destructive" onSelect={() => void after(props.onDelete?.(node()), folderOf(path))}>
            <Icon name="trash-2" />
            删除
          </ContextMenuItem>
        </If>
      </ContextMenu>
    );
  }

  return (
    <View testID={props.testID} class={`min-h-0 ${props.class ?? ""}`} onFocusIn={() => focused.set(true)} onFocusOut={() => focused.set(false)}>
      <Tree
        ref={(node) => (tree = node)}
        class="flex-1"
        listClass="p-1"
        items={model().items}
        expanded={opened()}
        selected={selected()}
        accessibilityLabel={props.accessibilityLabel ?? "文件"}
        onExpandedChange={(event) => setExpanded(event.expanded)}
        onSelectedChange={(event) => choose(event.selected)}
        onItemPress={({ id }) => {
          if (!id.endsWith(FAILED)) return;
          const node = nodeOf(id.slice(0, -FAILED.length));
          if (node) void load(node);
        }}
        onAction={({ id }) => {
          const node = nodeOf(id);
          if (node && !isFolder(node)) props.onOpen?.(node);
        }}
        itemClass="group h-7 rounded-md hover:bg-accent selected:bg-primary/10 focus-visible:inset-ring-2 focus-visible:inset-ring-ring/50 pointer-coarse:h-11"
        renderItem={row}
        empty={
          <View class="items-center p-6">
            <Text class="text-sm text-muted-foreground">{word() ? `没有找到“${props.filter}”` : "这里是空的"}</Text>
          </View>
        }
      />
    </View>
  );
}
