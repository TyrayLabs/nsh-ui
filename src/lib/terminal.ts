// 终端共用的类型，和对输出文字的处理。

/** 连接的状态。`failed` 是一开始就没连上。 */
export type TerminalStatus = "connecting" | "connected" | "disconnected" | "failed";

/** 一条连接，由应用实现：本机的命令行、SSH、容器都行。 */
export interface TerminalSession {
  /** 把用户输入的内容交给程序。 */
  write: (data: string) => void;
  /** 终端的行列数变了，告诉程序。 */
  resize?: (size: { cols: number; rows: number }) => void;
  /** 用户断开，或者终端关掉了。 */
  close?: () => void;
}

/** 连接时终端交给应用的东西。 */
export interface TerminalLink {
  /** 现在的行列数。 */
  cols: number;
  rows: number;
  /** 显示程序的输出。连接过程里就可以用，例如写“正在登录”。 */
  write: (data: string) => void;
  /** 程序结束了，或者连接断了。`reason` 是给用户看的原因。 */
  exit: (reason?: string) => void;
}

/**
 * 怎么连接。抛出错误就是没连上，错误的文字会显示出来。例如接一个 WebSocket：
 *
 * ```ts
 * const connect: TerminalConnect = ({ write, exit }) =>
 *   new Promise((done, fail) => {
 *     const socket = new WebSocket("wss://example.com/shell");
 *     socket.onmessage = (event) => write(event.data);
 *     socket.onerror = () => fail(new Error("连不上服务器"));
 *     socket.onclose = () => exit("服务器关闭了连接");
 *     socket.onopen = () => done({ write: (data) => socket.send(data), close: () => socket.close() });
 *   });
 * ```
 */
export type TerminalConnect = (link: TerminalLink) => TerminalSession | Promise<TerminalSession>;

/** 清掉屏幕和往回滚能看到的内容。 */
export const wipe = "\x1b[H\x1b[2J\x1b[3J";
/** 程序突然没了时，把它可能留下的状态还原：退出全屏、显示光标、去掉颜色。 */
export const restore = "\x1b[?1049l\x1b[?2004l\x1b[?25h\x1b[0m";

/** 跟着输出记住两件事：程序是不是全屏的（vim、top），要不要给粘贴的内容加记号。 */
export function watchModes() {
  let tail = "";
  const modes = { full: false, bracketed: false };
  return {
    modes,
    read(data: string) {
      const text = tail + data;
      // 控制序列可能被切在两段输出中间，留一小截和下一段拼起来。
      for (const [, list, on] of text.matchAll(/\x1b\[\?([\d;]+)([hl])/g)) {
        for (const mode of list.split(";")) {
          if (mode === "1049" || mode === "1047" || mode === "47") modes.full = on === "h";
          if (mode === "2004") modes.bracketed = on === "h";
        }
      }
      const cut = text.lastIndexOf("\x1b");
      tail = cut >= 0 && text.length - cut < 24 && !/[a-z]/i.test(text.slice(cut)) ? text.slice(cut) : "";
    },
  };
}

/** 粘贴的文字，变成程序收到的样子。去掉结束记号，免得内容里藏着的命令被当成用户按的键。 */
export function pasteData(text: string, bracketed: boolean) {
  const clean = text.replace(/\r\n?|\n/g, "\r").replaceAll("\x1b[201~", "");
  return bracketed ? `\x1b[200~${clean}\x1b[201~` : clean;
}

/** 文字里的网址，不重复，最后出现的在前面。 */
export function linksIn(text: string, most = 8) {
  const found = (text.match(/https?:\/\/[^\s"'<>`|，。；：！？、（）【】《》“”]+/g) ?? []).map((url) => url.replace(/[.,;:!?)\]}]+$/, ""));
  return [...new Set(found.reverse())].slice(0, most);
}

/** 选中的文字是不是都在同一行里。空格不算，网页选中时会少掉一些。 */
export function inOneLine(text: string, picked: string) {
  const squeeze = (part: string) => part.replace(/\s+/g, "");
  const want = squeeze(picked);
  return text.split("\n").some((line) => squeeze(line).includes(want));
}

export interface TerminalMatch {
  /** 第几行，从 0 开始。 */
  line: number;
  text: string;
  /** 每一处在这一行里的位置。 */
  at: number[];
}

/** 有这几个字的行，不分大小写。 */
export function findLines(lines: string[], word: string): TerminalMatch[] {
  const want = word.toLowerCase();
  if (!want) return [];
  const found: TerminalMatch[] = [];
  lines.forEach((text, line) => {
    const low = text.toLowerCase();
    const at: number[] = [];
    for (let from = low.indexOf(want); from >= 0; from = low.indexOf(want, from + want.length)) at.push(from);
    if (at.length) found.push({ line, text, at });
  });
  return found;
}
