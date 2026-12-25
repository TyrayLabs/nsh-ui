import { batch, cleanup, type JSX, Scroll, signal, Text, View } from "nsh";
import { type FileEntry, fileIcon, freeName, isFolder, joinPath, problemOf, sizeText } from "../lib/files";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "./alert-dialog";
import { Button } from "./button";
import { ContextMenuItem } from "./context-menu";
import { FileBrowser, type FileBrowserRef, type FileSource, Notice, ToolButton } from "./file-browser";
import { Icon } from "./icon";
import { Progress } from "./progress";
import { ResizablePanel, ResizablePanelGroup } from "./resizable";
import { Spinner } from "./spinner";
import { Tabs, TabsList, TabsTrigger } from "./tabs";

/** 一边的文件。 */
export interface SftpSide {
  source: FileSource;
  /** 显示的名字，默认“本地”和“远程”。 */
  name?: string;
  /** 一开始打开哪个文件夹，默认 `/`。 */
  folder?: string;
}

/** 要传的一个文件或文件夹。 */
export interface SftpTransfer {
  direction: "upload" | "download";
  /** 从哪个路径。从桌面拖进来的是 `file:` 开头的网址。 */
  from: string;
  /** 到哪个路径，已经带上名字。 */
  to: string;
  name: string;
  /** 文件夹要连同里面的内容一起传，由应用实现。 */
  kind: FileEntry["kind"];
  /** 多少字节，不知道时没有。 */
  size?: number;
}

export interface SftpManagerProps {
  /** 左边：本地。 */
  local: SftpSide;
  /** 右边：服务器。 */
  remote: SftpSide;
  /** 连接的状态，由应用控制。断开时右边显示原因和重新连接的按钮。 */
  status: "connected" | "connecting" | "disconnected";
  /** 连着谁，例如 `deploy@web-01:22`。 */
  host: string;
  /** 断开的原因。 */
  problem?: string;
  onConnect?: () => void;
  onDisconnect?: () => void;
  /**
   * 传一个。传的过程中用 `progress(已传字节, 总字节)` 报告，做完就返回，失败就抛出错误。
   * `signal` 触发时要停下。
   */
  transfer: (item: SftpTransfer, report: { progress: (done: number, total?: number) => void; signal: AbortSignal }) => Promise<unknown>;
  /** 最多同时传几个，默认 2。 */
  concurrency?: number;
  /** 双击文件，或选中后按回车。`side` 是在哪一边。 */
  onOpen?: (entry: FileEntry, side: "local" | "remote") => void;
  /** 两边都显示文件夹的树，默认不显示。每一边不够宽时自动收起。 */
  tree?: boolean;
  /** 追加的 class。要给高度，例如 `h-160` 或 `flex-1`。 */
  class?: string;
  testID?: string;
}

interface Job extends SftpTransfer {
  id: number;
  state: "waiting" | "running" | "done" | "failed" | "cancelled";
  done: number;
  total?: number;
  /** 每秒多少字节，最近几次的平均。 */
  speed: number;
  error?: string;
}

/** 目标里已经有同名的，等用户决定。 */
interface Clash {
  items: SftpTransfer[];
  /** 哪几个重名。 */
  names: string[];
  taken: string[];
  folder: string;
}

const ended = (job: Job) => job.state !== "waiting" && job.state !== "running";
const fileName = (uri: string) => {
  const last = uri.replace(/[/\\]+$/, "").split(/[/\\]/).pop() ?? uri;
  try {
    return decodeURIComponent(last);
  } catch {
    return last;
  }
};

/** 还要多久，说个大概就行。 */
function leftText(seconds: number) {
  if (!Number.isFinite(seconds)) return "";
  if (seconds < 60) return `还要 ${Math.max(1, Math.round(seconds))} 秒`;
  if (seconds < 3600) return `还要 ${Math.round(seconds / 60)} 分钟`;
  return `还要 ${(seconds / 3600).toFixed(1)} 小时`;
}

