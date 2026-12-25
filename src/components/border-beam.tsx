import type { JSX } from "nsh";
import { Canvas, cleanup, createAnimatedValue, effect, reduceMotion, token, View } from "nsh";
import { themeSize } from "../lib/theme-size";

export interface BorderBeamProps {
  /** 要加流光的内容，一般是 `Card`。 */
  children?: JSX.Element;
  /** 圆角，和里面的内容一致，默认 `xl`（`Card` 的圆角）。 */
  rounded?: "none" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl";
  /** 从尾到头的颜色，任意 CSS 颜色。默认是主题的 `primary`；主题色用 `token("chart-1")` 取。 */
  colors?: string[];
  /** 一条流光的长度，默认 100。 */
  size?: number;
  /** 线宽，默认 1.5。 */
  lineWidth?: number;
  /** 同时有几条，均匀分布，默认 1。 */
  count?: number;
  /** 转一圈的秒数，默认 6。 */
  duration?: number;
  /** 是否显示，默认 `true`。用它做成悬停时、生成时才亮。 */
  active?: boolean;
  /** 追加的 class。 */
  class?: string;
  testID?: string;
}

/** 一条流光叠几层画出来：每层从头开始，一层比一层短，尾巴就淡下去。 */
const layers = 14;

/** 边框流光：一道光沿着内容的边框转。只是装饰，不能代替焦点或出错的样式。 */
export function BorderBeam(props: BorderBeamProps) {
  const turn = createAnimatedValue(0);
  const active = () => props.active !== false;
  effect(() => {
    if (!active() || reduceMotion()) return;
    turn.keyframes([0, 1], { duration: (props.duration ?? 6) * 1000, iterations: "infinite", easing: "linear" });
    cleanup(() => void turn.stop());
  });
  return (
    <View testID={props.testID} class={`relative ${props.class ?? ""}`}>
      {props.children}
      <Canvas
        accessibilityElementsHidden
        class={`pointer-events-none absolute inset-0 transition-opacity duration-300 motion-reduce:transition-none ${active() ? "" : "opacity-0"}`}
        draw={(cx, { width, height }) => {
          const line = props.lineWidth ?? 1.5;
          const half = line / 2;
          const [w, h] = [width - line, height - line];
          if (w <= 0 || h <= 0) return;
          const rounded = props.rounded ?? "xl";
          const r = Math.min(rounded === "none" ? 0 : Math.max(0, themeSize(`radius-${rounded}`) - half), w / 2, h / 2);
          const colors = props.colors?.length ? props.colors : [token("primary")];
          cx.lineWidth = line;
          cx.lineCap = "butt";
          cx.beginPath();
          cx.moveTo(half + r, half);
          cx.lineTo(half + w - r, half);
          cx.arc(half + w - r, half + r, r, -Math.PI / 2, 0);
          cx.lineTo(half + w, half + h - r);
          cx.arc(half + w - r, half + h - r, r, 0, Math.PI / 2);
          cx.lineTo(half + r, half + h);
          cx.arc(half + r, half + h - r, r, Math.PI / 2, Math.PI);
          cx.lineTo(half, half + r);
          cx.arc(half + r, half + r, r, Math.PI, Math.PI * 1.5);
          cx.closePath();
          if (reduceMotion()) {
            // 不动的一圈，仍然看得出这块是重点。
            cx.strokeStyle = colors[colors.length - 1];
            cx.globalAlpha = 0.6;
            cx.stroke();
            return;
          }
          const around = 2 * (w + h) - 8 * r + 2 * Math.PI * r;
          const apart = around / Math.max(1, Math.round(props.count ?? 1));
          const length = Math.min(props.size ?? 100, apart * 0.9);
          for (let i = 0; i < layers; i++) {
            const dash = length * (1 - i / layers);
            cx.strokeStyle = colors[Math.min(colors.length - 1, Math.floor((i / layers) * colors.length))];
            cx.globalAlpha = 0.12 + (0.5 * i) / layers;
            cx.setLineDash([dash, apart - dash]);
            // 头的位置每层都一样：短的往前挪。
            cx.lineDashOffset = turn.mul(-around).sub(length - dash);
            cx.stroke();
          }
        }}
      />
    </View>
  );
}
