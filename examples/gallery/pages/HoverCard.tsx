import { Text, View } from "nsh";
import { Avatar, Button, HoverCard, Input } from "tyray-nsh-ui";
import { portrait } from "./sample";
import { type GalleryPage, Row, Scene, Section } from "./section";

const people: Record<string, { tone: string; job: string; note: string }> = {
  林晓: { tone: "#7d8fa8", job: "产品设计师，杭州", note: "负责官网和移动端，周三下午不在。" },
  周远: { tone: "#a58b74", job: "前端工程师，上海", note: "正在做：2.4.0 版本发布。" },
};

/** 评论区，指针停在名字上先看这个人是谁。 */
function CommentScene() {
  const comments = [
    ["林晓", "10 分钟前", "首屏的图换成浅色那张吧，深色的在手机上看着有点闷。"],
    ["周远", "刚刚", "好，我下午换上去，顺便把加载速度也看一下。"],
  ];
  return (
    <Scene class="max-w-md gap-5 p-6">
      {comments.map(([name, time, text]) => (
        <View class="flex-row items-start gap-3">
          <Avatar name={name} src={portrait(people[name].tone)} />
          <View class="min-w-0 flex-1">
            <View class="flex-row items-center gap-2">
              <HoverCard
                openDelay={150}
                popupClass="w-64 gap-3"
                trigger={
                  <Button variant="link" size="sm" class="px-0 text-sm">
                    {name}
                  </Button>
                }
              >
                <View class="flex-row items-center gap-3">
                  <Avatar name={name} src={portrait(people[name].tone)} />
                  <View class="min-w-0 flex-1">
                    <Text class="text-sm font-semibold">{name}</Text>
                    <Text class="text-xs text-muted-foreground">{people[name].job}</Text>
                  </View>
                </View>
                <Text class="text-sm">{people[name].note}</Text>
              </HoverCard>
              <Text class="text-xs text-muted-foreground">{time}</Text>
            </View>
            <Text class="text-sm text-card-foreground">{text}</Text>
          </View>
        </View>
      ))}
      <View class="flex-row gap-2 border-t border-border pt-5">
        <Input class="flex-1" accessibilityLabel="写评论" placeholder="写评论" />
        <Button>发送</Button>
      </View>
    </Scene>
  );
}

function HoverCards() {
  return (
    <View class="gap-8">
      <Section title="默认">
        <Row>
          <HoverCard
            popupClass="gap-0.5"
            trigger={
              <Button variant="link" testID="hover">
                @tyray-nsh-ui
              </Button>
            }
          >
            <Text class="font-semibold">tyray-nsh-ui</Text>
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
  Showcase: CommentScene,
  Content: HoverCards,
};
