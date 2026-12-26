import { cleanup, Clipboard, colorScheme, computed, effect, fontScale, Image, type JSX, keymap, openUrl, Picker, pixelRatio, platform, Scroll, type ScrollRef, signal, Text, untracked, View, type ViewRef } from "nsh";
import { Terminal as BaseTerminal, type TerminalRef as BaseTerminalRef } from "nsh/base";
import type { IconName } from "../icons";
import { problemOf } from "../lib/files";
import { popup } from "../lib/look";
import {
  findLines,
  inOneLine,
  linksIn,
  pasteData,
  restore,
  type TerminalConnect,
  type TerminalMatch,
  type TerminalSession,
  type TerminalStatus,
  watchModes,
  wipe,
} from "../lib/terminal";
import { themed, terminalSchemes } from "../lib/terminal-schemes";
import { ownValue } from "../lib/value";
import { Button } from "./button";
import { ContextMenu } from "./context-menu";
import { DropdownMenu } from "./dropdown-menu";
import { ToolButton } from "./file-browser";
import { Icon } from "./icon";
import { TextControl } from "./input";
import { MenuItem, MenuRadioGroup, MenuRadioItem, MenuSeparator, MenuShortcut, MenuSub } from "./menu";
import { Spinner } from "./spinner";

export interface TerminalRef {
  /** 显示一段输出。不用 `connect`、自己接程序时用它。 */
  write: (data: string) => void;
  /** 清掉屏幕和往回滚能看到的内容。 */
  clear: () => void;
  /** 全部内容，一行一行。 */
  text: () => Promise<string>;
  /** 打开查找。 */
  find: () => void;
  focus: () => void;
  /** 断开后重新连接；已经连着时先断开。 */
  connect: () => void;
  disconnect: () => void;
}

export interface TerminalProps {
  /** 这个终端的名字，例如“web-01”。读屏软件也念它，同一个页面里不要重复。 */
  name: string;
  /** 名字后面的一句补充，例如 `deploy@10.0.0.8`。 */
  detail?: string;
  icon?: IconName;
  /** 怎么连接。写了以后，连接、断开、出错和重新连接都由组件管。 */
  connect?: TerminalConnect;
  onStatusChange?: (event: { status: TerminalStatus; problem?: string }) => void;
  /** 用户输入的内容。用 `connect` 时不需要它。 */
  onData?: (event: { data: string }) => void;
  onResize?: (event: { cols: number; rows: number }) => void;
  /** 有新的输出。 */
  onOutput?: () => void;
  /** 程序改了标题。 */
  onTitleChange?: (event: { title: string }) => void;
  /** 程序响铃。 */
  onBell?: () => void;
  /** 只看不能输入，例如构建日志。 */
  readOnly?: boolean;
  /** 往回滚最多留多少行，默认 5000。 */
  scrollback?: number;
  /** 顶上的一条：名字、状态和按钮。默认显示。 */
  bar?: boolean;
  /** 配色的 `id`，见 `terminalSchemes`。不写时组件自己保存。 */
  scheme?: string;
  defaultScheme?: string;
  onSchemeChange?: (event: { scheme: string }) => void;
  /** 字号，9 到 28。不写时组件自己保存。 */
  fontSize?: number;
  defaultFontSize?: number;
  onFontSizeChange?: (event: { fontSize: number }) => void;
  /** 背景图片的地址，空字符串是没有。不写时组件自己保存。 */
  background?: string;
  defaultBackground?: string;
  /** 用户换了或去掉了背景图片。`file` 是用户选的文件，要下次还在就把它存起来。 */
  onBackgroundChange?: (event: { background: string; file?: File }) => void;
  /** 盖在背景图片上的底色有多浓，0 到 1，默认 0.72。越浓字越清楚。 */
  backgroundDim?: number;
  /** 右键菜单最下面另外加的几行。 */
  menu?: JSX.Element;
  ref?: (terminal: TerminalRef) => void;
  /** 追加的 class。要给高度，例如 `h-96` 或 `flex-1`。 */
  class?: string;
  testID?: string;
}

