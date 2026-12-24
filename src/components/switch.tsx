import { signal, split } from "nsh";
import { Switch as BaseSwitch, type SwitchProps as BaseSwitchProps } from "nsh/base";
import { choiceHitSlop } from "../lib/choice";
import { joinField } from "../lib/field-scope";
import { focusRing, invalidRing } from "../lib/look";

export interface SwitchProps
  extends Omit<BaseSwitchProps, "children" | "thumb" | "trackClass" | "trackStyle" | "thumbClass" | "thumbStyle"> {
  /** 大小，默认 `default`。 */
  size?: "sm" | "default";
  /** 没给 `checked` 时，一开始是否打开，默认 `false`。 */
  defaultChecked?: boolean;
}

/** 开关，拨动后立即生效。文字用 `Label` 或 `Field` 加，单独使用时写 `accessibilityLabel`。 */
export function Switch(props: SwitchProps) {
  const [own, rest] = split(props, [
    "size",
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
  const field = joinField(own, { activate: () => change({ checked: !checked() }), checked });
  const small = () => own.size === "sm";
  return (
    <BaseSwitch
      hitSlop={choiceHitSlop}
      {...rest}
      checked={checked()}
      onChange={change}
      invalid={field.invalid()}
      disabled={field.disabled()}
      accessibilityLabel={field.label()}
      accessibilityDescribedBy={field.describedBy()}
      class={`shrink-0 justify-center rounded-full border border-transparent bg-input transition-all motion-reduce:transition-none checked:bg-primary disabled:opacity-50 dark:bg-input/80 dark:checked:bg-primary ${focusRing} ${invalidRing} ${
        small() ? "h-3.5 w-6" : "h-4.5 w-8"
      } ${field.inCard() ? "focus-visible:border-transparent focus-visible:ring-0" : ""} ${field.inLabel() ? "disabled:opacity-100" : ""} ${own.class ?? ""}`}
      thumbClass={`rounded-full bg-background transition-transform motion-reduce:transition-none dark:bg-foreground dark:checked:bg-primary-foreground ${
        small()
          ? "size-3 checked:translate-x-2.5 rtl:checked:-translate-x-2.5"
          : "size-4 checked:translate-x-3.5 rtl:checked:-translate-x-3.5"
      }`}
    />
  );
}
