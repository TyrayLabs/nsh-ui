import type { JSX } from "nsh";
import { Text, View } from "nsh";
import { liveContext } from "../lib/live-context";
import { type PartProps, textPart } from "../lib/part";
import { IconStyle } from "./icon";

export interface AlertProps extends PartProps {
  /** 种类，默认 `default`；`destructive` 表示出错或危险。 */
  variant?: "default" | "destructive";
  /** 左侧的图标。 */
  icon?: JSX.Element;
  /** 右侧的操作按钮。 */
  action?: JSX.Element;
}

const Destructive = liveContext(false);

/** 页面里的提示条，放 `AlertTitle` 和 `AlertDescription`。 */
export function Alert(props: AlertProps) {
  const destructive = () => props.variant === "destructive";
  return (
    <View
      testID={props.testID}
      role="alert"
      class={`w-full flex-row gap-2 rounded-lg border border-border bg-card px-2.5 py-2 text-sm ${
        destructive() ? "text-destructive" : "text-card-foreground"
      } ${props.class ?? ""}`}
    >
      <IconStyle.Provider value={`size-4 mt-0.5 ${destructive() ? "tint-destructive" : "tint-card-foreground"}`}>
        {() => props.icon}
      </IconStyle.Provider>
      <View class="flex-1 gap-0.5">
        <Destructive.Provider value={destructive()}>{() => props.children}</Destructive.Provider>
      </View>
      {props.action}
    </View>
  );
}

/** 提示条的标题。 */
export const AlertTitle = textPart("font-medium");

/** 提示条的说明。 */
export function AlertDescription(props: PartProps) {
  return (
    <Text
      testID={props.testID}
      class={`text-sm text-pretty ${Destructive() ? "text-destructive/90" : "text-muted-foreground"} ${props.class ?? ""}`}
    >
      {props.children}
    </Text>
  );
}
