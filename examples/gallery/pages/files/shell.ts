// 展示用的假命令行：在假磁盘里走动，能敲几个常用的命令。程序都在内存里，什么都不会真的执行。
import type { TerminalConnect } from "tyray-nsh-ui";
import { Disk, server } from "./disk";

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
const paint = (code: string) => (text: string) => `\x1b[${code}m${text}\x1b[0m`;
const [bold, dim, red, green, yellow, blue, cyan] = ["1", "2", "31", "32", "33", "34", "36"].map(paint);
/** 汉字占两格，删的时候要退两格。 */
const cells = (char: string) => (/[\u1100-\u115f\u2e80-\ua4cf\uac00-\ud7a3\uf900-\ufaff\ufe30-\ufe6f\uff00-\uff60\uffe0-\uffe6]/.test(char) ? 2 : 1);

const contents: Record<string, string> = {
  "robots.txt": "User-agent: *\nAllow: /\nSitemap: https://shop.example.com/sitemap.xml",
  "shop.conf": "server {\n  listen 443 ssl;\n  server_name shop.example.com;\n  root /var/www/shop;\n}",
  ".bashrc": "alias ll='ls -l'\nexport EDITOR=vim",
  "error.log": `${red("[error]")} 2026-12-25 09:14:02 upstream timed out, client: 10.0.0.31\n${red("[error]")} 2026-12-25 09:14:07 upstream timed out, client: 10.0.0.31\n${yellow("[warn]")} 2026-12-25 09:15:40 retry succeeded`,
};

const names = ["help", "ls", "cd", "pwd", "cat", "echo", "build", "logs", "top", "colors", "clear", "exit"];
const row = (command: string, what: string) => `  ${bold(command)}${" ".repeat(14 - command.length)}${what}`;
const help = [
  "能敲的命令：",
  row("ls cd cat", "在文件夹里走动，看文件"),
  row("build", "一个会动的进度条"),
  row("logs", "一直滚动的日志，按 Ctrl+C 停"),
  row("top", "全屏的程序，按 q 退出"),
  row("colors", "这套配色的 16 种颜色"),
  row("clear exit", "清屏，断开"),
  "按 Tab 补全，按上下键翻以前敲过的",
].join("\n");

interface Options {
  host: string;
  user?: string;
  folder?: string;
  /** 连上以后自动敲的命令。 */
  run?: string[];
  /** 连上要多久。 */
  delay?: number;
}

