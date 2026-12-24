import type { JSX } from "nsh";
import { signal, Text, View } from "nsh";
import { Button as BaseButton, Collapsible } from "nsh/base";
import { liveContext } from "../lib/live-context";
import { focusRing } from "../lib/look";
import { type PartProps, viewPart } from "../lib/part";
import { withText } from "../lib/text";
import { Icon, IconStyle } from "./icon";

export type TraceStatus = "running" | "error" | "pending";

export interface TraceLineProps extends PartProps {
  /** 状态：进行中、出错、还没开始。不写表示已完成。 */
  status?: TraceStatus;
}

const Status = liveContext<TraceStatus | undefined>(undefined);

/** 执行过程，从上到下放每一步。 */
export const Trace = viewPart("w-full gap-2");

/** 过程中的一步：图标、标题和补充说明。 */
export function TraceLine(props: TraceLineProps) {
  const failed = () => props.status === "error";
  return (
    <View
      testID={props.testID}
      accessibilityState={{ busy: props.status === "running" }}
      class={`shrink flex-row items-center gap-2 ${props.status === "pending" ? "opacity-60" : ""} ${props.class ?? ""}`}
    >
      <Status.Provider value={props.status}>
        <IconStyle.Provider value={`size-4 ${failed() ? "tint-destructive" : "tint-muted-foreground"}`}>{() => props.children}</IconStyle.Provider>
      </Status.Provider>
    </View>
  );
}

/** 这一步在做什么。进行中时文字会呼吸。 */
export function TraceTitle(props: PartProps) {
  return (
    <Text
      testID={props.testID}
      class={`shrink truncate text-sm ${Status() === "error" ? "text-destructive" : "text-muted-foreground group-hover:text-foreground"} ${
        Status() === "running" ? "animate-pulse motion-reduce:animate-none" : ""
      } ${props.class ?? ""}`}
    >
      {props.children}
    </Text>
  );
}

/** 标题后面的补充，例如耗时、数量。 */
export function TraceDescription(props: PartProps) {
  return (
    <Text testID={props.testID} class={`shrink-0 text-sm text-muted-foreground/70 tabular-nums ${props.class ?? ""}`}>
      {props.children}
    </Text>
  );
}

export interface TraceCollapsibleProps extends PartProps {
  /** 一直显示的那一行，通常是 `TraceLine`。点它展开或收起。 */
  trigger: JSX.Element;
  /** 是否展开。给了就由应用控制。 */
  open?: boolean;
  /** 没给 `open` 时，一开始是否展开。 */
  defaultOpen?: boolean;
  onOpenChange?: (e: { open: boolean }) => void;
}

/** 能展开看细节的一步。 */
export function TraceCollapsible(props: TraceCollapsibleProps) {
  const own = signal(props.defaultOpen ?? false);
  const open = () => props.open ?? own();
  const toggle = () => {
    const next = !open();
    own.set(next);
    props.onOpenChange?.({ open: next });
  };
  return (
    <Collapsible
      open={open()}
      reveal
      class={`w-full ${props.class ?? ""}`}
      content={
        <View class="mt-2 mb-1 ml-2 border-l border-border pr-1 pl-4 text-sm leading-relaxed text-muted-foreground">
          {withText(props.children)}
        </View>
      }
    >
      <BaseButton
        testID={props.testID}
        expanded={open()}
        onPress={toggle}
        class={`group max-w-full flex-row items-center gap-1 self-start rounded-md border border-transparent ${focusRing}`}
      >
        {props.trigger}
        <Icon
          name="chevron-right"
          class={`tint-muted-foreground transition-transform duration-200 motion-reduce:transition-none ${open() ? "rotate-90" : ""}`}
        />
      </BaseButton>
    </Collapsible>
  );
}
