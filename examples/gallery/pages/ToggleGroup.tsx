import { signal, Text, View } from "nsh";
import { Icon, type IconName, Separator, ToggleGroup, ToggleGroupItem, type ToggleSize } from "tyray-nsh-ui";
import { type GalleryPage, Row, Scene, Section } from "./section";

/** 文字编辑器的工具栏，按下后下面的文字跟着变。 */
function EditorScene() {
  const style = signal(["bold"]);
  const align = signal(["start"]);
  const on = (mark: string) => style().includes(mark);
  const look = () =>
    [
      on("bold") ? "font-semibold" : "",
      on("italic") ? "italic" : "",
      on("underline") ? "underline" : "",
      { start: "text-left", center: "text-center", end: "text-right" }[align()[0]] ?? "",
    ].join(" ");
  return (
    <Scene class="max-w-xl">
      <View class="flex-row items-center gap-3 border-b border-border p-3">
        <ToggleGroup multiple value={style()} onChange={(e) => style.set(e.value)} accessibilityLabel="文字样式">
          {icons(marks)}
        </ToggleGroup>
        <Separator orientation="vertical" class="h-5 self-center" />
        <ToggleGroup
          value={align()}
          onChange={(e) => e.value.length > 0 && align.set(e.value)}
          accessibilityLabel="段落对齐"
        >
          {icons(alignments)}
        </ToggleGroup>
      </View>
      <View class="gap-3 p-6">
        <Text class={`text-lg text-card-foreground ${look()}`}>山里的一周</Text>
        <Text class={`text-sm text-muted-foreground ${{ center: "text-center", end: "text-right" }[align()[0]] ?? ""}`}>
          清晨五点出发，雾还没有散。走到半山腰时太阳才从云里出来，把整条山脊照成金色。
        </Text>
      </View>
    </Scene>
  );
}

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
  Showcase: EditorScene,
  Content: ToggleGroups,
};
