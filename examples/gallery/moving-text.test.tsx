// 文字动效：八个组件共用一套做法，测试放在一起。
import { expect, test } from "nsh/test";
import { layoutBoard } from "../../src/lib/board";
import { letters, pieces } from "../../src/lib/moving-text";
import { gallery, reveal } from "./testing";

test("拆字：英文按词，中文按字，标点跟着字，拼回去一字不差", () => {
  expect(pieces("你好，world! 再见。")).toEqual(["你", "好，", "world!", " ", "再", "见。"]);
  expect(pieces("读“三个”字")).toEqual(["读", "“三", "个”", "字"]);
  for (const text of ["第一行\n\n第二行  End.", "《书》（一）——“引号”……", "a，，b 。c", "👨‍👩‍👧 一家人"]) expect(pieces(text).join("")).toBe(text);
  expect(letters("a👨‍👩‍👧é")).toEqual(["a", "👨‍👩‍👧", "é"]);
});

test("翻页板排字：居中、按词换行、太长的词拆开、放不下的不显示", () => {
  const show = (...args: Parameters<typeof layoutBoard>) => {
    const cells = layoutBoard(...args);
    return Array.from({ length: args[2] }, (_, row) => cells.slice(row * args[1], (row + 1) * args[1]).join(""));
  };
  expect(show("hi", 6, 3, "center")).toEqual(["      ", "  HI  ", "      "]);
  expect(show("hi", 6, 2, "start")).toEqual(["HI    ", "      "]);
  expect(show("good day sir", 8, 2, "start")).toEqual(["GOOD DAY", "SIR     "]);
  expect(show("abcdefgh", 5, 2, "start")).toEqual(["ABCDE", "FGH  "]);
  expect(show("一\n二\n三", 3, 2, "start")).toEqual(["一  ", "二  "]);
});

test("轮流换词：词会换，说明跟着换，读屏念全部的词", async () => {
  const app = await gallery("text-flip");
  expect(app.accessibility("id:basic")?.name).toBe("专注、默契、有创造力");
  expect(app.texts("id:trip-detail")[0]).toBe("大理 · 3 天");
  await app.waitUntil(() => app.texts("id:trip-detail")[0] === "青岛 · 2 天");
  expect(app.count("id:trip-place >> text:青岛")).toBe(1);
});

test("轮流换词：宽度跟着词变，暂停后不再换", async () => {
  const app = await gallery("text-flip");
  const width = () => app.layout("id:basic")?.width ?? 0;
  const before = width();
  await app.waitFor("id:basic >> text:有创造力", { timeout: 8000 });
  expect(width()).toBeGreaterThan(before);
  await app.press("id:toggle");
  const words = app.texts("id:paused");
  await app.wait(1500);
  expect(app.texts("id:paused")).toEqual(words);
});

test("打字机：逐字打出来，位置一开始就留好，读屏念整句", async () => {
  const app = await gallery("typewriter");
  const box = app.layout("id:single");
  expect(app.accessibility("id:single")?.name).toBe("你好，今天想写点什么？");
  expect(app.accessibility("id:single")?.role).toBe("header");
  expect(app.accessibility("id:single")?.level).toBe(3);
  await app.wait(2200);
  expect(app.layout("id:single")).toEqual(box);
});

test("打字机：按了才开始，再按清空；几句轮流打", async () => {
  const app = await gallery("typewriter");
  const shown = (id: string) => app.texts(`id:${id}-text`).join("");
  await reveal(app, "id:start");
  await app.press("id:start");
  await app.waitFor("text:清空");
  const seen = new Set<string>();
  await app.waitUntil(() => {
    seen.add(shown("several"));
    return seen.size > 3;
  });
});

test("逐词淡入：回答写完能换一个，藏起来能再放", async () => {
  const app = await gallery("text-reveal");
  await app.waitUntil(() => app.enabled("id:again"), { timeout: 8000 });
  expect(app.accessibility("id:answer")?.name).toContain("留一个就够了。");
  await app.press("id:again");
  await app.waitUntil(() => app.accessibility("id:answer")?.name?.startsWith("这篇") ?? false);
  expect(app.accessibility("id:english")?.name).toBe("Good tools disappear. You notice the work, not the thing you did it with.");
  await reveal(app, "id:toggle");
  await app.press("id:toggle");
  await app.waitFor("text:放一遍");
  await app.press("id:toggle");
  await app.waitFor("text:藏起来");
});

test("乱码：解开后是原文，没解开时读屏也念原文", async () => {
  const app = await gallery("scramble-text");
  const shown = (id: string) => app.texts(`id:${id}-text`).join("");
  await app.waitUntil(() => shown("mixed") === "Flight NSH-2048, Gate 17", { timeout: 5000 });
  await app.press("id:next");
  expect(app.accessibility("id:change")?.name).toBe("信号来自四十光年外");
  await app.waitUntil(() => shown("change") === "信号来自四十光年外");
  await reveal(app, "id:hover");
  expect(shown("hover-text")).not.toBe("凶手就是管家");
  expect(shown("hover-text").length).toBe(6);
  await app.hover("id:hover");
  await app.waitUntil(() => shown("hover-text") === "凶手就是管家");
});

test("流动和抖动的字：里面是真的文字，读屏念得出来", async () => {
  const app = await gallery("canvas-text");
  expect(app.count("id:basic >> text:Lightning 闪电")).toBe(1);
  await reveal(app, "id:toggle");
  await app.press("id:toggle");
  await app.waitFor("text:继续流动");
  const wobbly = await gallery("squiggly-text");
  expect(wobbly.count("id:basic >> text:How many drinks? 再来一杯")).toBe(1);
  expect(wobbly.accessibility("id:basic")?.name).toBe("How many drinks? 再来一杯");
});

test("荧光笔：整句一字不差，标题有级别，能擦掉再划", async () => {
  const app = await gallery("text-highlight");
  expect(app.accessibility("id:basic")?.name).toBe("写作的秘诀是删掉你最得意的那一句。");
  expect(app.accessibility("id:centered")?.level).toBe(3);
  await reveal(app, "id:toggle");
  await app.press("id:toggle");
  await app.waitFor("text:重新划一遍");
});

test("翻页板：形状跟着格子数，内容变了读屏名字也变", async () => {
  const app = await gallery("flip-board");
  expect(app.accessibility("id:hall")?.name).toBe("CA1831 上海 登机 MU5102 杭州 准点 CZ3904 广州 晚点");
  await app.press("id:board-weather");
  await app.waitUntil(() => app.accessibility("id:hall")?.name === "杭州 小雨 19-24°C 出门记得带伞");
  const mine = app.layout("id:mine")!;
  expect(mine.width / mine.height).toBeGreaterThan(3);
  await reveal(app, "id:add");
  await app.press("id:add");
  await app.waitUntil(() => app.accessibility("id:count")?.name === "1025");
});

test("减少动态效果：直接显示结果", async () => {
  const typed = await gallery("typewriter", { reducedMotion: true });
  expect(typed.texts("id:single-text").join("")).toBe("你好，今天想写点什么？");
  const solved = await gallery("scramble-text", { reducedMotion: true });
  expect(solved.texts("id:mixed-text").join("")).toBe("Flight NSH-2048, Gate 17");
});
