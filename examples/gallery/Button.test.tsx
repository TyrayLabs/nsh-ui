import { expect, test } from "nsh/test";
import { focused, gallery, tabTo } from "./testing";

test("点击、回车和空格都能触发", async () => {
  const app = await gallery("button");
  await app.press("id:variant-default");
  await app.waitFor("text:/^按了 1 次/");
  await tabTo(app, "id:variant-default");
  await app.keyboard.press("enter");
  await app.waitFor("text:/^按了 2 次/");
  await app.keyboard.press("space");
  await app.waitFor("text:/^按了 3 次/");
});

test("高度、圆角和 shadcn 一致", async () => {
  const app = await gallery("button");
  const expected: [string, number, number][] = [
    ["xs", 24, 8],
    ["sm", 28, 8],
    ["default", 32, 10],
    ["lg", 36, 10],
  ];
  for (const [size, height, radius] of expected) {
    expect(app.layout(`id:size-${size}`)?.height).toBe(height);
    expect(app.viewStyle(`id:size-${size}`)?.cornerRadii?.[0]).toBe(radius);
    const icon = size === "default" ? "icon" : `icon-${size}`;
    expect(app.layout(`id:size-${icon}`)?.width).toBe(height);
    expect(app.layout(`id:size-${icon}`)?.height).toBe(height);
  }
});

test("颜色来自主题，跟随深浅色", async () => {
  const app = await gallery("button");
  const fill = (variant: string) => app.viewStyle(`id:variant-${variant}`)?.backgroundColor ?? null;
  const light = { primary: fill("default"), secondary: fill("secondary") };
  expect(app.spanStyle("id:variant-default >> text:默认").color).not.toBe(light.primary);
  expect(fill("ghost")).toBeNull();
  expect(fill("link")).toBeNull();
  await app.setColorScheme("dark");
  await app.wait(400);
  expect(fill("default")).not.toBe(light.primary);
  expect(fill("secondary")).not.toBe(light.secondary);
});

test("键盘焦点有光环，鼠标点击没有", async () => {
  const app = await gallery("button");
  await app.press("id:variant-default");
  await app.wait(300);
  expect(focused(app, "id:variant-default")).toBe(false);
  await tabTo(app, "id:variant-default");
  await app.keyboard.press("tab");
  await app.wait(300);
  expect(focused(app, "id:variant-default")).toBe(false);
  expect(focused(app, "id:variant-outline")).toBe(true);
});

test("悬停时链接出现下划线，主要按钮变色", async () => {
  const app = await gallery("button");
  expect(app.spanStyle("id:variant-link >> text:链接").underline).toBe(false);
  await app.hover("id:variant-link");
  expect(app.spanStyle("id:variant-link >> text:链接").underline).toBe(true);
  const rest = app.viewStyle("id:variant-default")?.backgroundColor;
  await app.hover("id:variant-default");
  await app.wait(300);
  expect(app.viewStyle("id:variant-default")?.backgroundColor).not.toBe(rest);
});

test("禁用后不响应，并变半透明", async () => {
  const app = await gallery("button");
  expect(app.enabled("id:disabled-default")).toBe(false);
  expect(app.viewStyle("id:disabled-default")?.opacity).toBe(0.5);
  expect(app.accessibility("id:disabled-default")?.disabled).toBe(true);
});

test("加载中会禁用、显示图标，文字跟着变", async () => {
  const app = await gallery("button");
  expect(app.count("id:save >> label:加载中")).toBe(0);
  await app.press("id:save");
  await app.waitFor("id:save >> text:正在保存");
  expect(app.count("id:save >> label:加载中")).toBe(1);
  expect(app.enabled("id:save")).toBe(false);
  expect(app.accessibility("id:save")?.busy).toBe(true);
  await app.press("id:reset");
  await app.waitFor("id:save >> text:保存");
  expect(app.enabled("id:save")).toBe(true);
});

test("读屏能知道展开状态和图标按钮的名字", async () => {
  const app = await gallery("button");
  expect(app.accessibility("id:expand")?.expanded).toBe(false);
  await app.press("id:expand");
  expect(app.accessibility("id:expand")?.expanded).toBe(true);
  expect(app.accessibility("id:size-icon")?.name).toBe("打开（默认）");
});

test("出错时边框用危险色", async () => {
  const app = await gallery("button");
  await app.wait(300);
  const danger = app.spanStyle("id:variant-destructive >> text:危险").color;
  expect(app.viewStyle("id:invalid-outline")?.borderColors?.[0]).toBe(danger);
});