const apple = platform.os === "macos" || platform.os === "ios";
/** 快捷键：苹果上是 ⌘，其他系统上 Ctrl+C 要留给程序，所以加 Shift。 */
const keyOf = (letter: string) => (apple ? `cmd+${letter}` : `ctrl+shift+${letter}`);
const keyText = (letter: string) => (apple ? `⌘${letter.toUpperCase()}` : `Ctrl+Shift+${letter.toUpperCase()}`);
const [smallest, normal, largest] = [9, 13, 28];
/** 文字离上下边缘最少多远。行高里本来就有空隙，不用留多。 */
const inset = 2;

/** 终端：显示程序的输出，把用户的输入交给程序。连接由应用实现，状态、重连、右键菜单、查找、配色和背景图由组件管。 */
export function Terminal(props: TerminalProps) {
  let term: BaseTerminalRef | undefined;
  let area: ViewRef | undefined;

  // 输出。
  const { modes, read } = watchModes();
  /** 每有新的输出加一，查找靠它更新。 */
  const written = signal(0);
  const show = (data: string) => {
    read(data);
    term?.write(data);
    written.update((n) => n + 1);
    props.onOutput?.();
  };

  // 连接。旧的那次连接后来说什么都不算数。
  const status = signal<TerminalStatus | undefined>(props.connect ? "connecting" : undefined);
  const problem = signal<string | undefined>(undefined);
  let session: TerminalSession | undefined;
  let turn = 0;
  let size = { cols: 80, rows: 24 };
  const move = (next: TerminalStatus, why?: string) => {
    status.set(next);
    problem.set(why);
    props.onStatusChange?.({ status: next, problem: why });
  };
  const drop = () => {
    turn++;
    const old = session;
    session = undefined;
    old?.close?.();
  };
  const end = (next: "disconnected" | "failed", why?: string) => {
    drop();
    show(restore);
    move(next, why);
  };
  const connect = async () => {
    const how = untracked(() => props.connect);
    if (!how) return;
    const again = turn > 0;
    drop();
    const mine = turn;
    const live = () => mine === turn;
    if (again) show("\r\n");
    move("connecting");
    try {
      const made = await how({
        ...size,
        write: (data) => live() && show(data),
        exit: (why) => live() && end("disconnected", why),
      });
      if (!live()) return made.close?.();
      session = made;
      made.resize?.(size);
      move("connected");
    } catch (error) {
      if (live()) end("failed", problemOf(error));
    }
  };
  cleanup(drop);
  const open = () => status() === undefined || status() === "connected";
  const send = (data: string) => {
    props.onData?.({ data });
    if (session) session.write(data);
    // 断开以后按回车，就重新连接。
    else if (data === "\r" && (status() === "disconnected" || status() === "failed")) void connect();
  };
  const resize = (next: { cols: number; rows: number }) => {
    size = next;
    session?.resize?.(next);
    props.onResize?.(next);
  };

  // 选中、复制、粘贴。
  const picked = signal("");
  /** 做不成的事，在底部说一句。 */
  const note = signal<string | undefined>(undefined);
  const attempt = async (work: () => Promise<unknown>, trouble: string) => {
    note.set(undefined);
    try {
      await work();
    } catch {
      note.set(trouble);
    }
  };
  const copy = (text: string) => attempt(() => Clipboard.writeText(text), "没能复制，系统不允许使用剪贴板");
  /** 跨行选不准的地方（网页），或者不好选的地方（手机），换成纯文本来选。 */
  const reading = signal(false);
  const type = (text: string) => {
    if (text && !props.readOnly && open()) send(pasteData(text, modes.bracketed));
  };
  /** 用选中的文字做事。网页上跨行选到的是乱的，不能拿去复制，更不能贴成命令。 */
  const withPicked = async (use: (text: string) => void) => {
    if (platform.os === "web" && !inOneLine(await text(), picked())) reading.set(true);
    else use(picked());
  };
  const paste = () => attempt(async () => type(await Clipboard.readText()), "读不到剪贴板，允许使用剪贴板后再试");
  const clear = () => {
    area?.clearSelection();
    show(wipe);
    // 让命令行把提示符重新画出来。全屏的程序也会借这个机会重画。
    if (!props.readOnly && open()) send("\f");
  };
  const focus = () => setTimeout(() => term?.focus(), 0);

  // 外观。
  const [scheme, keepScheme] = ownValue(() => props.scheme, props.defaultScheme ?? "theme");
  const look = computed(() => terminalSchemes.find((each) => each.id === scheme()) ?? terminalSchemes[0]);
  const palette = computed(() => {
    const { background, foreground, ansi } = look();
    return background ? { foreground, ansi } : { ansi: themed[colorScheme() === "dark" ? "dark" : "light"] };
  });
  const paint = () => (look().background ? { backgroundColor: look().background } : undefined);
  const [fontSize, keepFontSize] = ownValue(() => props.fontSize, props.defaultFontSize ?? normal);
  const zoom = (next: number) => {
    const fit = Math.min(largest, Math.max(smallest, next));
    if (fit === fontSize()) return;
    keepFontSize(fit);
    props.onFontSizeChange?.({ fontSize: fit });
  };
  /** 一行在屏幕上有多高。nsh 画的时候取整到像素，算放得下几行时却不取整，所以先取整好，两边才一样。 */
  const row = () => Math.round(fontSize() * 1.4 * fontScale() * pixelRatio()) / pixelRatio();
  /** 放终端的地方有多高。 */
  const height = signal(0);
  /**
   * 上下各留多少。nsh 的终端贴着底部显示，放不满一整行的一截不留出来，最上面就会露出半行；
   * 上下平分，往上滚时文字才不会在离底边很远的地方被切断。
   * 都是整像素，不然行距会忽大忽小。少留一个像素，免得小数误差让它少算一行。
   */
  const edges = () => {
    const rows = Math.max(0, Math.floor((height() - 2 * inset) / row() + 0.001));
    const pixels = Math.max(0, Math.round((height() - rows * row()) * pixelRatio()) - 1);
    const top = Math.floor(pixels / 2);
    return { paddingTop: top / pixelRatio(), paddingBottom: (pixels - top) / pixelRatio() };
  };
  const [background, keepBackground] = ownValue(() => props.background, props.defaultBackground ?? "");
  /** 自己给选中的文件做的地址，换掉时要还回去。 */
  let made: string | undefined;
  const forget = () => {
    if (made) URL.revokeObjectURL(made);
    made = undefined;
  };
  cleanup(forget);
  const setBackground = (next: string, file?: File) => {
    forget();
    if (file) made = next;
    keepBackground(next);
    props.onBackgroundChange?.({ background: next, file });
  };
  const pickBackground = () =>
    attempt(async () => {
      const [image] = await Picker.pickImages({ maxDimension: 2560 });
      if (image) setBackground(URL.createObjectURL(image.file), image.file);
    }, "没能打开这张图片");

  // 查找和网址都从全部文字里找。
  const finding = signal(false);
  const links = signal<string[]>([]);
  const text = async () => (await term?.text()) ?? "";
  const closeFind = () => {
    finding.set(false);
    focus();
  };

  props.ref?.({
    write: show,
    clear,
    text,
    find: () => finding.set(true),
    focus: () => term?.focus(),
    connect: () => void connect(),
    disconnect: () => status() && end("disconnected"),
  });
  effect(() => {
    void props.connect;
    untracked(() => void connect());
  });

  // 快捷键，焦点在终端里时有效。
  const focused = signal(false);
  effect(() => {
    if (!focused()) return;
    const mine = { when: "always", forFocus: true, overFocused: true } as const;
    keymap.bind(
      {
        [keyOf("c")]: () => picked() && void withPicked(copy),
        [keyOf("v")]: () => void paste(),
        [keyOf("f")]: () => finding.set(true),
        "mod+=": () => zoom(fontSize() + 1),
        "mod+-": () => zoom(fontSize() - 1),
        "mod+0": () => zoom(props.defaultFontSize ?? normal),
      },
      mine,
    );
  });

  /** 右键菜单和“更多”里是同一份。 */
  const Actions = () => (
    <>
      <MenuItem disabled={!picked()} onSelect={() => void withPicked(copy)}>
        <Icon name="copy" />
        复制
        <MenuShortcut>{keyText("c")}</MenuShortcut>
      </MenuItem>
      <If when={!props.readOnly}>
        <MenuItem
          disabled={!open()}
          onSelect={() => void paste()}
        >
          <Icon name="clipboard-paste" />
          粘贴
          <MenuShortcut>{keyText("v")}</MenuShortcut>
        </MenuItem>
        <MenuItem
          inset
          disabled={!picked() || !open()}
          onSelect={() => void withPicked(type)}
        >
          粘贴选中的文字
        </MenuItem>
      </If>
      <If when={platform.os === "web" || platform.os === "ios" || platform.os === "android"}>
        <MenuItem inset onSelect={() => reading.set(true)}>
          选择文字
        </MenuItem>
      </If>
      <MenuItem inset onSelect={() => void attempt(async () => Clipboard.writeText((await text()).trimEnd()), "没能复制，系统不允许使用剪贴板")}>
        复制全部
      </MenuItem>
      <MenuSeparator />
      <MenuItem onSelect={() => finding.set(true)}>
        <Icon name="search" />
        查找
        <MenuShortcut>{keyText("f")}</MenuShortcut>
      </MenuItem>
      <If when={links().length}>
        <MenuSub
          trigger={
            <>
              <Icon name="external-link" />
              打开网址
            </>
          }
        >
          <Each of={links()}>
            {(url) => (
              <MenuItem onSelect={() => void openUrl(url())}>
                <Text class="max-w-72 truncate">{url()}</Text>
              </MenuItem>
            )}
          </Each>
        </MenuSub>
      </If>
      <MenuSeparator />
      <MenuItem onSelect={clear}>
        <Icon name="eraser" />
        清空缓存
      </MenuItem>
      <MenuSeparator />
      <MenuSub
        trigger={
          <>
            <Icon name="a-large-small" />
            字号
          </>
        }
      >
        <MenuItem closeOnSelect={false} disabled={fontSize() >= largest} onSelect={() => zoom(fontSize() + 1)}>
          放大
          <MenuShortcut>{apple ? "⌘=" : "Ctrl+="}</MenuShortcut>
        </MenuItem>
        <MenuItem closeOnSelect={false} disabled={fontSize() <= smallest} onSelect={() => zoom(fontSize() - 1)}>
          缩小
          <MenuShortcut>{apple ? "⌘-" : "Ctrl+-"}</MenuShortcut>
        </MenuItem>
        <MenuItem closeOnSelect={false} onSelect={() => zoom(props.defaultFontSize ?? normal)}>
          恢复
          <MenuShortcut>{apple ? "⌘0" : "Ctrl+0"}</MenuShortcut>
        </MenuItem>
      </MenuSub>
      <MenuSub
        trigger={
          <>
            <Icon name="palette" />
            配色
          </>
        }
      >
        <MenuRadioGroup
          accessibilityLabel="配色"
          value={look().id}
          onChange={({ value }) => {
            keepScheme(value);
            props.onSchemeChange?.({ scheme: value });
          }}
        >
          {terminalSchemes.map((each) => (
            <MenuRadioItem value={each.id}>
              <Swatch colors={each.ansi.slice(1, 5)} />
              {each.name}
            </MenuRadioItem>
          ))}
        </MenuRadioGroup>
      </MenuSub>
      <MenuItem onSelect={() => void pickBackground()}>
        <Icon name="image" />
        {background() ? "换背景图片" : "设置背景图片"}
      </MenuItem>
      <If when={background()}>
        <MenuItem inset onSelect={() => setBackground("")}>
          去掉背景图片
        </MenuItem>
      </If>
      <If when={props.menu}>
        <MenuSeparator />
        {props.menu}
      </If>
    </>
  );
  const onMenu = async (event: { open: boolean; reason: string }) => {
    if (event.open) links.set(linksIn(await text()));
    // 选完一项就回到终端，接着能敲。查找和选文字有自己的输入框，不抢。
    else if (event.reason === "select") setTimeout(() => !finding() && !reading() && term?.focus(), 0);
  };

  return (
    <View testID={props.testID} role="group" accessible={false} accessibilityLabel={props.name} class={`@container/terminal relative min-h-0 min-w-0 overflow-hidden bg-background ${props.class ?? ""}`}>
      <If when={props.bar !== false}>
        <View class="min-h-10 flex-row items-center gap-2 border-b border-border px-3">
          <If when={props.icon}>{(icon) => <Icon name={icon()} class="tint-muted-foreground" />}</If>
          <Text class="min-w-0 shrink truncate text-sm font-medium text-foreground">{props.name}</Text>
          <If when={props.detail}>
            <Text class="min-w-0 shrink truncate font-mono text-xs text-muted-foreground @max-md/terminal:hidden">{props.detail}</Text>
          </If>
          <View class="flex-1" />
          <If when={status()}>
            {(now) => (
              <>
                <StatusDot status={now()} />
                <Text role="status" class="text-xs text-muted-foreground">
                  {statusText[now()]}
                </Text>
              </>
            )}
          </If>
          <View class="flex-row items-center">
            <ToolButton icon="search" label="查找" onPress={() => finding.set(true)} />
            <If when={status() === "connected"}>
              <ToolButton icon="unplug" label="断开" onPress={() => end("disconnected")} />
            </If>
            <DropdownMenu
              popupClass="w-56"
              align="end"
              onOpenChange={onMenu}
              trigger={
                <Button variant="ghost" size="icon-sm" accessibilityLabel={`${props.name}：更多`}>
                  <Icon name="ellipsis" />
                </Button>
              }
            >
              <Actions />
            </DropdownMenu>
          </View>
        </View>
      </If>

      <ContextMenu
        class="min-h-0 flex-1"
        popupClass="w-56"
        onOpenChange={onMenu}
        trigger={
          <View
            ref={(node) => (area = node)}
            testID={props.testID && `${props.testID}-screen`}
            // 外面这一层能选中，右键菜单才知道选了哪些字。
            selectable
            onSelectionChange={(event) => picked.set(event.text)}
            onLayout={({ bounds }) => height.set(bounds.size.height)}
            onFocusIn={() => focused.set(true)}
            onFocusOut={() => focused.set(false)}
            class="relative min-h-0 flex-1 overflow-hidden bg-background selection:bg-ring/40"
            style={paint()}
          >
            <If when={background()}>
              <Image
                testID={props.testID && `${props.testID}-background`}
                src={background()}
                accessibilityElementsHidden
                onError={() => note.set("背景图片打不开")}
                class="pointer-events-none absolute inset-0 size-full object-cover"
              />
              <View class="pointer-events-none absolute inset-0 bg-background" style={{ ...paint(), opacity: props.backgroundDim ?? 0.72 }} />
            </If>
            <BaseTerminal
              ref={(node) => (term = node)}
              testID={props.testID && `${props.testID}-input`}
              accessibilityLabel={props.name}
              readOnly={props.readOnly}
              scrollback={props.scrollback ?? 5000}
              fontSize={fontSize()}
              lineHeight={row() / fontScale()}
              palette={palette()}
              onData={({ data }) => send(data)}
              onResize={resize}
              onTitleChange={props.onTitleChange}
              onBell={props.onBell}
              class="flex-1 px-3"
              style={edges()}
            />
          </View>
        }
      >
        <Actions />
      </ContextMenu>

      <If when={finding()}>
        <Find name={props.name} text={text} written={written()} low={props.bar !== false} onClose={closeFind} testID={props.testID && `${props.testID}-find`} />
      </If>

      <If when={reading()}>
        <Reader
          text={text}
          fontSize={fontSize()}
          low={props.bar !== false}
          onCopy={(chosen) => {
            void copy(chosen);
            reading.set(false);
            focus();
          }}
          onClose={() => {
            reading.set(false);
            focus();
          }}
          testID={props.testID && `${props.testID}-reader`}
        />
      </If>

      <If when={note()}>
        <View class="min-h-9 flex-row items-center gap-2 border-t border-border py-1 pr-1 pl-3">
          <Icon name="circle-alert" class="tint-destructive" />
          <Text role="alert" class="min-w-0 flex-1 truncate text-xs text-foreground">
            {note()}
          </Text>
          <ToolButton icon="x" label="关闭提示" onPress={() => note.set(undefined)} />
        </View>
      </If>
      <If when={status() && status() !== "connected"}>
        <View testID={props.testID && `${props.testID}-status`} class="min-h-11 flex-row flex-wrap items-center gap-2 border-t border-border bg-muted/40 px-3 py-1.5">
          <If when={status() === "connecting"} else={<Icon name="server-off" class="tint-muted-foreground" />}>
            <Spinner class="tint-muted-foreground" />
          </If>
          <Text role={status() === "failed" ? "alert" : "status"} class="min-w-0 flex-1 text-sm text-foreground">
            {status() === "connecting" ? `正在连接 ${props.name}` : (problem() ?? (status() === "failed" ? "没有连上" : "已断开"))}
          </Text>
          <If
            when={status() === "connecting"}
            else={
              <Button
                size="sm"
                onPress={() => {
                  void connect();
                  focus();
                }}
              >
                重新连接
              </Button>
            }
          >
            <Button variant="outline" size="sm" onPress={() => end("disconnected", "已取消连接")}>
              取消
            </Button>
          </If>
        </View>
      </If>
    </View>
  );
}