/** 做一个能给 `Terminal` 用的连接，每次连上都是一台新的假服务器。 */
export function shell({ host, user = "deploy", folder = "/var/www/shop", run = [], delay = 500 }: Options): TerminalConnect {
  return async ({ write, exit, rows, cols }) => {
    await wait(delay);
    const disk = new Disk(server(), 0, user);
    const out = (text: string) => write(text.replaceAll("\n", "\r\n"));
    const size = { rows, cols };
    let at = folder;
    let line = "";
    const past: string[] = [];
    let back = 0;
    /** 正在跑的程序：收到的键给它，`stop` 让它停。 */
    let running: { key?: (data: string) => void; stop: () => void } | undefined;
    let gone = false;

    const home = `/home/${user}`;
    const short = () => (at === home ? "~" : at.startsWith(`${home}/`) ? `~${at.slice(home.length)}` : at);
    const prompt = () => !gone && write(`${bold(green(`${user}@${host}`))}:${bold(blue(short()))}$ `);
    const full = (path = "") => {
      const parts = (path.startsWith("~") ? home + path.slice(1) : path.startsWith("/") ? path : `${at}/${path}`).split("/");
      const steps: string[] = [];
      for (const part of parts) {
        if (part === "..") steps.pop();
        else if (part && part !== ".") steps.push(part);
      }
      return `/${steps.join("/")}`;
    };
    const kind = (path: string) => (path === "/" ? "folder" : disk.under(path).find((file) => file.path === path)?.kind);

    /** 一步一步做的事，中途能被 Ctrl+C 停掉。 */
    const program = async (work: (stopped: () => boolean) => Promise<void>, key?: (data: string) => void) => {
      let stopped = false;
      running = { key, stop: () => (stopped = true) };
      await work(() => stopped || gone);
      running = undefined;
    };

    const commands: Record<string, (...args: string[]) => void | Promise<void>> = {
      help: () => out(`${help}\n`),
      pwd: () => out(`${at}\n`),
      echo: (...words) => out(`${words.join(" ")}\n`),
      clear: () => write("\x1b[H\x1b[2J\x1b[3J"),
      ls: (...args) => {
        const long = args.some((arg) => arg.startsWith("-") && arg.includes("l"));
        const all = args.some((arg) => arg.startsWith("-") && arg.includes("a"));
        const path = full(args.find((arg) => !arg.startsWith("-")));
        if (kind(path) !== "folder") return out(`ls: 没有“${path}”这个文件夹\n`);
        const files = disk.inside(path).filter((file) => all || !file.name.startsWith("."));
        const show = (file: (typeof files)[number]) => (file.kind === "folder" ? bold(blue(file.name)) : /\.(jpg|png|webp)$/.test(file.name) ? paint("35")(file.name) : file.name);
        if (!long) return out(files.length ? `${files.map(show).join("  ")}\n` : "");
        for (const file of files) {
          const bits = [..."rwxrwxrwx"].map((letter, i) => ((file.mode ?? 0) & (0o400 >> i) ? letter : "-")).join("");
          out(`${file.kind === "folder" ? "d" : "-"}${bits} ${user} ${String(Math.round(file.size ?? 4096)).padStart(9)} ${show(file)}\n`);
        }
      },
      cd: (path = "~") => {
        const to = full(path);
        if (kind(to) === "folder") at = to;
        else out(`cd: 没有“${path}”这个文件夹\n`);
      },
      cat: (path) => {
        if (!path) return out("cat: 要看哪个文件？\n");
        const to = full(path);
        const what = kind(to);
        if (!what) return out(`cat: 没有“${path}”这个文件\n`);
        if (what === "folder") return out(`cat: “${path}”是文件夹\n`);
        out(`${contents[to.slice(to.lastIndexOf("/") + 1)] ?? dim("（这个文件是假的，没有内容）")}\n`);
      },
      colors: () => {
        for (const base of [30, 90]) out(`${Array.from({ length: 8 }, (_, i) => `\x1b[${base + i}m██ 文字\x1b[0m`).join(" ")}\n`);
      },
      build: () =>
        program(async (stopped) => {
          out(`${cyan("vite v7.0.0")} 正在打包\n`);
          write("\x1b[?25l");
          for (let done = 0; done <= 100 && !stopped(); done += 4) {
            const full = Math.round((done / 100) * 24);
            write(`\r${green("█".repeat(full))}${dim("░".repeat(24 - full))} ${String(done).padStart(3)}%`);
            await wait(45);
          }
          write("\x1b[?25h");
          out(stopped() ? "\n" : `\n${green("✓")} 打包好了，用了 1.24 秒\n预览 https://shop.example.com/preview\n`);
        }),
      logs: () =>
        program(async (stopped) => {
          const paths = ["/", "/cart", "/api/orders", "/assets/index.js", "/api/login"];
          for (let i = 0; !stopped(); i++) {
            const bad = i % 7 === 5;
            out(`${dim(`10.0.0.${20 + (i % 9)}`)} GET ${paths[i % paths.length]} ${bad ? red("502") : green("200")} ${12 + ((i * 37) % 180)}ms\n`);
            await wait(260);
          }
        }),
      top: () => {
        let stop = () => {};
        return program(
          async (stopped) => {
            stop = () => running?.stop();
            write("\x1b[?1049h\x1b[?25l");
            for (let i = 0; !stopped(); i++) {
              const load = (n: number) => (((i * 13 + n * 29) % 60) / 2 + 2).toFixed(1).padStart(5);
              const lines = ["nginx", "node", "postgres", "redis-server", "sshd"].map((name, n) => `${String(812 + n * 97).padStart(6)} ${user.padEnd(8)} ${load(n)} ${load(n + 3)}  ${name}`);
              write(`\x1b[H\x1b[2J${bold("进程 5 个，已经开机 41 天")}   ${dim("按 q 退出")}\r\n\r\n\x1b[7m   PID 用户       CPU   内存  命令${" ".repeat(Math.max(0, size.cols - 34))}\x1b[0m\r\n${lines.join("\r\n")}`);
              for (let n = 0; n < 8 && !stopped(); n++) await wait(80);
            }
            write("\x1b[?25h\x1b[?1049l");
          },
          (data) => data === "q" && stop(),
        );
      },
      exit: () => {
        gone = true;
        out("再见\n");
        exit("你退出了登录");
      },
    };

    const enter = async () => {
      write("\r\n");
      const [name, ...args] = line.trim().split(/\s+/);
      if (line.trim() && past.at(-1) !== line) past.push(line);
      back = past.length;
      line = "";
      if (name) {
        const command = Object.hasOwn(commands, name) ? commands[name] : undefined;
        if (command) await command(...args);
        else out(`${name}: 没有这个命令，敲 help 看看有哪些\n`);
      }
      prompt();
    };
    const erase = () => write("\b \b".repeat([...line].reduce((all, char) => all + cells(char), 0)));
    const replace = (next: string) => {
      erase();
      line = next;
      write(line);
    };
    const complete = () => {
      const word = line.split(" ").at(-1) ?? "";
      const first = !line.includes(" ");
      const cut = word.lastIndexOf("/") + 1;
      const options = first ? names : disk.inside(full(word.slice(0, cut))).map((file) => file.name + (file.kind === "folder" ? "/" : ""));
      const fits = options.filter((name) => name.startsWith(word.slice(cut)));
      if (fits.length !== 1) return write("\x07");
      const rest = fits[0].slice(word.length - cut) + (first ? " " : "");
      line += rest;
      write(rest);
    };
    const key = async (data: string) => {
      if (data === "\r") return enter();
      if (data === "\x7f") {
        const last = [...line].at(-1);
        if (!last) return;
        line = line.slice(0, -last.length);
        write("\b \b".repeat(cells(last)));
      } else if (data === "\x03") {
        write("^C\r\n");
        line = "";
        prompt();
      } else if (data === "\f") {
        write("\x1b[H\x1b[2J");
        prompt();
        write(line);
      } else if (data === "\t") complete();
      else if (data === "\x1b[A" || data === "\x1b[B") {
        back = Math.min(past.length, Math.max(0, back + (data === "\x1b[A" ? -1 : 1)));
        replace(past[back] ?? "");
      } else if (data >= " ") {
        line += data;
        write(data);
      }
    };

    // 一次可能来好几个键（粘贴），一个一个做，前一个命令做完再做后面的。
    let queue = Promise.resolve();
    const input = (data: string) => {
      if (running) {
        if (data === "\x03") {
          write("^C\r\n");
          running.stop();
        } else running.key?.(data);
        return;
      }
      for (const one of data.match(/\x1b\[[\d;]*[~A-Za-z]|[\s\S]/gu) ?? []) queue = queue.then(() => key(one));
    };

    out(`${dim("上次登录：12 月 24 日 21:40，来自 10.0.0.8")}\n`);
    prompt();
    for (const command of run) input(`${command}\r`);
    return {
      write: input,
      resize: (next) => Object.assign(size, next),
      close: () => {
        gone = true;
        running?.stop();
      },
    };
  };
}
