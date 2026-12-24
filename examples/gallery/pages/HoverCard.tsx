import { Text, View } from "nsh";
import { Button, HoverCard } from "nsh-ui";
import { type GalleryPage, Row, Section } from "./section";

function HoverCards() {
  return (
    <View class="gap-8">
      <Section title="默认">
        <Row>
          <HoverCard
            popupClass="gap-0.5"
            trigger={
              <Button variant="link" testID="hover">
                @nsh-ui
              </Button>
            }
          >
            <Text class="font-semibold">nsh-ui</Text>
            <Text>用 TSX 写的原生组件库，一份代码运行在电脑、手机和网页上。</Text>
            <Text class="mt-1 text-xs text-muted-foreground">2026 年 12 月加入</Text>
          </HoverCard>
        </Row>
      </Section>
      <Section title="马上出现">
        <Row>
          <HoverCard
            openDelay={10}
            closeDelay={100}
            trigger={
              <Button variant="link" testID="fast">
                上海
              </Button>
            }
          >
            多云，18 到 24 度，东南风 3 级。
          </HoverCard>
        </Row>
      </Section>
      <Section title="方向">
        <Row>
          {(["top", "right", "bottom", "left"] as const).map((placement, i) => (
            <HoverCard openDelay={100} placement={placement} trigger={<Button variant="outline">{["上", "右", "下", "左"][i]}</Button>}>
              放不下时会换到对面。
            </HoverCard>
          ))}
        </Row>
      </Section>
    </View>
  );
}

export const hoverCardPage: GalleryPage = {
  id: "hover-card",
  title: "悬停卡片 HoverCard",
  description: "指针停在链接上时，先看一眼它指向的内容。",
  Content: HoverCards,
};
