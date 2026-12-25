import { expect, test } from "nsh/test";
import { focused, gallery, reveal, tabTo } from "./testing";

test("六种闪法各一张，比例 5:7，读屏念名字", async () => {
  const app = await gallery("holo-card");
  for (const foil of ["rainbow", "cosmos", "laser", "crystal", "burst", "gold"]) expect(app.count(`id:foil-${foil}`)).toBe(1);
  const card = app.layout("id:foil-gold")!;
  expect(card.width / card.height).toBeCloseTo(5 / 7, 1);
  expect(app.accessibility("id:foil-gold")?.name).toBe("鎏金龙，鎏金闪卡");
});

test("图鉴：点小图换卡，名字和能力跟着变", async () => {
  const app = await gallery("holo-card");
  expect(app.texts("id:featured-name")).toEqual(["星渊鲸"]);
  await app.press("id:pick-lion");
  await app.waitUntil(() => app.texts("id:featured-name")[0] === "炉心狮");
  expect(app.accessibility("id:pick-lion")?.selected).toBe(true);
  expect(app.accessibility("id:featured")?.name).toBe("炉心狮，放射闪卡");
});

test("抽一张一定换成别的，抽的时候不能连按", async () => {
  const app = await gallery("holo-card");
  for (let i = 0; i < 3; i++) {
    const before = app.texts("id:featured-name")[0];
    await app.press("id:draw");
    await app.waitUntil(() => app.texts("id:featured-name")[0] !== before);
    await app.waitUntil(() => app.enabled("id:draw"));
  }
});

test("翻面：背面平时不在，翻过去才出现，翻回来就撤掉", async () => {
  const app = await gallery("holo-card", { reducedMotion: true });
  await reveal(app, "id:member");
  expect(app.count("id:member >> text:到店出示")).toBe(0);
  await app.press("id:member");
  await app.waitFor("id:member >> text:到店出示");
  expect(app.accessibility("id:member")?.name).toBe("会员卡背面，按一下看正面");
  await app.press("id:member");
  await app.waitFor("id:member >> text:到店出示", { state: "gone" });
});

test("能点击的卡有键盘焦点，回车翻面；只看的卡不占停靠点", async () => {
  const app = await gallery("holo-card");
  await tabTo(app, "id:member");
  expect(focused(app, "id:member")).toBe(true);
  await app.keyboard.press("enter");
  await app.waitFor("id:member >> text:到店出示");
  expect(app.accessibility("id:member")?.role).toBe("button");
  expect(app.accessibility("id:foil-gold")?.role).toBe("group");
});
