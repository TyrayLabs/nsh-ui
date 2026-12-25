import { Text, View } from "nsh";
import { Icon, Kbd, KbdGroup } from "tyray-nsh-ui";
import { type GalleryPage, Row, Scene, SceneTitle, Section } from "./section";

const shortcuts: [string, [string, string[]][]][] = [
  [
    "通用",
    [
      ["打开命令面板", ["Ctrl", "K"]],
      ["查找", ["Ctrl", "F"]],
      ["设置", ["Ctrl", ","]],
    ],
  ],
  [
    "编辑",
    [
      ["加粗", ["Ctrl", "B"]],
      ["插入链接", ["Ctrl", "Shift", "L"]],
      ["撤销", ["Ctrl", "Z"]],
    ],
  ],
];

/** 快捷键一览。 */
function ShortcutsScene() {
  return (
    <Scene class="max-w-xl gap-6 p-6">
      <SceneTitle title="键盘快捷键" />
      <View class="flex-row flex-wrap gap-8">
        {shortcuts.map(([group, rows]) => (
          <View class="min-w-52 flex-1 gap-3">
            <Text class="text-xs font-medium text-muted-foreground">{group}</Text>
            {rows.map(([name, keys]) => (
              <View class="flex-row items-center justify-between">
                <Text class="text-sm text-card-foreground">{name}</Text>
                <KbdGroup>
                  {keys.map((key) => (
                    <Kbd>{key}</Kbd>
                  ))}
                </KbdGroup>
              </View>
            ))}
          </View>
        ))}
      </View>
    </Scene>
  );
}

function Keys() {
  return (
    <View class="gap-8">
      <Section title="按键">
        <Row>
          <Kbd testID="kbd">Esc</Kbd>
          <Kbd>Enter</Kbd>
          <Kbd>K</Kbd>
          <Kbd>
            <Icon name="arrow-up" label="向上" />
          </Kbd>
        </Row>
      </Section>
      <Section title="组合键">
        <Row>
          <KbdGroup>
            <Kbd>Ctrl</Kbd>
            <Kbd>Shift</Kbd>
            <Kbd>P</Kbd>
          </KbdGroup>
        </Row>
      </Section>
      <Section title="在深色提示里">
        <View class="flex-row items-center gap-1.5 self-start rounded-md bg-foreground px-3 py-1.5">
          <Text class="text-xs text-background">保存</Text>
          <Kbd variant="inverted">Ctrl</Kbd>
          <Kbd variant="inverted">S</Kbd>
        </View>
      </Section>
    </View>
  );
}

export const kbdPage: GalleryPage = {
  id: "kbd",
  title: "按键 Kbd",
  description: "显示键盘快捷键。",
  Showcase: ShortcutsScene,
  Content: Keys,
};
