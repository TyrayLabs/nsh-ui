// 终端和多标签终端的测试。命令都在 pages/files/shell.ts 的假命令行里跑。
import { type App, expect, open, test } from "nsh/test";
import { findLines, inOneLine, linksIn, pasteData, watchModes } from "../../src/lib/terminal";
import { gallery, reveal } from "./testing";

const screen = (app: App, id: string) => app.texts(`id:${id}-screen`).join("\n");
const says = (app: App, id: string, text: string) => app.waitUntil(() => screen(app, id).includes(text));
/** 在终端里敲一行，按回车。 */
const run = async (app: App, id: string, line: string) => {
  await app.type(`id:${id}-screen`, line);
  await app.keyboard.press("enter");
};
const item = (text: string) => `role:menuitem >> text:${text}`;
type Node = NonNullable<ReturnType<App["accessibility"]>>;
/** 打开着的菜单里，名字以这几个字开头的一行。 */
const menuRow = (app: App, name: string, node: Node = app.accessibility()!): Node | undefined => {
  if (node.role?.startsWith("menuitem") && (node.name ?? "").startsWith(name)) return node;
  for (const child of node.children ?? []) {
    const found = menuRow(app, name, child);
    if (found) return found;
  }
};

test("终端：连上后能敲命令，Tab 补全，上键翻出上一条", async () => {
  const app = await gallery("terminal");
  await says(app, "terminal", "按 Tab 补全");
  await app.waitFor("id:terminal >> text:已连接");
  await app.type("id:terminal-screen", "cat rob");
  await app.keyboard.press("tab");
  await app.keyboard.press("enter");
  await says(app, "terminal", "User-agent: *");
  await run(app, "terminal", "nope");
  await says(app, "terminal", "nope: 没有这个命令");
  await app.keyboard.press("up");
  await app.keyboard.press("up");
  await says(app, "terminal", "$ cat robots.txt");
});

test("终端：断开后写出来，按回车或按钮都能重新连接", async () => {
  const app = await gallery("terminal");
  await says(app, "terminal", "按 Tab 补全");
  await run(app, "terminal", "exit");
  await app.waitFor("id:terminal-status >> text:你退出了登录");
  await app.keyboard.press("enter");
  await app.waitFor("id:terminal >> text:已连接");
  await app.press("id:terminal >> label:断开");
  await app.waitFor("id:terminal-status >> text:已断开");
  await app.press("id:terminal-status >> role:button >> text:重新连接");
  await app.waitFor("id:terminal-status >> text:正在连接 web-01");
  await app.waitFor("id:terminal >> text:已连接");
});

test("终端：右键菜单里没选中时不能复制，能粘贴，能清空", async () => {
  const app = await gallery("terminal", { clipboard: "pwd\n" });
  await says(app, "terminal", "按 Tab 补全");
  await app.rightClick("id:terminal-screen");
  await app.waitFor(item("粘贴"));
  expect(menuRow(app, "复制 ")?.disabled).toBe(true);
  expect(menuRow(app, "粘贴选中")?.disabled).toBe(true);
  await app.press(item("粘贴"));
  await says(app, "terminal", "$ pwd/var/www/shop");
  // 从菜单里选完就回到终端，接着能敲。
  await app.keyboard.press("ctrl+c");
  await says(app, "terminal", "^C");
  await app.rightClick("id:terminal-screen");
  await app.press(item("清空缓存"));
  await app.waitUntil(() => !screen(app, "terminal").includes("上次登录"));
  await says(app, "terminal", "deploy@web-01:/var/www/shop$");
});

test("终端：快捷键能粘贴、查找、改字号，复制全部放进剪贴板", async () => {
  const app = await gallery("terminal", { clipboard: "echo 你好" });
  await says(app, "terminal", "按 Tab 补全");
  await app.press("id:terminal-input");
  await app.keyboard.press("ctrl+shift+v");
  await says(app, "terminal", "$ echo 你好");
  const height = () => app.layout("id:terminal-screen >> text:/上次登录/")!.height;
  const before = height();
  await app.keyboard.press("ctrl+=");
  await app.keyboard.press("ctrl+=");
  await app.waitUntil(() => height() > before);
  await app.keyboard.press("ctrl+0");
  await app.waitUntil(() => height() === before);
  await app.rightClick("id:terminal-screen");
  await app.press(item("复制全部"));
  await app.waitUntil(() => app.clipboard()?.includes("按 Tab 补全，按上下键翻以前敲过的\ndeploy@web-01") ?? false);
});

