// 每一页的浅色和深色截图，给人看的。系统真实绘制才能截图，--headless 让窗口不出现在屏幕上。
// 页面多，用 --filter 一次只跑一组：
//   mkdir -p shots && nsh test --target windows --headless --filter 表单 Screenshots.test.tsx
import { expect, open, test } from "nsh/test";
import { groups } from "./pages";

for (const group of groups)
  for (const scheme of ["light", "dark"] as const)
    test(`截图：${group.title} ${scheme}`, async () => {
      const app = await open("fixtures/Gallery.tsx", { width: 1120, height: 1000, platform: "windows", colorScheme: scheme });
      const drawn = await app.screenshot().then(
        () => true,
        () => false,
      );
      if (!drawn) return; // 没有真实绘制，不截图
      for (const page of group.pages) {
        await app.press(`id:page-${page.id}`);
        await app.wait(group.title === "图表" ? 900 : 200); // 图表要等进场动画
        const shot = await app.screenshot(`shots/${scheme}-${page.id}.png`);
        expect(shot.length).toBeGreaterThan(0);
      }
    }, 120000);
