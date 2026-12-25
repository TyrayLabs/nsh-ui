import { type App, expect, open, test } from "nsh/test";
import { pages } from "./pages";
import { idOf } from "./route";

const home = (options = {}) => open("App.tsx", { width: 1280, height: 900, platform: "windows", colorScheme: "light", ...options });
/** 滚到这一段。 */
const scrollTo = (app: App, id: string) => app.scroll("id:home-page", app.layout(`id:${id}`)!.y - 100);

test("第一屏就是能用的应用，按钮进到组件页，左上角回来", async () => {
  const app = await home();
  await app.waitFor("id:app-shop");
  expect(app.layout("id:stage")!.y).toBeLessThan(450);
  // 看板放得下，鼠标经过时不会先滚它。
  const [table, stage] = [app.layout("id:app-shop >> role:table")!, app.layout("id:stage")!];
  expect(table.y + table.height).toBeLessThanOrEqual(stage.y + stage.height);
  await app.press("id:browse");
  await app.waitFor("role:header[Button]");
  await app.press("id:go-home");
  await app.waitFor("id:browse");
});

test("点一下复制安装命令", async () => {
  const app = await home();
  await app.press("id:copy");
  expect(app.clipboard()).toBe("nsh add github:TyrayLabs/tyray-nsh-ui");
  expect(app.accessibility("id:copy")?.name).toBe("已复制");
});

test("窗口里的应用都是真的：看板换天数，聊天有回复，设置能保存，文件能上传，终端能敲命令", async () => {
  const app = await home();
  const sold = () => app.texts("id:app-shop >> text:/^¥[\\d,]+$/")[0];
  const month = sold();
  await app.press("id:app-shop >> text:7 天");
  expect(sold()).not.toBe(month);
  await app.press("id:show-chat");
  await app.type("id:chat-draft", "晚上发版");
  await app.press("label:发送");
  await app.waitFor("id:app-chat >> text:收到，我看一下。");
  await app.press("id:show-settings");
  await app.press("id:sample");
  expect(app.shows("id:app-settings >> text:已保存")).toBe(true);
  await app.press("id:show-files");
  await app.waitFor("id:app-files-local:/Users/me/site/notes.md");
  await app.press("id:app-files-local:/Users/me/site/notes.md");
  await app.press("id:app-files-upload");
  await app.waitFor("id:app-files-remote:/var/www/shop/notes.md");
  await app.press("id:show-shell");
  const screen = "id:app-shell-web-01-screen";
  await app.waitUntil(() => app.texts(screen).join("").includes("按 Tab 补全"));
  await app.type(screen, "pwd");
  await app.keyboard.press("enter");
  await app.waitUntil(() => app.texts(screen).join("").includes("$ pwd/var/www/shop"));
});

test("换成手机宽度，里面的布局跟着变", async () => {
  const app = await home();
  await app.press("id:show-files");
  expect(app.count("id:stage >> label:看哪一边")).toBe(0);
  await app.press("id:frame-phone");
  await app.waitUntil(() => app.layout("id:stage")!.width < 400);
  await app.waitFor("id:stage >> label:看哪一边");
  await app.press("id:show-shell");
  await app.waitFor("id:app-shell-tab-web-01");
  await app.waitUntil(() => app.count("id:app-shell-split") === 0);
});

test("换主色和圆角，整个网站一起变，默认能换回来", async () => {
  const app = await home();
  await app.press("id:show-settings");
  const look = () => [app.viewStyle("id:sample")?.backgroundColor, app.viewStyle("id:sample")?.cornerRadii?.[0]];
  const before = look();
  await app.press("id:palette-blue");
  await app.press("id:corner-square");
  await app.wait(300);
  expect(look()).toEqual(["#1d4ed8ff", undefined]);
  await app.press("id:palette-neutral");
  await app.press("id:corner-default");
  await app.wait(300);
  expect(look()).toEqual(before);
});

test("搜索：Ctrl K 打开，中文也能找，回车进到那一页", async () => {
  const app = await home();
  await app.keyboard.press("mod+k");
  await app.waitFor("id:search-dialog");
  await app.type("id:search-dialog", "级联");
  await app.keyboard.press("enter");
  await app.waitFor("role:header[Cascader]");
});

test("每个组件都有链接，能进到它的页面", async () => {
  const app = await home();
  for (const page of pages) expect(app.count(`id:index-${page.id}`)).toBe(page.id === "theme" ? 0 : 1);
  await app.press("id:index-cascader");
  await app.waitFor("role:header[Cascader]");
  expect(app.accessibility("id:page-cascader")?.selected).toBe(true);
});

test("少见的组件：快滚到时才放上去、开始动，点名字进到它的页面", async () => {
  const app = await home();
  expect(app.count("label:三国人物关系")).toBe(0);
  expect(app.accessibility("id:words-board")?.name ?? "").toBe("");
  await scrollTo(app, "mosaic");
  await app.waitFor("label:三国人物关系");
  await app.waitUntil(() => app.accessibility("id:words-board")?.name === "一套代码 桌面和网页都能用");
  await app.press("id:tile-graph-chart");
  await app.waitFor("role:header[GraphChart]");
});

test("代码旁边的例子能用", async () => {
  const app = await home();
  await app.press("id:review >> role:radio[5 分]");
  await app.press("id:review >> role:button >> text:提交");
  expect(app.shows("id:review >> text:谢谢你的 5 颗星")).toBe(true);
});

test("从网址认出是哪一页，认不出时是首页", () => {
  expect(idOf("https://tyraylabs.github.io/tyray-nsh-ui/?page=rate")).toBe("rate");
  expect(idOf("?page=qr-code")).toBe("qr-code");
  expect(idOf("https://tyraylabs.github.io/tyray-nsh-ui/?page=nothing")).toBe("");
  expect(idOf("https://tyraylabs.github.io/tyray-nsh-ui/")).toBe("");
  expect(idOf(null)).toBe("");
});

test("手机上：没有换宽度的按钮，列表收进菜单，选了就关", async () => {
  const app = await home({ width: 390, height: 844, platform: "ios" });
  expect(app.count("id:frame-phone")).toBe(0);
  expect(app.layout("id:stage")!.x).toBeLessThan(30);
  await app.press("id:browse");
  await app.waitFor("role:header[Button]");
  expect(app.count("id:find")).toBe(0);
  await app.press("id:menu");
  await app.press("id:page-slider");
  await app.waitFor("role:header[Slider]");
  await app.waitFor("id:find", { state: "gone" });
});
