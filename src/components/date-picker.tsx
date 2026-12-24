import { split, Text, type ViewRef } from "nsh";
import { DatePicker as BaseDatePicker, type DatePickerProps as BaseDatePickerProps, type DatePickerValue } from "nsh/base";
import { joinField } from "../lib/field-scope";
import { dateText } from "../lib/dates";
import { backdrop, popupHidden, popupMargin, popupOffset } from "../lib/look";
import { asSheet, surface } from "../lib/picker";
import { ownValue } from "../lib/value";
import { Button } from "./button";
import { calendarParts } from "./calendar";
import { Icon } from "./icon";

export type { DatePickerValue, DateRangePreset } from "nsh/base";

export interface DatePickerProps extends Omit<BaseDatePickerProps, "trigger"> {
  /** 显示前后月份补齐的日期，默认显示。 */
  showOutsideDays?: boolean;
  /** 没有选日期时显示的文字，默认“选择日期”。 */
  placeholder?: string;
  /** 出错：危险色的边框和光环，旁边要有文字说明。 */
  invalid?: boolean;
}

/** 值写成文字：一天、一段日期，或没有。 */
function valueText(value: DatePickerValue) {
  if (!Array.isArray(value)) return value ? dateText(value) : undefined;
  const [start, end] = value;
  return start ? `${dateText(start)} – ${end ? dateText(end) : ""}` : undefined;
}

/**
 * 日期选择：点按钮打开日历，选一天，加 `range` 选一段日期，加 `timePrecision` 连时间一起选。
 * 行为来自 nsh/base 的 `DatePicker`，其余属性原样传给它；`class` 加在按钮外面，用来定宽度。
 */
export function DatePicker(props: DatePickerProps) {
  const [own, rest] = split(props, [
    "placeholder",
    "invalid",
    "disabled",
    "accessibilityLabel",
    "accessibilityDescribedBy",
    "value",
    "defaultValue",
    "numberOfMonths",
    "showOutsideDays",
    "popupClass",
    "calendarClass",
    "testID",
  ]);
  const [value, setValue] = ownValue(() => own.value, own.defaultValue ?? null);
  let box: ViewRef | undefined;
  const joined = joinField(own, { activate: () => box?.focus() });
  const text = () => valueText(value());
  const clearable = () => !!props.cleanable && value() !== null;
  const beside = () => !!props.presets?.length && !asSheet(props.presentation);
  return (
    <BaseDatePicker
      {...calendarParts(props)}
      offset={popupOffset}
      margin={popupMargin}
      popupStartingClass={popupHidden}
      popupEndingClass={popupHidden}
      backdropClass={backdrop}
      // 常用日期：弹出框里在日历左边，面板里在日历上面。
      contentClass={beside() ? "flex-row" : ""}
      presetsClass={`gap-0.5 border-border p-2 ${beside() ? "border-r" : "flex-row flex-wrap border-b"}`}
      presetClass="min-h-7 justify-center rounded-md px-2 text-sm outline-none hover:bg-muted focus-visible:bg-muted"
      presetDescriptionClass="text-xs text-muted-foreground"
      timeClass="border-t border-border p-2"
      timeLabel={<Text class="text-sm text-foreground">时间</Text>}
      timeAccessibilityLabel="时间"
      timeFieldClass="min-h-7 flex-row items-center rounded-md border border-input px-2 text-sm text-foreground focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 dark:bg-input/30"
      segmentClass="rounded-sm px-0.5 tabular-nums focus:bg-accent"
      separatorClass="text-muted-foreground"
      clearButtonAccessibilityLabel="清除"
      clearButtonClass="absolute top-0 right-1 bottom-0 my-auto size-6 items-center justify-center rounded-md hover:bg-muted"
      clearButton={<Icon name="x" class="size-3.5 tint-muted-foreground" />}
      {...rest}
      disabled={joined.disabled()}
      accessibilityLabel={joined.label()}
      accessibilityDescribedBy={joined.describedBy()}
      value={value()}
      onChange={(event) => {
        setValue(event.value);
        props.onChange?.(event);
      }}
      popupClass={`${surface(props.presentation)} ${own.popupClass ?? ""}`}
      calendarClass={`min-w-53 p-2 ${asSheet(props.presentation) ? "mx-auto w-full max-w-lg" : ""} ${own.calendarClass ?? ""}`}
      trigger={
        <Button
          variant="outline"
          ref={box}
          testID={own.testID}
          accessibilityState={{ invalid: joined.invalid() }}
          class={`justify-start font-normal ${text() ? "" : "text-muted-foreground"} ${clearable() ? "pr-8" : ""}`}
          iconStart={<Icon name="calendar" class="tint-muted-foreground" />}
        >
          {text() ?? own.placeholder ?? "选择日期"}
        </Button>
      }
    />
  );
}
