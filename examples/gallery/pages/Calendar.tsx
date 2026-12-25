import { signal, Text, View } from "nsh";
import { Button, Calendar, type CalendarValue } from "tyray-nsh-ui";
import { type GalleryPage, Scene, Section } from "./section";

const times = ["09:30", "10:00", "10:30", "14:00", "14:30", "15:30"];

/** 预约时间：左边选日期，右边选时段。 */
function BookingScene() {
  const date = signal<CalendarValue>("2026-12-28");
  const time = signal("10:00");
  const label = () => {
    const [, month, day] = String(date() ?? "").split("-");
    return day ? `${Number(month)} 月 ${Number(day)} 日 ${time()}` : "先选一天";
  };
  return (
    <Scene class="@container/booking max-w-lg">
      <View class="@md/booking:flex-row">
        <View class="items-center">
          <Calendar
            value={date()}
            defaultMonth="2026-12-01"
            disabledMatcher={[0, 6]}
            onChange={({ value }) => date.set(value)}
            class="bg-card p-4"
          />
        </View>
        <View class="gap-2 border-border p-4 @md/booking:flex-1 @md/booking:border-s">
          <Text class="pb-1 text-sm font-medium text-card-foreground">可以预约的时间</Text>
          {times.map((value) => (
            <Button variant={time() === value ? "default" : "outline"} onPress={() => time.set(value)}>
              {value}
            </Button>
          ))}
        </View>
      </View>
      <View class="flex-row items-center gap-3 border-t border-border bg-muted/50 px-4 py-3">
        <Text class="flex-1 text-sm text-muted-foreground">{label()}</Text>
        <Button disabled={!date()}>确认预约</Button>
      </View>
    </Scene>
  );
}

const frame = "rounded-lg border border-border";
const booked = ["2026-12-15", "2026-12-16", "2026-12-17", "2026-12-22"];

function Calendars() {
  const day = signal<CalendarValue>("2026-12-10");
  const stay = signal<CalendarValue>(["2026-12-24", "2027-01-06"]);
  return (
    <View class="gap-8">
      <Section title="选一天">
        <View class="items-start gap-3">
          <Calendar testID="single" value={day()} onChange={({ value }) => day.set(value)} class={frame} />
          <Text class="text-sm text-muted-foreground">{`选中 ${day()}。点年份或月份可以直接切换。`}</Text>
        </View>
      </Section>
      <Section title="选一段日期，两个月并排">
        <View class="items-start gap-3">
          <Calendar
            testID="range"
            range
            numberOfMonths={2}
            value={stay()}
            onChange={({ value }) => stay.set(value)}
            class={frame}
          />
          <Text class="text-sm text-muted-foreground">{`选中 ${Array.isArray(stay()) ? (stay() as string[]).join(" 到 ") : "空"}`}</Text>
        </View>
      </Section>
      <Section title="禁用某些日期">
        <View class="flex-row flex-wrap items-start gap-6">
          <View class="gap-2">
            <Calendar testID="weekend" defaultMonth="2026-12-01" disabledMatcher={[0, 6]} class={frame} />
            <Text class="text-sm text-muted-foreground">周末不能选</Text>
          </View>
          <View class="gap-2">
            <Calendar
              testID="booked"
              defaultMonth="2026-12-01"
              disabledMatcher={(date) => booked.includes(date)}
              class={frame}
            />
            <Text class="text-sm text-muted-foreground">订满的日子不能选</Text>
          </View>
        </View>
      </Section>
      <Section title="不显示前后月份的日期">
        <Calendar testID="inside" defaultValue="2026-12-10" showOutsideDays={false} class={`self-start ${frame}`} />
      </Section>
      <Section title="从星期日开始">
        <View class="items-start">
          <Calendar testID="sunday" firstDayOfWeek={0} defaultValue="2026-12-10" class={frame} />
        </View>
      </Section>
    </View>
  );
}

export const calendarPage: GalleryPage = {
  id: "calendar",
  title: "日历 Calendar",
  description: "在月历上选一天或一段日期。",
  Showcase: BookingScene,
  Content: Calendars,
};
