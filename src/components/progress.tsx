import { split, View } from "nsh";
import { Progress as BaseProgress, type ProgressProps as BaseProgressProps } from "nsh/base";
import { textPart } from "../lib/part";

export type ProgressProps = Omit<BaseProgressProps, "trackClass" | "trackStyle" | "indicatorClass" | "indicatorStyle">;

/** 进度条，`value` 从 0 到 100。不知道进度时用 `indeterminate`。上方可以放 `ProgressLabel` 和 `ProgressValue`。 */
export function Progress(props: ProgressProps) {
  const [own, rest] = split(props, ["class", "children"]);
  return (
    <BaseProgress
      {...rest}
      class={`w-full flex-col-reverse gap-3 ${own.class ?? ""}`}
      trackClass="h-1 w-full overflow-hidden rounded-full bg-muted"
      indicatorClass={`h-full rounded-full bg-primary ${props.indeterminate ? "w-1/3 animate-pulse motion-reduce:animate-none" : ""}`}
    >
      <If when={own.children}>
        <View class="flex-row items-center gap-3">{own.children}</View>
      </If>
    </BaseProgress>
  );
}

/** 进度条上方左边的文字。 */
export const ProgressLabel = textPart("flex-1 text-sm font-medium text-foreground");

/** 进度条上方右边的数值。 */
export const ProgressValue = textPart("text-sm text-muted-foreground tabular-nums");
