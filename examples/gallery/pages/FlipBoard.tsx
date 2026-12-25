import { colorScheme, signal, token, View, windowSize } from "nsh";
import { Button, FlipBoard, Input, ToggleGroup, ToggleGroupItem } from "tyray-nsh-ui";
import { type GalleryPage, Section } from "./section";

const boards = {
  departures: { name: "出发", text: "CA1831 上海 登机\nMU5102 杭州 准点\nCZ3904 广州 晚点" },
  weather: { name: "天气", text: "杭州 小雨\n19-24°C\n出门记得带伞" },
  quote: { name: "留言", text: "STAY HUNGRY\nSTAY FOOLISH\n求知若饥 虚心若愚" },
};

/** 候机厅的翻页板。 */
function HallScene() {
  const id = signal<keyof typeof boards>("departures");
  return (
    <View class="w-full max-w-3xl items-center gap-6">
      <FlipBoard
        testID="hall"
        class="w-full"
        variant={colorScheme() === "dark" ? "default" : "inverse"}
        columns={windowSize().width < 640 ? 15 : 20}
        rows={5}
        text={boards[id()].text}
        colors={[token("chart-1"), token("chart-2"), token("chart-4"), token("chart-5")]}
      />
      <ToggleGroup variant="outline" spacing={0} accessibilityLabel="显示什么" value={[id()]} onChange={({ value }) => value[0] && id.set(value[0] as keyof typeof boards)}>
        {Object.entries(boards).map(([key, { name }]) => (
          <ToggleGroupItem value={key} testID={`board-${key}`}>
            {name}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </View>
  );
}

function FlipBoards() {
  const draft = signal("今天会有好事发生");
  const shown = signal(draft());
  const count = signal(1024);
  return (
    <View class="gap-8">
      <Section title="自己写一句">
        <View class="max-w-md gap-3">
          <FlipBoard testID="mine" columns={12} rows={2} text={shown()} />
          <View class="flex-row gap-2">
            <Input class="min-w-0 flex-1" accessibilityLabel="翻页板上的字" value={draft()} onChange={({ value }) => draft.set(value)} />
            <Button variant="outline" testID="show" onPress={() => shown.set(draft())}>
              翻过去
            </Button>
          </View>
        </View>
      </Section>
      <Section title="计数">
        <View class="flex-row items-center gap-4">
          <FlipBoard testID="count" class="w-52" columns={4} rows={1} text={String(count())} />
          <Button variant="outline" size="sm" testID="add" onPress={() => count.set(count() + 1)}>
            加一
          </Button>
        </View>
      </Section>
      <Section title="黑板">
        <FlipBoard testID="inverse" class="max-w-sm" variant="inverse" columns={10} rows={2} text={"本店营业中\n欢迎进来坐坐"} />
      </Section>
      <Section title="从左上角开始排">
        <FlipBoard class="max-w-sm" align="start" columns={14} rows={3} text={"1 豆浆\n2 油条\n3 小笼包"} />
      </Section>
      <Section title="翻得慢一点">
        <FlipBoard class="max-w-sm" columns={8} rows={1} speed={180} text="SLOWLY" />
      </Section>
    </View>
  );
}

export const flipBoardPage: GalleryPage = {
  id: "flip-board",
  title: "翻页板 FlipBoard",
  description: "机场那种一格一格翻的牌子，内容一变就哗啦啦翻过去。",
  Showcase: HallScene,
  Content: FlipBoards,
};
