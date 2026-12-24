import { localeSettings, split, Text, View, windowSize } from "nsh";
import { Calendar as BaseCalendar, type CalendarEntry, type CalendarProps as BaseCalendarProps, type MenuPresentation } from "nsh/base";
import { monthName, monthTitle, weekdayName, yearFirst, yearName } from "../lib/dates";
import { asSheet } from "../lib/picker";
import { Icon } from "./icon";

export type { CalendarEntry, CalendarValue, DateMatcher } from "nsh/base";

export interface CalendarProps extends BaseCalendarProps {
  /** 显示前后月份补齐的日期，默认显示。 */
  showOutsideDays?: boolean;
}

/** 一格的焦点光环，画在格子里面的内容上。 */
const ring = "border border-transparent group-focus-visible:border-ring group-focus-visible:ring-3 group-focus-visible:ring-ring/50";
/** 选中的日期、月份、年份。悬停时不变色。 */
const chosen = "group-selected:bg-primary group-selected:group-hover:bg-primary";
const chosenText = "group-selected:text-primary-foreground";

/** 日历里每个部件的内容。 */
function CalendarContent(props: { item: CalendarEntry; months: number }) {
  const { kind, value, year, month, today, outside } = props.item;
  switch (kind) {
    case "previous":
    case "next":
      return (
        <View class={`size-7 items-center justify-center rounded-md group-hover:bg-muted ${ring}`}>
          <Icon name={kind === "next" ? "chevron-right" : "chevron-left"} class="size-4 tint-foreground rtl:-scale-x-100" />
        </View>
      );
    case "monthToggle":
      if (props.months > 1) {
        return <Text class="text-center text-sm leading-7 font-medium text-foreground">{monthTitle(year, month)}</Text>;
      }
    // 一个月时，月份和年份一样是按钮。
    case "yearToggle":
      return (
        <View class={`min-h-7 flex-row items-center gap-1 rounded-md px-1.5 group-hover:bg-muted group-selected:bg-muted ${ring}`}>
          <Text class="text-sm font-medium text-foreground">{kind === "yearToggle" ? yearName(value) : monthName(value)}</Text>
          <Icon name="chevron-down" class="size-3.5 tint-muted-foreground" />
        </View>
      );
    case "weekday":
      return (
        <Text accessibilityLabel={weekdayName(value, "long")} class="text-center text-xs text-muted-foreground">
          {weekdayName(value, "narrow")}
        </Text>
      );
    case "month":
    case "year":
      return (
        <View class={`min-h-9 items-center justify-center rounded-md group-hover:bg-muted ${chosen} ${ring}`}>
          <Text class={`text-sm text-foreground ${chosenText}`}>{kind === "month" ? monthName(value) : value}</Text>
        </View>
      );
    default:
      return (
        <View
          class={`min-h-7 flex-1 items-center justify-center rounded-md group-hover:bg-muted ${today ? "bg-muted" : ""} ${chosen} group-data-range-middle:bg-transparent group-data-range-middle:group-selected:group-hover:bg-transparent ${ring}`}
        >
          <Text
            class={`text-sm ${outside ? "text-muted-foreground" : "text-foreground"} ${chosenText} group-data-range-middle:text-foreground`}
          >
            {value}
          </Text>
        </View>
      );
  }
}

/** 日历各部件的样式和内容，日历和日期选择共用。窗口放不下几个月并排时，只显示一个月。 */
export function calendarParts(props: { numberOfMonths?: number; presentation?: MenuPresentation; showOutsideDays?: boolean }) {
  const months = () => (windowSize().width < 480 ? 1 : (props.numberOfMonths ?? 1));
  return {
    get numberOfMonths() {
      return months();
    },
    get firstDayOfWeek() {
      return localeSettings().firstDayOfWeek % 7;
    },
    previousAccessibilityLabel: "上一页",
    nextAccessibilityLabel: "下一页",
    // 标题居中，前后翻页的按钮固定在两端。中文、日文、韩文年份在前。
    get headerClass() {
      return `@container/header relative justify-center ${months() === 1 && yearFirst() ? "flex-row-reverse" : "flex-row"} ${months() > 1 ? "gap-4" : ""}`;
    },
    get bodyClass() {
      return `pt-2 ${months() > 1 ? "flex-row gap-4" : ""}`;
    },
    rowClass: "mt-2 flex-row",
    get itemClass() {
      return [
        "group min-w-7 justify-center outline-none focus-visible:z-10 disabled:opacity-50",
        // 手指点的日历，格子更高。
        asSheet(props.presentation) ? "min-h-10" : "",
        months() > 1 ? "@[0px]/header:flex-1" : "@[0px]/header:flex-none",
        "@[0px]/header:first:absolute @[0px]/header:first:left-0 @[0px]/header:first:z-10",
        "@[0px]/header:last:absolute @[0px]/header:last:right-0 @[0px]/header:last:z-10",
        "data-range-start:rounded-s-md data-range-start:bg-muted data-range-middle:bg-muted data-range-end:rounded-e-md data-range-end:bg-muted",
        "data-range-preview-start:rounded-s-md data-range-preview-start:bg-muted data-range-preview-middle:bg-muted data-range-preview-end:rounded-e-md data-range-preview-end:bg-muted",
        "first:rounded-s-md last:rounded-e-md",
        props.showOutsideDays === false ? "data-outside:invisible" : "",
      ].join(" ");
    },
    renderItem: (item: CalendarEntry) => <CalendarContent item={item} months={months()} />,
  };
}

/**
 * 日历：选一天，加 `range` 选一段日期。点标题里的月份或年份可以直接切换。
 * 行为来自 nsh/base 的 `Calendar`，其余属性原样传给它。月份、星期和每周第一天跟随系统语言和设置。
 */
export function Calendar(props: CalendarProps) {
  const [own, rest] = split(props, ["class", "numberOfMonths", "showOutsideDays"]);
  return <BaseCalendar {...calendarParts(own)} {...rest} class={`min-w-53 bg-background p-2 ${own.class ?? ""}`} />;
}
