import { Image, signal, Text, View } from "nsh";
import { Button, DatePicker, type DatePickerValue } from "tyray-nsh-ui";
import { landscape } from "./sample";
import { type GalleryPage, Row, Scene, Section } from "./section";

/** 订房间。 */
function HotelScene() {
  const stay = signal<DatePickerValue>(["2026-12-30", "2027-01-02"]);
  const nights = () => {
    const [from, to] = Array.isArray(stay()) ? (stay() as string[]) : [];
    return from && to ? Math.round((Date.parse(to) - Date.parse(from)) / 86400000) : 0;
  };
  return (
    <Scene class="max-w-md">
      <Image src={landscape} accessibilityLabel="窗外的山" class="h-40 w-full object-cover" />
      <View class="gap-5 p-6">
        <View class="flex-row items-start gap-3">
          <View class="flex-1 gap-1">
            <Text class="text-base font-semibold text-card-foreground">山景大床房</Text>
            <Text class="text-sm text-muted-foreground">莫干山，含双人早餐</Text>
          </View>
          <Text class="text-base font-semibold text-card-foreground tabular-nums">¥680 / 晚</Text>
        </View>
        <View class="gap-2">
          <Text class="text-sm font-medium text-card-foreground">入住和离店</Text>
          <DatePicker
            range
            numberOfMonths={2}
            value={stay()}
            onChange={({ value }) => stay.set(value)}
            accessibilityLabel="入住和离店日期"
            class="w-full"
          />
        </View>
        <Button disabled={nights() === 0}>
          {nights() ? `预订 ${nights()} 晚，共 ¥${(nights() * 680).toLocaleString()}` : "先选日期"}
        </Button>
      </View>
    </Scene>
  );
}

function DatePickers() {
  const due = signal<DatePickerValue>(null);
  return (
    <View class="gap-8">
      <Section title="选一天">
        <Row>
          <DatePicker
            testID="single"
            value={due()}
            onChange={({ value }) => due.set(value)}
            defaultMonth="2026-12-01"
            accessibilityLabel="截止日期"
            class="w-48"
          />
          <Text class="text-sm text-muted-foreground">{due() ? `值是 ${due()}` : "还没有选"}</Text>
        </Row>
      </Section>
      <Section title="选一段日期">
        <Row>
          <DatePicker
            testID="range"
            range
            numberOfMonths={2}
            defaultValue={["2026-12-24", "2027-01-06"]}
            accessibilityLabel="行程"
          />
        </Row>
      </Section>
      <Section title="常用日期和清除">
        <Row>
          <DatePicker
            testID="presets"
            cleanable
            defaultValue="2026-12-24"
            presets={[
              { label: "圣诞节", value: "2026-12-25", description: "星期五" },
              { label: "元旦", value: "2027-01-01", description: "星期五" },
            ]}
            accessibilityLabel="送达日期"
            class="w-48"
          />
        </Row>
      </Section>
      <Section title="日期和时间">
        <Row>
          <DatePicker
            testID="time"
            timePrecision="minute"
            defaultValue="2026-12-24T09:30"
            accessibilityLabel="会议时间"
            class="w-56"
          />
        </Row>
      </Section>
      <Section title="底部面板">
        <Row>
          <DatePicker
            testID="sheet"
            presentation="sheet"
            defaultValue="2026-12-24"
            accessibilityLabel="面板里的日期"
            class="w-48"
          />
          <Text class="text-sm text-muted-foreground">手机和平板上默认是这种形式。</Text>
        </Row>
      </Section>
      <Section title="禁用和出错">
        <View class="flex-row items-start gap-3">
          <DatePicker testID="disabled" disabled defaultValue="2026-12-24" accessibilityLabel="禁用" class="w-48" />
          <View class="w-48 gap-2">
            <DatePicker testID="invalid" invalid placeholder="选择出生日期" accessibilityLabel="出错" />
            <Text class="text-sm text-destructive">请选择出生日期</Text>
          </View>
        </View>
      </Section>
    </View>
  );
}

export const datePickerPage: GalleryPage = {
  id: "date-picker",
  title: "日期选择 DatePicker",
  description: "点开日历，选一天或一段日期。",
  Showcase: HotelScene,
  Content: DatePickers,
};
