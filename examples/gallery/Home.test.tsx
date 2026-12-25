import { expect, open, test } from "nsh/test";
import { pages } from "./pages";
import { idOf } from "./route";

const home = (options = {}) => open("App.tsx", { width: 1280, height: 900, platform: "windows", colorScheme: "light", ...options });

test("先看到首页，按钮进到组件页，左上角回来", async () => {
  const app = await home();
  await app.waitFor("role:header[写 nsh 应用，从这里开始]");
  await app.press("id:browse");
  await app.waitFor("role:header[Button]");
  await app.press("id:go-home");
  await app.waitFor("id:browse");
});

test("点一下复制安装命令", async () => {
  const app = await home();
  await app.press("id:copy");
  expect(app.clipboard()).toBe("nsh add github:TyrayLabs/nsh-ui");
  expect(app.accessibility("id:copy")?.name).toBe("已复制");
});

test("每个组件都有链接，能进到它的页面", async () => {
  const app = await home();
  for (const page of pages) expect(app.count(`id:index-${page.id}`)).toBe(1);
  await app.press("id:index-cascader");
  await app.waitFor("role:header[Cascader]");
  expect(app.accessibility("id:page-cascader")?.selected).toBe(true);
});

test("墙上的组件是真的，能操作", async () => {
  const app = await home();
  await app.press("id:wall >> role:radiogroup[给耳机打分] >> role:radio[4 分]");
  expect(app.enabled("id:wall >> role:button[发布评价]")).toBe(true);
});

test("闪卡：桌面三张，手机一张，能进到组件页", async () => {
  const app = await home();
  expect(app.count("id:foils >> role:group")).toBe(3);
  const phone = await home({ width: 390, height: 844, platform: "ios" });
  expect(phone.count("id:foils >> role:group")).toBe(1);
  await phone.press("id:see-foils");
  await phone.waitFor("role:header[HoloCard]");
});

test("图表：快滚到时才放上去，点名字进到它的页面", async () => {
  const app = await home();
  expect(app.count("label:三国人物关系")).toBe(0);
  await app.scroll("id:home-page", app.layout("id:charts")!.y - 200);
  await app.waitFor("label:三国人物关系");
  await app.press("id:chart-graph-chart");
  await app.waitFor("role:header[GraphChart]");
});

test("会动的文字：滚到了才开始翻，点小的进到它的页面", async () => {
  const app = await home();
  expect(app.accessibility("id:words-board")?.name ?? "").toBe("");
  await app.scroll("id:home-page", app.layout("id:words")!.y - 100);
  await app.waitUntil(() => app.accessibility("id:words-board")?.name === "一套代码 桌面和网页都能用");
  await app.press("id:word-canvas-text");
  await app.waitFor("role:header[CanvasText]");
});

test("换主色和圆角，整个网站一起变，默认能换回来", async () => {
  const app = await home();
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

test("从网址认出是哪一页，认不出时是首页", () => {
  expect(idOf("https://tyraylabs.github.io/nsh-ui/?page=rate")).toBe("rate");
  expect(idOf("?page=qr-code")).toBe("qr-code");
  expect(idOf("https://tyraylabs.github.io/nsh-ui/?page=nothing")).toBe("");
  expect(idOf("https://tyraylabs.github.io/nsh-ui/")).toBe("");
  expect(idOf(null)).toBe("");
});

test("手机上：一列，列表收进菜单，选了就关", async () => {
  const app = await home({ width: 390, height: 844, platform: "ios" });
  const wall = app.layout("id:wall >> role:link[看 Rate 的全部用法]");
  expect(wall?.x).toBeLessThan(30);
  await app.press("id:browse");
  await app.waitFor("role:header[Button]");
  expect(app.count("id:find")).toBe(0);
  await app.press("id:menu");
  await app.press("id:page-slider");
  await app.waitFor("role:header[Slider]");
  await app.waitFor("id:find", { state: "gone" });
});
