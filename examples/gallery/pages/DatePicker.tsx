import { signal, Text, View } from "nsh";
import { DatePicker, type DatePickerValue } from "nsh-ui";
import { type GalleryPage, Row, Section } from "./section";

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
  Content: DatePickers,
};
