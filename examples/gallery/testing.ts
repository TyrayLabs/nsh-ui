// 测试共用的工具。
import { type App, open } from "nsh/test";
import { pages } from "./pages";

/** 打开展示程序的某一页。 */
export async function gallery(id: string, options: { colorScheme?: "light" | "dark"; reducedMotion?: boolean; clipboard?: string; fontScale?: number; uiScale?: number } = {}) {
  const page = pages.find((p) => p.id === id);
  if (!page) throw new Error(`没有这一页：${id}`);
  const app = await open("fixtures/Gallery.tsx", { width: 1120, height: 900, platform: "windows", colorScheme: "light", ...options });
  await app.press(`id:page-${id}`);
  await app.waitFor(`text:${page.description}`);
  return app;
}

/** 把页面滚到能看见这个控件。鼠标滚轮只对窗口里看得见的东西有效。 */
export async function reveal(app: App, selector: string) {
  await app.scroll("id:page", (app.layout(selector)?.y ?? 0) - 150);
}

/** 这个控件有没有画出键盘焦点的光环（3 宽）。 */
export function focused(app: App, selector: string) {
  return (app.viewStyle(selector)?.boxShadow ?? []).some((layer) => layer.spread === 3);
}

/** 一直按 Tab（侧边栏只占一个停靠点），直到键盘焦点到达这个控件。桌面上点击不会给控件键盘焦点。 */
export async function tabTo(app: App, selector: string) {
  for (let stops = 0; !focused(app, selector); stops++) {
    if (stops > 60) throw new Error(`Tab 到不了 ${selector}`);
    await app.keyboard.press("tab");
    await app.wait(20);
  }
}
