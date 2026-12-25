import { token } from "nsh";

/** Tailwind 自带的数值。项目没有调用 `applyTheme()`、也没在主题里写时，class 用的就是这些。 */
const standard = {
  "radius-sm": 4,
  "radius-md": 6,
  "radius-lg": 8,
  "radius-xl": 12,
  "radius-2xl": 16,
  "radius-3xl": 24,
  "text-sm": 14,
  "text-base": 16,
  "text-lg": 18,
};

/** 主题里的圆角或字号，给画布和着色器用。`token` 只认得项目主题里写了的名字，读不到时用 Tailwind 的数值。 */
export function themeSize(name: keyof typeof standard): number {
  const value = (token as (name: string) => unknown)(name);
  return typeof value === "number" ? value : standard[name];
}