/** 把内容当成一段普通文字摆出来，跨行也能准确地选。 */
function Reader(props: { text: () => Promise<string>; fontSize: number; low: boolean; onCopy: (text: string) => void; onClose: () => void; testID?: string }) {
  const all = signal("");
  const chosen = signal("");
  let body: ScrollRef | undefined;
  // 只要最近的一千行，再多排版会慢。
  void props.text().then((text) => {
    all.set(text.trimEnd().split("\n").slice(-1000).join("\n"));
    setTimeout(() => body?.scrollToEnd({ animated: false }), 0);
  });
  effect(() => keymap.bind("escape", props.onClose, { when: "always", forFocus: true, overFocused: true }));
  return (
    <View testID={props.testID} class={`absolute right-0 bottom-0 left-0 z-10 bg-background ${props.low ? "top-10" : "top-0"}`}>
      <View class="min-h-10 flex-row items-center gap-2 border-b border-border bg-muted/40 px-3">
        <Text class="min-w-0 flex-1 truncate text-sm text-foreground">选好文字，再按复制</Text>
        <Button size="sm" disabled={!chosen()} onPress={() => props.onCopy(chosen())}>
          复制
        </Button>
        <Button variant="ghost" size="sm" onPress={props.onClose}>
          返回
        </Button>
      </View>
      <Scroll ref={(node) => (body = node)} class="min-h-0 flex-1" contentClass="px-3 py-2">
        <View selectable class="selection:bg-ring/40" onSelectionChange={(event) => chosen.set(event.text)}>
          <Text class="font-mono text-foreground" style={{ fontSize: props.fontSize, lineHeight: Math.round(props.fontSize * 1.4) }}>
            {all()}
          </Text>
        </View>
      </Scroll>
    </View>
  );
}

