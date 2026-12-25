import { expect, open, test } from "nsh/test";
import { groups } from "./pages";

// 页面多，一组一个测试，不会超时。
for (const group of groups)
  test(`侧边栏能打开每一页：${group.title}`, async () => {
    const app = await open("fixtures/Gallery.tsx", { width: 1120, height: 900, platform: "windows" });
    for (const page of group.pages) {
      await app.press(`id:page-${page.id}`);
      await app.waitFor(`text:${page.description}`);
      expect(app.accessibility(`id:page-${page.id}`)?.selected).toBe(true);
    }
  });

test("能切换深浅色", async () => {
  const app = await open("fixtures/Gallery.tsx", { width: 1120, height: 900, platform: "windows", colorScheme: "light" });
  expect(app.accessibility("id:appearance")?.name).toBe("切换到深色");
  await app.press("id:appearance");
  expect(app.accessibility("id:appearance")?.name).toBe("切换到浅色");
  await app.press("id:appearance");
  expect(app.accessibility("id:appearance")?.name).toBe("切换到深色");
});

test("搜索中英文名都能找到组件，回车打开第一个", async () => {
  const app = await open("fixtures/Gallery.tsx", { width: 1120, height: 900, platform: "windows" });
  await app.type("id:find", "滑块");
  await app.waitFor("id:page-input", { state: "gone" });
  expect(app.count("role:tab")).toBe(1);
  await app.clear("id:find");
  await app.type("id:find", "slider");
  await app.submit("id:find");
  await app.waitFor("role:header[Slider]");
  expect(app.accessibility("id:page-slider")?.selected).toBe(true);
  await app.clear("id:find");
  await app.type("id:find", "没有这个");
  await app.waitFor("text:没有找到这个组件");
});
