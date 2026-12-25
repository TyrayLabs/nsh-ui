import type { ImageAsset, JSX } from "nsh";
import { themeSize } from "../lib/theme-size";
import { Canvas, token, View } from "nsh";

export interface WatermarkProps {
  /** 水印文字，数组是多行。 */
  content?: string | string[];
  /** 用图片做水印，优先于文字。 */
  image?: string | ImageAsset;
  /** 图片的宽，默认 120。 */
  width?: number;
  /** 图片的高，默认 64。 */
  height?: number;
  /** 旋转角度，默认 -22。 */
  rotate?: number;
  /** 水印之间的横向和纵向间距，默认 `[100, 100]`。 */
  gap?: [number, number];
  /** 离左上角的距离，默认是间距的一半。 */
  offset?: [number, number];
  /** 字号，默认 `base`。 */
  size?: "sm" | "base" | "lg";
  /** 浓淡，0 到 1，默认 0.12。 */
  opacity?: number;
  /** 要盖上水印的内容。 */
  children?: JSX.Element;
  /** 追加的 class。 */
  class?: string;
  testID?: string;
}

/** 给一块内容盖上重复的水印。水印不影响点击，读屏软件也不会念。 */
export function Watermark(props: WatermarkProps) {
  return (
    <View testID={props.testID} class={`relative overflow-hidden ${props.class ?? ""}`}>
      {props.children}
      <Canvas
        accessibilityElementsHidden
        class="pointer-events-none absolute inset-0"
        draw={(cx, { width, height }) => {
          const lines = [props.content ?? []].flat();
          const image = props.image;
          if (!image && lines.length === 0) return;
          const fontSize = themeSize(`text-${props.size ?? "base"}`);
          const lineHeight = fontSize * 1.5;
          cx.font = `${fontSize}px sans-serif`;
          cx.fillStyle = token("foreground");
          cx.globalAlpha = props.opacity ?? 0.12;
          cx.textAlign = "center";
          cx.textBaseline = "middle";
          const boxWidth = image ? (props.width ?? 120) : Math.max(...lines.map((line) => cx.measureText(line).width));
          const boxHeight = image ? (props.height ?? 64) : lineHeight * lines.length;
          const angle = ((props.rotate ?? -22) * Math.PI) / 180;
          // 转过之后占的宽和高，间距从这里算起，水印才不会叠在一起。
          const [cos, sin] = [Math.abs(Math.cos(angle)), Math.abs(Math.sin(angle))];
          const [wide, high] = [boxWidth * cos + boxHeight * sin, boxWidth * sin + boxHeight * cos];
          const [gapX, gapY] = props.gap ?? [100, 100];
          const [left, top] = props.offset ?? [gapX / 2, gapY / 2];
          const [stepX, stepY] = [Math.max(1, wide + gapX), Math.max(1, high + gapY)];
          for (let row = 0; top + row * stepY < height; row++) {
            // 隔行错开半个位置。
            for (let x = left - (row % 2 ? stepX / 2 : 0); x < width; x += stepX) {
              cx.save();
              cx.translate(x + wide / 2, top + row * stepY + high / 2);
              cx.rotate(angle);
              if (image) cx.drawImage(image, -boxWidth / 2, -boxHeight / 2, boxWidth, boxHeight);
              else lines.forEach((line, i) => cx.fillText(line, 0, (i - (lines.length - 1) / 2) * lineHeight));
              cx.restore();
            }
          }
        }}
      />
    </View>
  );
}