const statusText: Record<TerminalStatus, string> = { connecting: "正在连接", connected: "已连接", disconnected: "已断开", failed: "没有连上" };

/** 状态的小圆点：实心是连着，闪的是正在连，空心是断开了。 */
export function StatusDot(props: { status: TerminalStatus }) {
  return (
    <View
      class={`size-2 shrink-0 rounded-full ${
        props.status === "connected" ? "bg-foreground" : props.status === "connecting" ? "animate-pulse bg-muted-foreground motion-reduce:animate-none" : "border border-destructive"
      }`}
    />
  );
}

/** 一套配色的四种颜色。 */
function Swatch(props: { colors: string[] }) {
  return (
    <View class="flex-row overflow-hidden rounded-sm">
      {props.colors.map((color) => (
        <View class="h-4 w-1" style={{ backgroundColor: color }} />
      ))}
    </View>
  );
}

/** 最多列出这么多行，再多就只留最后的。 */
const most = 200;

/** 查找：列出有这几个字的行，选中的一行带上前后文。终端不能滚到指定的行，所以在这里看。 */
function Find(props: { name: string; text: () => Promise<string>; written: number; low: boolean; onClose: () => void; testID?: string }) {
  const word = signal("");
  const lines = signal<string[]>([]);
  const at = signal(-1);
  let list: ViewRef | undefined;
  const refresh = async () => lines.set((await props.text()).split("\n"));
  // 输出很快时，不用每段都重新找一遍。
  let wait: ReturnType<typeof setTimeout> | undefined;
  effect(() => {
    void props.written;
    wait ??= setTimeout(() => {
      wait = undefined;
      void refresh();
    }, 120);
  });
  cleanup(() => clearTimeout(wait));
  effect(() => keymap.bind("escape", props.onClose, { when: "always", forFocus: true, overFocused: true }));

  const found = computed(() => findLines(lines(), word()));
  const shown = computed(() => found().slice(-most));
  const total = () => found().reduce((all, match) => all + match.at.length, 0);
  /** 选中的是哪一行，默认最后一行：终端里最近的最有用。 */
  const current = () => (at() < 0 ? shown().length - 1 : Math.min(at(), shown().length - 1));
  const step = (by: 1 | -1) => {
    if (shown().length) at.set((current() + by + shown().length) % shown().length);
  };
  return (
    <View testID={props.testID} role="search" class={`absolute right-2 left-2 z-10 max-h-3/4 sm:left-auto sm:w-104 ${props.low ? "top-12" : "top-2"} ${popup}`}>
      <View class="flex-row items-center gap-1 p-1.5">
        <Icon name="search" class="ml-1 tint-muted-foreground" />
        <TextControl
          autoFocus
          accessibilityLabel={`在${props.name}查找`}
          placeholder="在输出里查找"
          value={word()}
          onChange={(event) => {
            word.set(event.value);
            at.set(-1);
          }}
          submitBehavior="submit"
          onSubmit={() => step(-1)}
          class="min-h-7 min-w-0 flex-1 px-1 text-sm text-foreground outline-none"
        />
        <Text role="status" class="px-1 text-xs text-muted-foreground tabular-nums">
          {!word() ? "" : total() ? `${total()} 处` : "没有找到"}
        </Text>
        <ToolButton icon="arrow-up" label="上一行" disabled={!shown().length} onPress={() => step(-1)} />
        <ToolButton icon="arrow-down" label="下一行" disabled={!shown().length} onPress={() => step(1)} />
        <ToolButton icon="x" label="关闭查找" onPress={props.onClose} />
      </View>
      <If when={shown().length}>
        <Scroll ref={(node) => (list = node)} class="max-h-64 shrink border-t border-border" contentClass="p-1">
          <If when={found().length > most}>
            <Text class="px-2 py-1 text-xs text-muted-foreground">{`有 ${found().length} 行，只列出最后 ${most} 行`}</Text>
          </If>
          <Each of={shown()} key={(match) => match.line}>
            {(match, i) => <Line match={match()} length={word().length} lines={lines()} on={i() === current()} onPress={() => at.set(i())} />}
          </Each>
        </Scroll>
      </If>
    </View>
  );
}

