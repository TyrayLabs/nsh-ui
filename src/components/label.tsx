import type { JSX } from "nsh";
import { inputModality, View } from "nsh";
import { createFieldScope, FieldContext, nameFrom } from "../lib/field-scope";
import { withText } from "../lib/text";

export interface LabelProps {
  /** 标签文字，也是控件的读屏名字。可以把控件一起放进来：`<Label><Checkbox />记住我</Label>`。 */
  children?: JSX.Element;
  /** 追加的 class。 */
  class?: string;
  testID?: string;
}

/** 选项卡片：标签里放了一个 `Field`。选中时换底色，键盘焦点的光环显示在卡片上。 */
const card = "w-full flex-col items-stretch rounded-lg border";

/**
 * 控件的标签，点它等于点控件。和控件放在同一个 `Field` 里，或把控件放进标签里，两者就联系起来。
 */
export function Label(props: LabelProps) {
  const field = FieldContext() ?? createFieldScope(true);
  const control = () => field.control();
  const cardLook = () =>
    [
      card,
      control()?.checked?.()
        ? "border-primary/30 bg-primary/5 dark:border-primary/20 dark:bg-primary/10"
        : "border-border",
      control()?.disabled() ? "" : "hover:bg-muted/50",
      inputModality() === "keyboard" ? "focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50" : "",
    ].join(" ");
  return (
    <FieldContext.Provider value={field}>
      <View
        testID={props.testID}
        focusable={false}
        onPress={() => {
          const target = control();
          if (target && !target.disabled()) target.activate();
        }}
        class={`flex-row items-center gap-2 text-sm leading-none font-medium select-none ${
          field.state().invalid ? "text-destructive" : "text-foreground"
        } ${control()?.disabled() && !field.card() ? "opacity-50" : ""} ${field.card() ? cardLook() : ""} ${props.class ?? ""}`}
      >
        <LabelContent>{props.children}</LabelContent>
      </View>
    </FieldContext.Provider>
  );
}

/** 单独一层，里面的控件才能读到标签给的联系。 */
function LabelContent(props: { children?: JSX.Element }) {
  return withText(nameFrom(() => props.children, FieldContext()?.label));
}
