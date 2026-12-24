import type { InputRef } from "nsh";
import { split } from "nsh";
import { Input as BaseInput, type InputProps as BaseInputProps } from "nsh/base";
import { joinField } from "../lib/field-scope";
import { field } from "../lib/look";

export interface InputProps extends Omit<BaseInputProps, "children"> {
  /** 内容没通过检查：显示危险色边框，读屏软件会念出错。在 `Field` 里时跟随 `Field`。 */
  invalid?: boolean;
}

/** 输入框、多行输入框和输入组共用的部分：接上 `Field`，外观由 `class` 决定。 */
export function TextControl(props: InputProps) {
  const [own, rest] = split(props, [
    "invalid",
    "disabled",
    "accessibilityLabel",
    "accessibilityDescribedBy",
    "accessibilityState",
    "ref",
    "class",
  ]);
  let input: InputRef | undefined;
  const joined = joinField(own, { activate: () => input?.focus() });
  return (
    <BaseInput
      {...rest}
      ref={(node) => {
        input = node;
        if (typeof own.ref === "function") own.ref(node);
      }}
      disabled={joined.disabled()}
      accessibilityLabel={joined.label()}
      accessibilityDescribedBy={joined.describedBy()}
      accessibilityState={{ ...own.accessibilityState, invalid: joined.invalid() }}
      class={`placeholder:text-muted-foreground ${own.class ?? ""}`}
    />
  );
}

/** 单行输入框。行为来自 nsh/base 的 `Input`，其余属性原样传给它。 */
export function Input(props: InputProps) {
  return <TextControl {...props} class={`min-h-8 w-full min-w-0 shrink px-2.5 py-1 ${field} ${props.class ?? ""}`} />;
}
