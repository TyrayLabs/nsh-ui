import { View } from "nsh";

/** 骨架屏：内容加载时的占位块，大小和圆角用 class 给。读屏软件会跳过。 */
export function Skeleton(props: { class?: string; testID?: string }) {
  return (
    <View
      testID={props.testID}
      accessibilityElementsHidden
      class={`animate-pulse rounded-md bg-muted motion-reduce:animate-none ${props.class ?? ""}`}
    />
  );
}
