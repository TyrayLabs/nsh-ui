import { Image } from "nsh";
import { liveContext } from "../lib/live-context";
import { type IconName, icons } from "../icons";

/** 控件给它里面图标的颜色和大小（class）。图标是图片，不会继承文字颜色。 */
export const IconStyle = liveContext("size-4 tint-foreground");

export interface IconProps {
  /** Lucide 图标名。 */
  name: IconName;
  /** 读屏软件念的内容。不写时图标只是装饰，读屏软件会跳过。 */
  label?: string;
  /** 填满里面，例如点亮的星星。默认只画线条。 */
  filled?: boolean;
  /** 追加的 class：`size-*` 改大小，`tint-*` 改颜色。 */
  class?: string;
  testID?: string;
}

/** 图标的 SVG，颜色由 `tint-*` 决定。 */
function source(name: IconName, filled?: boolean) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="${filled ? "#000" : "none"}" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

/** 一个 Lucide 图标。放在控件里时，自动取控件的颜色和大小。 */
export function Icon(props: IconProps) {
  return (
    <Image
      src={source(props.name, props.filled)}
      testID={props.testID}
      role={props.label ? "image" : "none"}
      accessibilityLabel={props.label}
      accessibilityElementsHidden={!props.label}
      class={`shrink-0 ${IconStyle()} ${props.class ?? ""}`}
    />
  );
}
