import { signal, Text, View } from "nsh";
import { Icon, type IconName, ToggleGroup, ToggleGroupItem, type ToggleSize } from "nsh-ui";
import { type GalleryPage, Row, Section } from "./section";

const marks: [string, IconName, string][] = [
  ["bold", "bold", "加粗"],
  ["italic", "italic", "斜体"],
  ["underline", "underline", "下划线"],
];
const alignments: [string, IconName, string][] = [
  ["start", "text-align-start", "左对齐"],
  ["center", "text-align-center", "居中"],
  ["end", "text-align-end", "右对齐"],
];

function icons(items: [string, IconName, string][], prefix = "") {
  return items.map(([value, icon, label]) => (
    <ToggleGroupItem value={value} accessibilityLabel={label} testID={prefix ? `${prefix}-${value}` : undefined}>
      <Icon name={icon} />
    </ToggleGroupItem>
  ));
}

function ToggleGroups() {
  const range = signal(["week"]);
  const names: Record<string, string> = { day: "今天", week: "这一周", month: "这个月" };
  return (
    <View class="gap-8">
      <Section title="单选和多选">
        <Row>
          <ToggleGroup defaultValue={["start"]} testID="align">
            {icons(alignments, "align")}
          </ToggleGroup>
          <ToggleGroup multiple variant="outline" defaultValue={["bold"]}>
            {icons(marks, "mark")}
          </ToggleGroup>
        </Row>
      </Section>
      <Section title="拼成一整条">
        <Row>
          <ToggleGroup
            variant="outline"
            spacing={0}
            value={range()}
            onChange={(e) => e.value.length > 0 && range.set(e.value)}
          >
            {["day", "week", "month"].map((value) => (
              <ToggleGroupItem value={value} testID={`range-${value}`}>
                {{ day: "日", week: "周", month: "月" }[value]}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          <Text class="text-sm text-muted-foreground">{`显示${range()
            .map((v) => names[v])
            .join("、")}的数据。`}</Text>
        </Row>
      </Section>
      <Section title="大小">
        <Row>
          {(["sm", "default", "lg"] as ToggleSize[]).map((size) => (
            <ToggleGroup variant="outline" size={size} spacing={0} defaultValue={["center"]}>
              {icons(alignments)}
            </ToggleGroup>
          ))}
        </Row>
      </Section>
      <Section title="竖向">
        <Row>
          <ToggleGroup orientation="vertical" multiple spacing={1} defaultValue={["bold"]}>
            {icons(marks, "column")}
          </ToggleGroup>
          <ToggleGroup orientation="vertical" variant="outline" spacing={0} defaultValue={["center"]}>
            {icons(alignments)}
          </ToggleGroup>
        </Row>
      </Section>
      <Section title="禁用">
        <Row>
          <ToggleGroup disabled variant="outline" defaultValue={["bold"]}>
            {icons(marks, "disabled")}
          </ToggleGroup>
          <ToggleGroup variant="outline" spacing={0} defaultValue={["list"]}>
            <ToggleGroupItem value="list">列表</ToggleGroupItem>
            <ToggleGroupItem value="board" disabled>
              看板
            </ToggleGroupItem>
            <ToggleGroupItem value="calendar">日历</ToggleGroupItem>
          </ToggleGroup>
        </Row>
      </Section>
    </View>
  );
}

export const toggleGroupPage: GalleryPage = {
  id: "toggle-group",
  title: "开关按钮组 ToggleGroup",
  description: "一组开关按钮，可以单选或多选。",
  Content: ToggleGroups,
};
