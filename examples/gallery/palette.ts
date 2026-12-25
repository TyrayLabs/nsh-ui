// 首页“换个颜色试试”用的几组主色。
import { setTheme, signal } from "nsh";
import { theme } from "tyray-nsh-ui";

interface Tone {
  primary: string;
  text: string;
  ring: string;
}

/** 一组主色：浅色和深色各一套，文字压在主色上都看得清。 */
interface Palette {
  name: string;
  light?: Tone;
  dark?: Tone;
}

export const palettes: Record<string, Palette> = {
  neutral: { name: "黑白" },
  blue: {
    name: "蓝",
    light: { primary: "#1d4ed8", text: "#ffffff", ring: "#60a5fa" },
    dark: { primary: "#93c5fd", text: "#172554", ring: "#3b82f6" },
  },
  violet: {
    name: "紫",
    light: { primary: "#6d28d9", text: "#ffffff", ring: "#a78bfa" },
    dark: { primary: "#c4b5fd", text: "#2e1065", ring: "#8b5cf6" },
  },
  rose: {
    name: "玫红",
    light: { primary: "#be123c", text: "#ffffff", ring: "#fb7185" },
    dark: { primary: "#fda4af", text: "#4c0519", ring: "#f43f5e" },
  },
  orange: {
    name: "橙",
    light: { primary: "#c2410c", text: "#ffffff", ring: "#fb923c" },
    dark: { primary: "#fdba74", text: "#431407", ring: "#f97316" },
  },
  green: {
    name: "绿",
    light: { primary: "#15803d", text: "#ffffff", ring: "#4ade80" },
    dark: { primary: "#86efac", text: "#052e16", ring: "#22c55e" },
  },
};

/** 圆角：直角、默认、更圆。 */
export const corners: Record<string, { name: string; radius: string }> = {
  square: { name: "直角", radius: "0rem" },
  default: { name: "默认", radius: "0.625rem" },
  round: { name: "更圆", radius: "1rem" },
};

export const palette = signal("neutral");
export const corner = signal("default");

/** 换主色或圆角，整个应用一起变。 */
export function restyle(next: { palette?: string; corner?: string }) {
  if (next.palette) palette.set(next.palette);
  if (next.corner) corner.set(next.corner);
  const { cssVars } = theme;
  const tone = (look: "light" | "dark") => {
    const chosen = palettes[palette()][look];
    if (!chosen) return cssVars[look];
    return { ...cssVars[look], primary: chosen.primary, "primary-foreground": chosen.text, ring: chosen.ring };
  };
  setTheme({
    cssVars: {
      ...cssVars,
      theme: { ...cssVars.theme, radius: corners[corner()].radius },
      light: tone("light"),
      dark: tone("dark"),
    },
  });
}
