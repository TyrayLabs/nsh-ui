import { expect, test } from "nsh/test";
import { gallery } from "./testing";

test("指针停留后出现，移到卡片上不消失，移开后消失", async () => {
  const app = await gallery("hover-card");
  await app.hover("id:fast");
  await app.waitFor("text:/^多云/");
  await app.hover("text:/^多云/");
  await app.wait(400);
  expect(app.shows("text:/^多云/")).toBe(true);
  await app.hover("id:page-button");
  await app.waitFor("text:/^多云/", { state: "gone" });
});

test("默认停留 600 毫秒才出现", async () => {
  const app = await gallery("hover-card");
  await app.hover("id:hover");
  await app.wait(200);
  expect(app.shows("text:tyray-nsh-ui >> text:/^2026/")).toBe(false);
  await app.waitFor("text:2026 年 12 月加入");
});