/** SFTP 文件管理器：左边本地、右边服务器，拖过去就传，下面是传输队列。只有界面和队列，怎么连接、怎么传由应用实现。 */
export function SftpManager(props: SftpManagerProps) {
  const names = { local: () => props.local.name ?? "本地", remote: () => props.remote.name ?? "远程" };
  const browsers: { local?: FileBrowserRef; remote?: FileBrowserRef } = {};
  const online = () => props.status === "connected";

  // 传输队列。
  const jobs = signal<Job[]>([]);
  const stops = new Map<number, AbortController>();
  let count = 0;
  const patch = (id: number, change: Partial<Job>) => jobs.update((all) => all.map((job) => (job.id === id ? { ...job, ...change } : job)));
  const start = async (job: Job) => {
    const stop = new AbortController();
    stops.set(job.id, stop);
    patch(job.id, { state: "running", done: 0, speed: 0, error: undefined });
    let [time, bytes, speed, shown] = [Date.now(), 0, 0, 0];
    try {
      await props.transfer(job, {
        signal: stop.signal,
        progress: (done, total) => {
          const now = Date.now();
          const passed = (now - time) / 1000;
          if (passed >= 0.3) {
            const fresh = (done - bytes) / passed;
            speed = speed ? speed * 0.6 + fresh * 0.4 : fresh;
            [time, bytes] = [now, done];
          }
          // 报告得再勤，界面一秒最多更新十次。
          if (now - shown < 100 && done !== total) return;
          shown = now;
          if (!stop.signal.aborted) patch(job.id, { done, total: total ?? job.size, speed });
        },
      });
      if (!stop.signal.aborted) patch(job.id, { state: "done", speed: 0 });
    } catch (error) {
      if (!stop.signal.aborted) patch(job.id, { state: "failed", speed: 0, error: problemOf(error) });
    } finally {
      stops.delete(job.id);
      // 正看着目标文件夹时，把新文件显示出来。
      const target = job.direction === "upload" ? browsers.remote : browsers.local;
      if (target && joinPath(target.folder(), job.name) === job.to) target.reload();
      next();
    }
  };
  const next = () => {
    const free = (props.concurrency ?? 2) - jobs().filter((job) => job.state === "running").length;
    for (const job of jobs().filter((each) => each.state === "waiting").slice(0, Math.max(0, free))) void start(job);
  };
  const enqueue = (items: SftpTransfer[]) => {
    if (!items.length) return;
    jobs.update((all) => [...all, ...items.map((item): Job => ({ ...item, id: ++count, state: "waiting", done: 0, total: item.size, speed: 0 }))]);
    folded.set(false);
    next();
  };
  const cancel = (id: number) => {
    batch(() => patch(id, { state: "cancelled", speed: 0 }));
    stops.get(id)?.abort();
    next();
  };
  const retry = (id: number) => {
    patch(id, { state: "waiting", done: 0, error: undefined });
    next();
  };
  cleanup(() => {
    for (const stop of stops.values()) stop.abort();
  });

  // 放进队列前，看目标里有没有同名的。
  const clash = signal<Clash | undefined>(undefined);
  const send = async (direction: SftpTransfer["direction"], items: { path: string; name: string; kind: FileEntry["kind"]; size?: number }[], folder: string) => {
    const target = direction === "upload" ? props.remote.source : props.local.source;
    const list = items.map((item): SftpTransfer => ({ direction, from: item.path, to: joinPath(folder, item.name), name: item.name, kind: item.kind, size: item.size }));
    // 列不出来就直接传，真有问题时传输会报错。
    const taken = await target.list(folder).then(
      (found) => found.map((entry) => entry.name),
      (): string[] => [],
    );
    const same = list.filter((item) => taken.includes(item.name)).map((item) => item.name);
    if (same.length) clash.set({ items: list, names: same, taken, folder });
    else enqueue(list);
  };
  const settle = (how: "replace" | "skip" | "both") => {
    const { items, names: same, taken, folder } = clash()!;
    clash.set(undefined);
    if (how === "replace") return enqueue(items);
    if (how === "skip") return enqueue(items.filter((item) => !same.includes(item.name)));
    const used = [...taken];
    enqueue(
      items.map((item) => {
        const name = freeName(item.name, used);
        used.push(name);
        return { ...item, name, to: joinPath(folder, name) };
      }),
    );
  };

  // 太窄时一次只显示一边。
  const width = signal(0);
  const narrow = () => width() > 0 && width() < 640;
  const side = signal<"local" | "remote">("local");
  const folded = signal(true);
  const running = () => jobs().filter((job) => !ended(job));

  const pane = (which: "local" | "remote") => {
    const own = props[which];
    const other = which === "local" ? "remote" : "local";
    const direction = which === "local" ? "upload" : "download";
    const label = which === "local" ? "上传" : "下载";
    const move = (items: FileEntry[]) => {
      const to = browsers[other]?.folder() ?? props[other].folder ?? "/";
      void send(direction, items, to);
    };
    return (
      <FileBrowser
        testID={props.testID && `${props.testID}-${which}`}
        class="flex-1"
        source={own.source}
        name={names[which]()}
        icon={which === "local" ? "hard-drive" : "server"}
        defaultFolder={browsers[which]?.folder() ?? own.folder ?? "/"}
        tree={props.tree}
        onOpen={props.onOpen ? (entry) => props.onOpen?.(entry, which) : undefined}
        ref={(browser) => (browsers[which] = browser)}
        onReceive={({ entries, folder }) => void send(which === "local" ? "download" : "upload", entries, folder)}
        onFileDrop={
          which === "remote"
            ? ({ uris, folder }) => void send("upload", uris.map((uri) => ({ path: uri, name: fileName(uri), kind: "file" as const })), folder)
            : undefined
        }
        actions={(selected) => (
          <Button
            testID={props.testID && `${props.testID}-${direction}`}
            variant="outline"
            size="sm"
            disabled={!online() || selected.length === 0}
            iconStart={<Icon name={which === "local" ? "upload" : "download"} />}
            onPress={() => move(selected)}
          >
            {selected.length > 1 ? `${label} ${selected.length} 项` : label}
          </Button>
        )}
        menu={(selected) => (
          <ContextMenuItem disabled={!online()} onSelect={() => move(selected)}>
            <Icon name={which === "local" ? "upload" : "download"} />
            {`${label}到“${names[other]()}”`}
          </ContextMenuItem>
        )}
      />
    );
  };
  const remote = () => (
    <If when={online()} else={<Offline status={props.status} host={props.host} problem={props.problem} onConnect={props.onConnect} />}>
      {pane("remote")}
    </If>
  );

  return (
    <View
      testID={props.testID}
      class={`min-h-0 w-full overflow-hidden rounded-lg border border-border bg-background ${props.class ?? ""}`}
      onLayout={({ bounds }) => width.set(bounds.size.width)}
    >
      <View class="min-h-11 flex-row items-center gap-2 border-b border-border bg-muted/40 px-3">
        <View class={`size-2 shrink-0 rounded-full ${online() ? "bg-foreground" : props.status === "connecting" ? "animate-pulse bg-muted-foreground motion-reduce:animate-none" : "border border-destructive"}`} />
        <Text class="min-w-0 shrink truncate font-mono text-sm text-foreground">{props.host}</Text>
        <Text role="status" class="flex-1 text-xs text-muted-foreground">
          {online() ? "已连接" : props.status === "connecting" ? "正在连接" : "已断开"}
        </Text>
        <If when={online() && props.onDisconnect}>
          <Button variant="ghost" size="sm" iconStart={<Icon name="unplug" />} onPress={() => props.onDisconnect?.()}>
            断开
          </Button>
        </If>
      </View>

      <If when={narrow()}>
        <View class="border-b border-border p-2">
          <Tabs value={side()} onChange={({ value }) => side.set(value as "local" | "remote")}>
            <TabsList accessibilityLabel="看哪一边" class="w-full">
              <TabsTrigger value="local">{names.local()}</TabsTrigger>
              <TabsTrigger value="remote">{names.remote()}</TabsTrigger>
            </TabsList>
          </Tabs>
        </View>
      </If>
      <View class="min-h-0 flex-1">
        <ResizablePanelGroup class="flex-1" handleAccessibilityLabel="左右两边的宽度">
          <ResizablePanel minSize={240} visible={!narrow() || side() === "local"}>
            {pane("local")}
          </ResizablePanel>
          <ResizablePanel minSize={240} visible={!narrow() || side() === "remote"}>
            {remote()}
          </ResizablePanel>
        </ResizablePanelGroup>
      </View>

      <Queue
        testID={props.testID && `${props.testID}-queue`}
        jobs={jobs()}
        folded={folded()}
        onFold={() => folded.update((on) => !on)}
        onCancel={cancel}
        onRetry={retry}
        onClear={() => jobs.update((all) => all.filter((job) => !ended(job)))}
        running={running()}
      />

      <AlertDialog open={!!clash()} onOpenChange={(event) => !event.open && clash.set(undefined)}>
        <AlertDialogHeader>
          <AlertDialogTitle>{clash()?.names.length === 1 ? `已经有“${clash()!.names[0]}”了` : `有 ${clash()?.names.length ?? 0} 个同名的`}</AlertDialogTitle>
          <AlertDialogDescription>
            {`${(clash()?.names.length ?? 0) > 1 ? `${clash()!.names.slice(0, 3).join("、")}${clash()!.names.length > 3 ? " 等" : ""}。` : ""}覆盖后，原来的文件不能恢复。`}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter class="flex-wrap">
          <AlertDialogCancel>取消</AlertDialogCancel>
          <If when={(clash()?.items.length ?? 0) > (clash()?.names.length ?? 0)}>
            <AlertDialogAction variant="outline" onPress={() => settle("skip")}>
              跳过
            </AlertDialogAction>
          </If>
          <AlertDialogAction variant="outline" onPress={() => settle("both")}>
            两个都留
          </AlertDialogAction>
          <AlertDialogAction variant="destructive" onPress={() => settle("replace")}>
            覆盖
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialog>
    </View>
  );
}

