import { expect, test } from "nsh/test";
import { gallery } from "./testing";

test("显示后 5 秒自动消失", async () => {
  const app = await gallery("toast");
  await app.press("id:show-success");
  await app.waitFor("role:status[资料已保存]");
  await app.wait(3500);
  expect(app.shows("text:资料已保存")).toBe(true);
  await app.waitFor("text:资料已保存", { state: "gone", timeout: 4000 });
});

test("操作按钮执行后关闭提示", async () => {
  const app = await gallery("toast");
  await app.press("id:show-action");
  await app.waitFor("text:已删除 3 封邮件");
  await app.wait(500);
  await app.press("text:撤销");
  await app.waitFor("text:邮件已恢复");
  await app.waitFor("text:已删除 3 封邮件", { state: "gone" });
});

test("关闭按钮和 Escape 都能关闭", async () => {
  const app = await gallery("toast");
  await app.press("id:show-default");
  await app.wait(500);
  await app.press("label:关闭提示");
  await app.waitFor("text:日程已创建", { state: "gone" });
  await app.press("id:show-default");
  await app.wait(500);
  await app.keyboard.press("escape");
  await app.waitFor("text:日程已创建", { state: "gone" });
});

test("错误用 alert，会马上念出来", async () => {
  const app = await gallery("toast");
  await app.press("id:show-error");
  await app.waitFor("role:alert[上传失败，网络断开了，请稍后再试。]");
});

test("跟随任务：加载中变成成功", async () => {
  const app = await gallery("toast");
  await app.press("id:show-promise");
  await app.waitFor("text:正在生成报表…");
  expect(app.count("label:加载中")).toBe(1);
  await app.waitFor("text:三月报表已生成");
  expect(app.shows("text:正在生成报表…")).toBe(false);
  await app.press("id:close-all");
  await app.waitFor("text:三月报表已生成", { state: "gone" });
});

test("往右滑走就关闭", async () => {
  const app = await gallery("toast");
  await app.press("id:show-default");
  await app.wait(600);
  await app.drag("text:日程已创建", { x: 200, y: 0 });
  await app.waitFor("text:日程已创建", { state: "gone" });
});
