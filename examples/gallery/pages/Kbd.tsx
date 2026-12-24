import { Text, View } from "nsh";
import { Icon, Kbd, KbdGroup } from "nsh-ui";
import { type GalleryPage, Row, Section } from "./section";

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
  Content: Keys,
};
