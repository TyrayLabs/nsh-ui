import { type App, expect, open, test } from "nsh/test";

const start = () => open("fixtures/Live.tsx", { width: 700, height: 1000, platform: "windows", colorScheme: "light" });

for (const id of ["kbd", "badge", "toggle", "bubble", "alert", "card", "item", "attachment", "message", "trace", "avatar"])
  test(`${id}：唯一的子元素变化时会更新`, async () => {
    const app = await start();
    expect(app.texts(`id:${id}`).join("")).toContain("旧");
    await app.press("id:flip");
    expect(app.texts(`id:${id}`).join("")).toContain("新");
  });

test("下拉选择、可筛选选择、日期选择用 Field 的标签当名字", async () => {
  const app = await start();
  expect(app.accessibility("id:fruit")?.name).toMatch(/水果/);
  expect(app.count("role:combobox[城市]")).toBe(1);
  expect(app.accessibility("id:date")?.name).toMatch(/日期/);
});

test("Field 出错或禁用时，里面的选择控件跟着变", async () => {
  const app = await start();
  const calm = app.viewStyle("id:fruit")?.borderColors?.[0];
  await app.press("id:flip");
  await app.wait(300);
  expect(app.viewStyle("id:fruit")?.borderColors?.[0]).not.toBe(calm);
  expect(app.enabled("id:date")).toBe(false);
});

const looks: [string, (app: App) => unknown][] = [
  ["按钮里的图标大小", (app) => app.layout("id:button-icon")?.width],
  ["开关按钮里的图标大小", (app) => app.layout("id:toggle-icon")?.width],
  ["气泡底色", (app) => app.viewStyle("id:bubble")?.backgroundColor],
  ["消息里气泡靠哪边", (app) => app.layout("id:message-bubble")?.x],
  ["卡片标题字号", (app) => app.spanStyle("text:卡片").fontSize],
  ["提示条说明的颜色", (app) => app.spanStyle("text:提示").color],
  ["条目说明的字号", (app) => app.spanStyle("text:条目").fontSize],
  ["附件说明的颜色", (app) => app.spanStyle("text:附件").color],
  ["过程标题的颜色", (app) => app.spanStyle("text:过程").color],
  ["一组头像的大小", (app) => app.layout("id:avatar")?.width],
];

for (const [name, read] of looks)
  test(`${name}：种类、大小或状态变化时跟着变`, async () => {
    const app = await open("fixtures/Look.tsx", { width: 700, height: 1000, platform: "windows", colorScheme: "light" });
    const before = read(app);
    await app.press("id:flip");
    await app.wait(400);
    expect(read(app)).not.toBe(before);
  });
