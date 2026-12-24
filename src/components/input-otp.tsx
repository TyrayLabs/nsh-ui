import { split, View } from "nsh";
import { OtpInput, type OtpInputProps } from "nsh/base";
import { joinField } from "../lib/field-scope";
import { Icon } from "./icon";

export interface InputOTPProps
  extends Omit<OtpInputProps, "groupClass" | "groupStyle" | "cellStyle" | "caretClass" | "caretStyle"> {
  /** 验证码不对：显示危险色边框，读屏软件会念出错。在 `Field` 里时跟随 `Field`。 */
  invalid?: boolean;
}

/** 验证码输入框，`length` 位，每位一格。`groups` 把格子分成几组，组间画短横线。 */
export function InputOTP(props: InputOTPProps) {
  const [own, rest] = split(props, [
    "invalid",
    "disabled",
    "accessibilityLabel",
    "accessibilityDescribedBy",
    "accessibilityState",
    "class",
    "cellClass",
    "ref",
  ]);
  let input: { focus(): void } | undefined;
  const field = joinField(own, { activate: () => input?.focus() });
  const groups = () => Math.min(Math.max(props.groups ?? 1, 1), props.length);
  /** 第 `index` 组有几格，分法和 nsh/base 相同：除不尽时前面的组多一格。 */
  const cells = (index: number) => Math.floor(props.length / groups()) + (index < props.length % groups() ? 1 : 0);
  return (
    <View class={`flex-row self-start ${field.disabled() ? "opacity-50" : ""} ${own.class ?? ""}`}>
      <OtpInput
        {...rest}
        ref={(node) => {
          input = node;
          if (typeof own.ref === "function") own.ref(node);
        }}
        disabled={field.disabled()}
        accessibilityLabel={field.label()}
        accessibilityDescribedBy={field.describedBy()}
        accessibilityState={{ ...own.accessibilityState, invalid: field.invalid() }}
        class="flex-row gap-4"
        groupClass={`flex-row rounded-lg ${field.invalid() ? "ring-3 ring-destructive/20 dark:ring-destructive/40" : ""}`}
        cellClass={`size-8 items-center justify-center border-y border-r text-sm text-foreground transition-all motion-reduce:transition-none first:rounded-l-lg first:border-l last:rounded-r-lg focus:z-10 focus:ring-3 dark:bg-input/30 ${
          field.invalid()
            ? "border-destructive focus:ring-destructive/20 dark:focus:ring-destructive/40"
            : "border-input focus:border-ring focus:ring-ring/50"
        } ${own.cellClass ?? ""}`}
        caretClass="h-4 w-px bg-foreground"
      />
      <View class="pointer-events-none absolute inset-0 flex-row" accessibilityElementsHidden>
        <Each of={Array.from({ length: groups() }, (_, i) => i)} key="index">
          {(_, index) => (
            <>
              <If when={index() > 0}>
                <Icon name="minus" class="self-center" />
              </If>
              {/* 每组的宽度和格子数成比例，横线正好落在两组之间。 */}
              <View style={{ flexGrow: cells(index()), flexBasis: 0 }} />
            </>
          )}
        </Each>
      </View>
    </View>
  );
}
