import { signal, Text, View } from "nsh";
import { Icon, Toggle, type ToggleSize } from "nsh-ui";
import { type GalleryPage, Row, Section } from "./section";

const sizes: [ToggleSize, string][] = [
  ["sm", "小"],
  ["default", "默认"],
  ["lg", "大"],
];

function Toggles() {
  const wrap = signal(true);
  return (
    <View class="gap-8">
      <Section title="种类">
        <Row>
          <Toggle testID="bookmark" accessibilityLabel="收藏">
            <Icon name="bookmark" />
          </Toggle>
          <Toggle variant="outline" testID="outline" accessibilityLabel="加粗" defaultPressed>
            <Icon name="bold" />
          </Toggle>
          <Toggle iconStart={<Icon name="italic" />}>斜体</Toggle>
          <Toggle variant="outline" iconStart={<Icon name="underline" />}>
            下划线
          </Toggle>
        </Row>
      </Section>
      <Section title="大小">
        <Row>
          {sizes.map(([size, label]) => (
            <View class="flex-row items-center gap-2 pr-3">
              <Toggle size={size} variant="outline" testID={`size-${size}`}>
                {label}
              </Toggle>
              <Toggle size={size} variant="outline" accessibilityLabel={`加粗（${label}）`}>
                <Icon name="bold" />
              </Toggle>
            </View>
          ))}
        </Row>
      </Section>
      <Section title="状态">
        <Row>
          <Toggle defaultPressed>已按下</Toggle>
          <Toggle disabled testID="disabled">
            禁用
          </Toggle>
          <Toggle disabled defaultPressed variant="outline">
            按下并禁用
          </Toggle>
        </Row>
      </Section>
      <Section title="由应用控制">
        <Row>
          <Toggle
            variant="outline"
            testID="wrap"
            pressed={wrap()}
            onChange={(e) => wrap.set(e.pressed)}
            iconStart={<Icon name="wrap-text" />}
          >
            自动换行
          </Toggle>
          <Text class="text-sm text-muted-foreground">{wrap() ? "长行会折到下一行。" : "长行会一直向右延伸。"}</Text>
        </Row>
      </Section>
    </View>
  );
}

export const togglePage: GalleryPage = {
  id: "toggle",
  title: "开关按钮 Toggle",
  description: "按一下打开，再按一下关闭。",
  Content: Toggles,
};