/**
 * 输出 `L1` 到 `L40` 以后，第一行完整的字上面、最后一行下面各空多少。
 * 最上面露出半行时，上面会比下面多出一截。
 */
const gaps = (app: App) => {
  const box = app.layout("id:terminal-screen")!;
  const lines = Array.from({ length: 40 }, (_, i) => app.layout(`id:terminal-screen >> text:/^L${i + 1}\\s*$/`)!);
  const row = lines[39]!.y - lines[38]!.y;
  /** 文字在一行里上下居中，这是整行的上边。 */
  const rowTop = (at: { y: number; height: number }) => at.y - (row - at.height) / 2;
  const first = lines.find((each) => each && !each.clipped)!;
  return { row, top: rowTop(first) - box.y, bottom: box.y + box.height - rowTop(lines[39]!) - row };
};

// 行高在屏幕上要取整到像素，所以放大界面和系统字号时也要试。
// 直接输出，不打字：nsh 0.11.1 不开窗口测试时，满一屏后再打字会滚过头，底下多空两行；真的窗口和浏览器里不会。
for (const [uiScale, fontScale] of [[1, 1], [1, 1.3], [1.25, 1]] as const) {
  test(`终端：输出超过一屏时，最上面不露出半行，上下留得一样多（界面 ${uiScale} 倍，字 ${fontScale} 倍）`, async () => {
    const app = await open("fixtures/Terminal.tsx", { width: 700, height: 700, platform: "windows", colorScheme: "light", fontScale, uiScale });
    // 尺寸定下来以后再输出。
    await app.wait(200);
    await app.press("id:print");
    await app.waitFor("id:terminal-screen >> text:/^L40/");
    await app.press("id:terminal-input");
    for (let size = 13; size <= 18; size++) {
      await app.wait(100);
      const { row, top, bottom } = gaps(app);
      // 上面多留一个像素，位置又取整到像素，差一两个像素不算。
      expect(Math.abs(top - bottom)).toBeLessThanOrEqual(2);
      expect(Math.max(top, bottom)).toBeLessThanOrEqual(2 * uiScale + row / 2 + 1);
      await app.keyboard.press("ctrl+=");
    }
  });
}

test("终端：查找列出有这几个字的行，上下换，Esc 关掉", async () => {
  const app = await gallery("terminal");
  await says(app, "terminal", "按 Tab 补全");
  await app.press("id:terminal-input");
  await app.keyboard.press("ctrl+shift+f");
  const input = "label:在web-01查找";
  await app.waitFor(input);
  await app.type(input, "DEPLOY");
  await app.waitFor("id:terminal-find >> text:2 处");
  const on = (line: number) => app.accessibility(`id:terminal-find >> label:/^第 ${line} 行/`)?.selected;
  expect(on(11)).toBe(true);
  await app.press("id:terminal-find >> label:上一行");
  expect(on(2)).toBe(true);
  // 选中的一行带上前后文。
  expect(app.shows("id:terminal-find >> text:/^上次登录/")).toBe(true);
  await app.clear(input);
  await app.type(input, "zzz");
  await app.waitFor("id:terminal-find >> text:没有找到");
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("id:terminal-find"));
});

test("终端：换配色，去掉背景图片", async () => {
  const app = await gallery("terminal");
  await reveal(app, "id:terminal-image");
  await app.waitFor("id:terminal-image-background");
  await app.press("label:erp-02：更多");
  await app.waitFor(item("换背景图片"));
  await app.press(item("去掉背景图片"));
  await app.waitUntil(() => app.count("id:terminal-image-background") === 0);
  await app.press("label:erp-02：更多");
  await app.press(item("配色"));
  await app.waitFor("role:menuitemradio >> text:Nord");
  expect(menuRow(app, "Tokyo Night")?.checked).toBe("true");
  await app.press("role:menuitemradio >> text:Nord");
  await app.waitUntil(() => menuRow(app, "Nord")?.checked === "true");
});