/** 没连上时右边显示的内容。 */
function Offline(props: { status: SftpManagerProps["status"]; host: string; problem?: string; onConnect?: () => void }) {
  return (
    <If
      when={props.status === "connecting"}
      else={
        <Notice icon="server-off" title="没有连接" detail={props.problem ?? `连接 ${props.host} 后，这里显示服务器上的文件。`}>
          <If when={props.onConnect}>
            <Button size="sm" onPress={() => props.onConnect?.()}>
              连接
            </Button>
          </If>
        </Notice>
      }
    >
      <View class="flex-1 items-center justify-center gap-2 p-3">
        <Spinner class="size-5 tint-muted-foreground" />
        <Text class="text-center text-sm text-muted-foreground">{`正在连接 ${props.host}`}</Text>
      </View>
    </If>
  );
}

/** 传输队列。没有东西时只有一行标题。 */
function Queue(props: {
  jobs: Job[];
  running: Job[];
  folded: boolean;
  onFold: () => void;
  onCancel: (id: number) => void;
  onRetry: (id: number) => void;
  onClear: () => void;
  testID?: string;
}) {
  const failed = () => props.jobs.filter((job) => job.state === "failed").length;
  const speed = () => props.running.reduce((all, job) => all + job.speed, 0);
  const summary = () => {
    if (!props.jobs.length) return "没有任务。选中文件后点上传或下载，也可以直接拖过去";
    const parts = [];
    if (props.running.length) parts.push(`${props.running.length} 个正在传${speed() ? `，${sizeText(speed())}/秒` : ""}`);
    else parts.push(`${props.jobs.filter((job) => job.state === "done").length} 个已完成`);
    if (failed()) parts.push(`${failed()} 个失败`);
    return parts.join("，");
  };
  // 正在传的在上面，刚做完的跟在后面。
  const shown = () => [...props.running, ...props.jobs.filter(ended).reverse()];
  return (
    <View testID={props.testID} class="border-t border-border">
      <View class="min-h-9 flex-row items-center gap-1 bg-muted/40 pr-2 pl-3">
        <Text class="text-sm font-medium text-foreground">传输</Text>
        <Text role="status" class="min-w-0 flex-1 truncate px-2 text-xs text-muted-foreground tabular-nums">
          {summary()}
        </Text>
        <If when={props.jobs.some(ended)}>
          <Button variant="ghost" size="xs" onPress={() => props.onClear()}>
            清除已结束的
          </Button>
        </If>
        <If when={props.jobs.length}>
          <ToolButton icon={props.folded ? "chevron-up" : "chevron-down"} label={props.folded ? "展开传输" : "收起传输"} onPress={() => props.onFold()} />
        </If>
      </View>
      <If when={props.jobs.length > 0 && !props.folded}>
        <Lines jobs={shown()} onCancel={props.onCancel} onRetry={props.onRetry} />
      </If>
    </View>
  );
}

