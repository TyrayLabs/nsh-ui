import { computed, Scroll, View } from "nsh";
import { Cell, PlotAxis } from "nsh/base/plot";
import { axisText, type ChartColor, ChartPlot, type ChartProps, numberAt, roomLeft, write } from "../lib/chart";
import { ramp, RampLegend } from "./heatmap-chart";

export interface CalendarChartProps<T> extends ChartProps {
  /** 数据，一行一天，没有的日子算 0。 */
  data: T[];
  /** 日期用哪个字段，写成 `2026-01-05`。 */
  dateKey: Extract<keyof T, string>;
  valueKey: Extract<keyof T, string>;
  /** 从哪天到哪天，默认按数据的头尾。 */
  start?: string;
  end?: string;
  /** 数值代表什么，写在提示里，默认“数值”。 */
  valueLabel?: string;
  color?: ChartColor;
  /** 数值到多少颜色最深，默认是最大的那天。 */
  max?: number;
  /** 显示颜色对照条，默认显示。 */
  legend?: boolean;
}

interface Day {
  date: Date;
  week: string;
  weekday: string;
  value: number;
}

const weekdays = ["一", "二", "三", "四", "五", "六", "日"];
/** 按本地时间，不然会差一天。 */
const parse = (text: string) => new Date(`${text.slice(0, 10)}T00:00`);
const stamp = (date: Date) => `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;

/** 日历图：一天一格，一列是一周，颜色越深越多。放不下时可以横着滚。 */
export function CalendarChart<T>(props: CalendarChartProps<T>) {
  const days = computed(() => {
    const values = new Map(props.data.map((row) => [stamp(parse(String(row[props.dateKey]))), numberAt(row, props.valueKey)]));
    const dates = props.data.map((row) => String(row[props.dateKey])).sort();
    const from = parse(props.start ?? dates[0] ?? stamp(new Date()));
    const to = parse(props.end ?? dates[dates.length - 1] ?? stamp(new Date()));
    const lead = (from.getDay() + 6) % 7;
    const list: Day[] = [];
    for (const date = new Date(from); date <= to; date.setDate(date.getDate() + 1)) {
      const week = Math.floor((lead + list.length) / 7);
      list.push({ date: new Date(date), week: String(week), weekday: weekdays[(date.getDay() + 6) % 7], value: values.get(stamp(date)) ?? 0 });
    }
    return list;
  });
  const weeks = () => Array.from({ length: Number(days()[days().length - 1]?.week ?? 0) + 1 }, (_, i) => String(i));
  /** 每个月 1 号在哪一周，月份写在那一列下面。 */
  const months = () => new Map(days().flatMap((day, i) => (day.date.getDate() === 1 || (i === 0 && day.date.getDate() < 20) ? [[Number(day.week), `${day.date.getMonth() + 1} 月`]] : [])));
  const most = () => props.max ?? Math.max(1, ...days().map((day) => day.value));
  const left = () => roomLeft(["一"]);
  // 格子是正方形：宽度留够每周一列，高度跟着宽度算。
  const cell = 12.5;
  const widest = () => weeks().length * 22 + left();
  return (
    <View testID={props.testID} class={`w-full ${props.class ?? ""}`}>
      <Scroll horizontal class="w-full" contentClass="grow">
        <View class="flex-1 px-0.5 pt-0.5 pb-2" style={{ minWidth: weeks().length * cell + left(), maxWidth: widest() }}>
          <ChartPlot
            chart={{ accessibilityLabel: props.accessibilityLabel, class: "aspect-auto" }}
            data={days()}
            xScale={{ type: "band", domain: weeks(), paddingInner: 0.18 }}
            yScale={{ type: "band", domain: weekdays, paddingInner: 0.18 }}
            colorScale={{ type: "sequential", domain: [0, most()], range: ramp(props.color ?? "chart-2") }}
            tip={(day) => ({
              label: `${day.date.getMonth() + 1} 月 ${day.date.getDate()} 日 周${day.weekday}`,
              items: [{ label: props.valueLabel ?? "数值", value: write(props, day.value) }],
            })}
            room={{ left: left(), bottom: 24 }}
            ratio={weeks().length / 7}
          >
            <Cell
              x={(day: Day) => day.week}
              y={(day: Day) => day.weekday}
              value={(day: Day) => day.value}
              cornerRadii={2.5}
              hoverCellClass="rounded-xs outline-2 outline-offset-1 outline-foreground"
            />
            <PlotAxis tickValues={[...months().keys()]} format={(week) => months().get(week) ?? ""} labelClass={`pt-1.5 ${axisText}`} />
            <PlotAxis placement="left" tickValues={[0, 2, 4, 6]} format={(day) => weekdays[day] ?? ""} labelClass={`pr-2 ${axisText}`} />
          </ChartPlot>
        </View>
      </Scroll>
      <If when={props.legend !== false}>
        <View style={{ maxWidth: widest() }}>
          <RampLegend colors={ramp(props.color ?? "chart-2")} low={write(props, 0)} high={write(props, most())} />
        </View>
      </If>
    </View>
  );
}