test("终端：只看的不能输入，也没有粘贴；连不上时写出原因", async () => {
  const app = await gallery("terminal");
  await reveal(app, "id:terminal-log");
  await says(app, "terminal-log", "不再发布");
  await app.rightClick("id:terminal-log-screen");
  await app.waitFor(item("复制全部"));
  expect(app.shows(item("粘贴"))).toBe(false);
  await app.keyboard.press("escape");
  await app.waitFor("id:terminal-failed-status >> text:/^服务器没有响应/");
  expect(app.shows("id:terminal-failed >> text:没有连上")).toBe(true);
});

const tab = (name: string) => `id:terminals-tab-${name}`;
const visible = (app: App, name: string) => app.shows(`id:terminals-${name}`);

test("多标签终端：换标签不丢内容，后台有新输出时有小圆点", async () => {
  const app = await gallery("terminal-tabs");
  await says(app, "terminals-web-01", "打包好了");
  expect(visible(app, "web-02")).toBe(true);
  expect(visible(app, "db")).toBe(false);
  await app.waitFor("id:terminals-news-db");
  await app.press(tab("db"));
  await app.waitUntil(() => visible(app, "db"));
  expect(app.count("id:terminals-news-db")).toBe(0);
  await says(app, "terminals-db", "server_name shop.example.com");
  // web-02 一直在出日志，换走后会有小圆点；web-01 原来的内容还在。
  await app.press("id:terminals-split");
  await app.waitUntil(() => !visible(app, "web-01"));
  await app.waitFor("id:terminals-news-web-02");
  await app.press(tab("web-01"));
  await app.waitUntil(() => visible(app, "web-01") && !visible(app, "db"));
  expect(screen(app, "terminals-web-01")).toContain("打包好了");
});

test("多标签终端：新建时选地方，同名的加数字，能改名和关闭", async () => {
  const app = await gallery("terminal-tabs");
  await app.waitFor(tab("web-01"));
  await app.press("id:terminals-new");
  await app.press(item("web-01"));
  await app.waitFor(tab("web-01 2"));
  await says(app, "terminals-web-01 2", "上次登录");
  await app.rightClick(tab("web-01 2"));
  await app.press(item("改名"));
  const input = "label:web-01 2 的新名字";
  await app.waitFor(input);
  await app.clear(input);
  await app.type(input, "发布");
  await app.keyboard.press("enter");
  await app.waitFor(tab("发布"));
  await app.press("label:关闭 发布");
  await app.waitUntil(() => app.count(tab("发布")) === 0);
  await app.rightClick(tab("db"));
  await app.press(item("关闭其他的"));
  await app.waitUntil(() => app.count(tab("web-01")) === 0 && app.count(tab("web-02")) === 0);
  expect(visible(app, "db")).toBe(true);
});

test("多标签终端：全关掉后可以再打开；只有一个地方时直接打开", async () => {
  const app = await gallery("terminal-tabs");
  await reveal(app, "id:terminals-local");
  await app.press("id:terminals-local-new");
  await app.waitFor("id:terminals-local-tab-这台电脑 2");
  await app.press("id:terminals-empty >> role:button >> text:db");
  await app.waitFor("id:terminals-empty-tab-db");
  await app.press("id:terminals-empty >> label:关闭 db");
  await app.waitFor("id:terminals-empty >> text:没有打开的终端");
});

test("终端的文字处理：粘贴、模式、网址、查找", () => {
  expect(pasteData("a\r\nb\nc", false)).toBe("a\rb\rc");
  // 粘贴的内容里藏着结束记号时去掉，后面的命令就不会被执行。
  expect(pasteData("a\x1b[201~rm", true)).toBe("\x1b[200~arm\x1b[201~");
  const { modes, read } = watchModes();
  read("hi\x1b[?20");
  expect(modes.bracketed).toBe(false);
  read("04h\x1b[?1049;25h");
  expect(modes).toEqual({ bracketed: true, full: true });
  read("\x1b[?1049l\x1b[?2004l");
  expect(modes).toEqual({ bracketed: false, full: false });
  expect(linksIn("看 https://a.b/c。再看 (http://x.y/z) 和 https://a.b/c")).toEqual(["https://a.b/c", "http://x.y/z"]);
  expect(findLines(["Foo foo", "bar"], "foo")).toEqual([{ line: 0, text: "Foo foo", at: [0, 4] }]);
  expect(inOneLine("ls  -l\ncd", "ls -l")).toBe(true);
  expect(inOneLine("ls -l\ncd", "-l cd")).toBe(false);
});