function Lines(props: { jobs: Job[]; onCancel: (id: number) => void; onRetry: (id: number) => void }): JSX.Element {
  return (
    <Scroll class="max-h-36 border-t border-border">
      <Each of={props.jobs} key={(job) => job.id}>
        {(job) => {
          const total = () => job().total ?? job().size;
          const detail = () => {
            const { state, done, speed, error } = job();
            if (state === "waiting") return "排队中";
            if (state === "done") return total() ? sizeText(total()) : "完成";
            if (state === "cancelled") return "已取消";
            if (state === "failed") return error ?? "失败";
            const size = total() ? `${sizeText(done)} / ${sizeText(total())}` : sizeText(done);
            return [size, speed && total() ? leftText((total()! - done) / speed) : ""].filter(Boolean).join("，");
          };
          return (
            <View class="min-h-9 flex-row items-center gap-3 px-3">
              <Icon
                name={job().direction === "upload" ? "arrow-up" : "arrow-down"}
                label={job().direction === "upload" ? "上传" : "下载"}
                class="size-3.5 tint-muted-foreground"
              />
              <View class="min-w-0 flex-1 flex-row items-center gap-2">
                <Icon name={fileIcon(job())} class={isFolder(job()) ? "tint-foreground" : "tint-muted-foreground"} />
                <Text class="min-w-0 shrink truncate text-sm text-foreground">{job().name}</Text>
              </View>
              <If when={job().state === "running" || job().state === "waiting"}>
                <Progress
                  class="w-24 sm:w-32"
                  accessibilityLabel={`${job().name} 的进度`}
                  value={total() ? (job().done / total()!) * 100 : 0}
                  indeterminate={job().state === "running" && !total()}
                />
              </If>
              <Text class={`max-w-52 truncate text-right text-xs tabular-nums ${job().state === "failed" ? "text-destructive" : "text-muted-foreground"}`}>{detail()}</Text>
              <View class="w-7">
                <If when={job().state === "done"}>
                  <View class="size-7 items-center justify-center">
                    <Icon name="check" label="完成" class="size-3.5 tint-muted-foreground" />
                  </View>
                </If>
                <If when={!ended(job())}>
                  <ToolButton icon="x" label={`取消 ${job().name}`} onPress={() => props.onCancel(job().id)} />
                </If>
                <If when={job().state === "failed" || job().state === "cancelled"}>
                  <ToolButton icon="rotate-cw" label={`重传 ${job().name}`} onPress={() => props.onRetry(job().id)} />
                </If>
              </View>
            </View>
          );
        }}
      </Each>
    </Scroll>
  );
}
