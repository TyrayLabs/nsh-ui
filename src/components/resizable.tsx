import { split } from "nsh";
import {
  ResizablePanelGroup as BaseResizablePanelGroup,
  type ResizablePanelGroupProps as BaseResizablePanelGroupProps,
} from "nsh/base";

export interface ResizablePanelGroupProps
  extends Omit<BaseResizablePanelGroupProps, "axis" | "handleClass" | "handleStyle" | "handleThumbClass" | "handleThumbStyle" | "renderHandle"> {
  /** 面板的排列方向，默认横向。 */
  orientation?: "horizontal" | "vertical";
  /** 分隔条中间显示一个小把手，默认不显示。 */
  withHandle?: boolean;
}

/**
 * 一组可以拖动分隔条改变大小的面板。相邻两个 `ResizablePanel` 之间自动有分隔条，
 * 用 Tab 移到分隔条后，方向键每次移动 10。`handleAccessibilityLabel` 写分隔条调整的是什么。
 */
export function ResizablePanelGroup(props: ResizablePanelGroupProps) {
  const [own, rest] = split(props, ["orientation", "withHandle"]);
  return (
    <BaseResizablePanelGroup
      {...rest}
      axis={own.orientation}
      handleClass="bg-border group-focus-visible:bg-ring group-focus-visible:ring-1 group-focus-visible:ring-ring"
      handleThumbClass={own.withHandle ? "h-6 w-1 rounded-lg bg-border group-focus-visible:bg-ring" : undefined}
    />
  );
}

/** 一个面板。大小以点为单位：`size` 是想要的大小，不写就分剩下的空间；`minSize` 默认 100。 */
export { ResizablePanel, type ResizablePanelProps } from "nsh/base";
