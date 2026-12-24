import { signal, split } from "nsh";
import { Checkbox as BaseCheckbox, type CheckboxProps as BaseCheckboxProps } from "nsh/base";
import { choiceBox, choiceFit, choiceHitSlop } from "../lib/choice";
import { joinField } from "../lib/field-scope";
import { Icon } from "./icon";

export interface CheckboxProps
  extends Omit<BaseCheckboxProps, "children" | "indicator" | "indicatorClass" | "indicatorStyle"> {
  /** 没给 `checked` 时，一开始是否勾选，默认 `false`。 */
  defaultChecked?: boolean;
}

/** 勾选框。文字用 `Label` 或 `Field` 加，单独使用时写 `accessibilityLabel`。 */
export function Checkbox(props: CheckboxProps) {
  const [own, rest] = split(props, [
    "checked",
    "defaultChecked",
    "onChange",
    "invalid",
    "disabled",
    "accessibilityLabel",
    "accessibilityDescribedBy",
    "class",
  ]);
  const inner = signal(own.defaultChecked ?? false);
  const checked = () => own.checked ?? inner();
  const change = (event: { checked: boolean }) => {
    inner.set(event.checked);
    own.onChange?.(event);
  };
  const field = joinField(own, {
    activate: () => change({ checked: props.indeterminate || !checked() }),
    checked: () => checked() || !!props.indeterminate,
  });
  return (
    <BaseCheckbox
      hitSlop={choiceHitSlop}
      {...rest}
      checked={checked()}
      onChange={change}
      invalid={field.invalid()}
      disabled={field.disabled()}
      accessibilityLabel={field.label()}
      accessibilityDescribedBy={field.describedBy()}
      class={`rounded-[calc(var(--radius)*0.4)] ${choiceBox} ${choiceFit(field)} ${own.class ?? ""}`}
      indicator={
        <If when={checked() || props.indeterminate}>
          <Icon name={props.indeterminate ? "minus" : "check"} class="size-3.5 tint-primary-foreground" />
        </If>
      }
    />
  );
}