/** 查找结果的一行，找到的字加底色。 */
function Line(props: { match: TerminalMatch; length: number; lines: string[]; on: boolean; onPress: () => void }) {
  let row: ViewRef | undefined;
  effect(() => {
    if (props.on) row?.reveal({ vertical: "nearest" });
  });
  /** 前后各两行，空行不算。 */
  const near = (from: number, to: number) => props.lines.slice(Math.max(0, from), Math.max(0, to)).join("\n").trimEnd();
  const parts = () => {
    const { text, at } = props.match;
    const pieces: { text: string; hit: boolean }[] = [];
    let last = 0;
    for (const start of at) {
      if (start > last) pieces.push({ text: text.slice(last, start), hit: false });
      pieces.push({ text: text.slice(start, start + props.length), hit: true });
      last = start + props.length;
    }
    pieces.push({ text: text.slice(last), hit: false });
    return pieces;
  };
  const around = "font-mono text-xs text-muted-foreground";
  return (
    <View
      ref={(node) => (row = node)}
      role="button"
      accessibilityLabel={`第 ${props.match.line + 1} 行：${props.match.text.trim()}`}
      accessibilityState={{ selected: props.on }}
      onPress={props.onPress}
      class={`flex-row gap-3 rounded-md px-2 py-1 outline-none hover:bg-accent focus-visible:inset-ring-2 focus-visible:inset-ring-ring/50 ${props.on ? "bg-accent" : ""}`}
    >
      <Text class="w-8 shrink-0 text-right font-mono text-xs text-muted-foreground tabular-nums">{String(props.match.line + 1)}</Text>
      <View class="min-w-0 flex-1">
        <If when={props.on && near(props.match.line - 2, props.match.line)}>{(text) => <Text class={around}>{text()}</Text>}</If>
        <Text class={`font-mono text-xs text-foreground ${props.on ? "" : "truncate"}`}>
          <Each of={parts()}>{(part) => <Text class={part().hit ? "bg-primary/20 font-semibold" : ""}>{part().text}</Text>}</Each>
        </Text>
        <If when={props.on && near(props.match.line + 1, props.match.line + 3)}>{(text) => <Text class={around}>{text()}</Text>}</If>
      </View>
    </View>
  );
}
