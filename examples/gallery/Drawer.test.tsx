import { expect, test } from "nsh/test";
import { gallery } from "./testing";

test("贴着底边打开，按钮可以关闭", async () => {
  const app = await gallery("drawer");
  await app.press("id:open-goal");
  await app.waitFor("role:dialog[每日目标]");
  await app.wait(500);
  await app.press("label:增加 10");
  expect(app.shows("text:360")).toBe(true);
  await app.press("id:submit");
  await app.waitFor("role:dialog", { state: "gone" });
});

test("往下拖把手就关闭，拖得不够会弹回", async () => {
  const app = await gallery("drawer");
  await app.press("id:open-goal");
  await app.waitFor("role:dialog");
  await app.wait(500);
  await app.dragAndHold("label:拖动把手", { x: 0, y: 30 });
  await app.wait(300);
  await app.drop();
  await app.wait(500);
  expect(app.shows("role:dialog")).toBe(true);
  await app.drag("label:拖动把手", { x: 0, y: 250 });
  await app.waitFor("role:dialog", { state: "gone" });
});

test("有几个高度时，往上拖停在更高的一档", async () => {
  const app = await gallery("drawer");
  await app.press("id:open-detents");
  await app.waitFor("role:dialog[附近的咖啡馆]");
  await app.wait(500);
  await app.drag("label:拖动把手", { x: 0, y: -300 });
  await app.wait(600);
  expect(app.shows("text:已展开到最高，往下拖收起。")).toBe(true);
});
