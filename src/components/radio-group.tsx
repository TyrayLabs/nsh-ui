import type { JSX } from "nsh";
import { context, signal, split, View } from "nsh";
import {
  RadioGroup as BaseRadioGroup,
  type RadioGroupProps as BaseRadioGroupProps,
  Radio,
  type RadioProps,
} from "nsh/base";
import { choiceBox, choiceFit, choiceHitSlop } from "../lib/choice";
import { FieldContext, joinField } from "../lib/field-scope";

const RadioContext = context({
  value: (): string | null => null,
  select: (_value: string) => {},
  disabled: (): boolean => false,
  invalid: (): boolean => false,
});

export interface RadioGroupProps extends BaseRadioGroupProps {
  /** 选中的值，由应用控制。 */
  value?: string | null;
  /** 没给 `value` 时，一开始选中的值。 */
  defaultValue?: string;
  /** 禁用整组。 */
  disabled?: boolean;
  /** 用户选了另一个。 */
  onChange?: (event: { value: string }) => void;
  children?: JSX.Element;
}

/** 一组单选，里面放 `RadioGroupItem`。默认竖排，`class="flex-row"` 改成横排。 */
export function RadioGroup(props: RadioGroupProps) {
  const [own, rest] = split(props, [
    "value",
    "defaultValue",
    "disabled",
    "invalid",
    "onChange",
    "accessibilityLabel",
    "accessibilityDescribedBy",
    "class",
    "children",
  ]);
  const inner = signal<string | null>(own.defaultValue ?? null);
  const field = joinField(own);
  const radios = {
    value: () => (own.value === undefined ? inner() : own.value),
    select: (value: string) => {
      inner.set(value);
      own.onChange?.({ value });
    },
    disabled: field.disabled,
    invalid: field.invalid,
  };
  return (
    <BaseRadioGroup
      {...rest}
      invalid={field.invalid()}
      accessibilityLabel={field.label()}
      accessibilityDescribedBy={field.describedBy()}
      class={`w-full gap-2 ${own.class ?? ""}`}
    >
      <RadioContext.Provider value={radios}>
        {/* 外面 Field 的标签是整组的名字，不是每一项的。 */}
        <FieldContext.Provider value={null}>{() => own.children}</FieldContext.Provider>
      </RadioContext.Provider>
    </BaseRadioGroup>
  );
}

export interface RadioGroupItemProps extends Omit<RadioProps, "checked" | "onChange" | "children"> {
  /** 选中这一项时，整组的值。 */
  value: string;
}

/** 单选里的一项。文字用 `Label` 或 `Field` 加，单独使用时写 `accessibilityLabel`。 */
export function RadioGroupItem(props: RadioGroupItemProps) {
  const [own, rest] = split(props, [
    "value",
    "invalid",
    "disabled",
    "accessibilityLabel",
    "accessibilityDescribedBy",
    "class",
  ]);
  const group = RadioContext();
  const checked = () => group.value() === own.value;
  const select = () => {
    if (!checked()) group.select(own.value);
  };
  const field = joinField(
    {
      get disabled() {
        return own.disabled || group.disabled() || undefined;
      },
      get invalid() {
        return own.invalid ?? (group.invalid() || undefined);
      },
      get accessibilityLabel() {
        return own.accessibilityLabel;
      },
      get accessibilityDescribedBy() {
        return own.accessibilityDescribedBy;
      },
    },
    { activate: select, checked },
  );
  return (
    <Radio
      hitSlop={choiceHitSlop}
      {...rest}
      checked={checked()}
      onChange={select}
      invalid={field.invalid()}
      disabled={field.disabled()}
      accessibilityLabel={field.label()}
      accessibilityDescribedBy={field.describedBy()}
      class={`rounded-full ${choiceBox} ${choiceFit(field)} ${own.class ?? ""}`}
    >
      <If when={checked()}>
        <View class="size-2 rounded-full bg-primary-foreground" />
      </If>
    </Radio>
  );
}
