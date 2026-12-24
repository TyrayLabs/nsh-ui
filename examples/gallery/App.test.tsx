import { expect, open, test } from "nsh/test";
import { pages } from "./pages";

test("侧边栏能打开每一页", async () => {
  const app = await open("App.tsx", { width: 1120, height: 900, platform: "windows" });
  for (const page of pages) {
    await app.press(`id:page-${page.id}`);
    await app.waitFor(`text:${page.description}`);
    expect(app.accessibility(`id:page-${page.id}`)?.selected).toBe(true);
  }
});

test("能切换深浅色", async () => {
  const app = await open("App.tsx", { width: 1120, height: 900, platform: "windows", colorScheme: "light" });
  expect(app.accessibility("id:appearance")?.name).toBe("切换到深色");
  await app.press("id:appearance");
  expect(app.accessibility("id:appearance")?.name).toBe("切换到浅色");
  await app.press("id:appearance");
  expect(app.accessibility("id:appearance")?.name).toBe("切换到深色");
});
