import type { JSX } from "nsh";
import { Text, View } from "nsh";
import { Button as BaseButton } from "nsh/base";
import type { IconName } from "../icons";
import { focusRing } from "../lib/look";
import { withText } from "../lib/text";
import { Icon, IconStyle } from "./icon";

/** 节点的状态。形状也不同，不只靠颜色区分。 */
export type TimelineType = "default" | "ongoing" | "success" | "warning" | "error";

export interface TimelineItem {
  /** 内容：一句话，或任意界面。 */
  content: JSX.Element;
  /** 时间文字。 */
  time?: string;
  /** 内容下面的辅助说明。 */
  extra?: JSX.Element;
  /** 状态，默认 `default`。 */
  type?: TimelineType;
  /** 自己画节点，代替圆点。 */
  dot?: JSX.Element;
  /** 内容放在线的哪一边，只在 `alternate` 时有效，代替自动交替。 */
  position?: "left" | "right";
  /** 给了就整条能点击。 */
  onPress?: () => void;
}

export interface TimelineProps {
  /** 所有节点，从上到下。 */
  items: TimelineItem[];
  /**
   * 线的位置，默认 `left`：
   * `left`、`right` 线靠一边；`center` 线在中间，时间在左、内容在右；`alternate` 内容左右交替。
   */
  mode?: "left" | "right" | "center" | "alternate";
  /** 读屏软件念的名字。 */
  accessibilityLabel?: string;
  /** 追加的 class。 */
  class?: string;
  testID?: string;
}

const marks: Record<"success" | "warning" | "error", { name: IconName; label: string; tint: string }> = {
  success: { name: "circle-check", label: "成功", tint: "tint-foreground" },
  warning: { name: "triangle-alert", label: "警告", tint: "tint-foreground" },
  error: { name: "circle-x", label: "失败", tint: "tint-destructive" },
};

function Dot(props: { type: TimelineType }) {
  const mark = () => (props.type === "default" || props.type === "ongoing" ? undefined : marks[props.type]);
  return (
    <If
      when={mark()}
      else={
        <View
          role={props.type === "ongoing" ? "image" : undefined}
          accessibilityLabel={props.type === "ongoing" ? "进行中" : undefined}
          class={`size-2.5 rounded-full ${
            props.type === "ongoing" ? "bg-primary ring-3 ring-primary/20" : "border-2 border-muted-foreground/50"
          }`}
        />
      }
    >
      {(m) => <Icon name={m().name} label={m().label} class={`size-4 ${m().tint}`} />}
    </If>
  );
}

/** 时间线：按先后排列的事情，例如物流、审批、更新记录。 */
export function Timeline(props: TimelineProps) {
  const mode = () => props.mode ?? "left";
  const split = () => mode() === "center" || mode() === "alternate";
  return (
    <View testID={props.testID} role="list" accessibilityLabel={props.accessibilityLabel} class={`w-full ${props.class ?? ""}`}>
      <Each of={props.items}>
        {(item, index) => {
          const last = () => index() === props.items.length - 1;
          /** 内容在线的左边。 */
          const flipped = () =>
            mode() === "right" || (mode() === "alternate" && (item().position ?? (index() % 2 ? "left" : "right")) === "left");
          const time = () => (
            <If when={item().time}>
              <Text class="text-xs leading-5 text-muted-foreground tabular-nums">{item().time}</Text>
            </If>
          );
          const body = () => (
            <>
              {withText(item().content)}
              <If when={item().extra}>
                <View class="text-sm text-muted-foreground">{withText(item().extra)}</View>
              </If>
              <If when={mode() !== "center"}>{time()}</If>
            </>
          );
          const look = () =>
            `min-w-0 gap-0.5 rounded-md border border-transparent text-sm text-foreground ${flipped() ? "items-end text-right" : "items-start text-left"}`;
          return (
            <View class={`gap-3 ${flipped() ? "flex-row-reverse" : "flex-row"}`}>
              <If when={split()}>
                <View class={`min-w-0 flex-1 pt-px ${flipped() ? "items-start" : "items-end"}`}>
                  <If when={mode() === "center"}>{time()}</If>
                </View>
              </If>
              <View class="w-4 items-center">
                <View class="h-5 items-center justify-center">
                  <IconStyle.Provider value="size-4 tint-foreground">
                    {() => item().dot ?? <Dot type={item().type ?? "default"} />}
                  </IconStyle.Provider>
                </View>
                <If when={!last()}>
                  <View class="my-1 w-px flex-1 bg-border" />
                </If>
              </View>
              <View class={`-mt-px min-w-0 flex-1 ${last() ? "" : "pb-6"}`}>
                <If when={item().onPress} else={<View class={look()}>{body()}</View>}>
                  <BaseButton
                    onPress={() => item().onPress?.()}
                    class={`-mx-2 px-2 transition-colors motion-reduce:transition-none hover:bg-muted ${look()} ${focusRing}`}
                  >
                    {body()}
                  </BaseButton>
                </If>
              </View>
            </View>
          );
        }}
      </Each>
    </View>
  );
}
