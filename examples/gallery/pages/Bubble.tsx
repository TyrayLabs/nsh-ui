import { signal, Text, View } from "nsh";
import { Avatar, Bubble, BubbleContent, BubbleGroup, BubbleReactions, type BubbleVariant } from "tyray-nsh-ui";
import { portrait } from "./sample";
import { type GalleryPage, Scene, Section } from "./section";

/** 群聊：自己的话在右边，别人的在左边。 */
function GroupScene() {
  const talk: [string, string, string][] = [
    ["周远", "#a58b74", "周六的票买好了，早上七点二十那班。"],
    ["陈默", "#7f9a86", "我带早饭，有人不吃葱吗？"],
  ];
  return (
    <Scene class="max-w-md">
      <View class="flex-row items-center border-b border-border px-5 py-3.5">
        <Text class="flex-1 text-sm font-medium text-card-foreground">周末爬山</Text>
        <Text class="text-xs text-muted-foreground">3 人</Text>
      </View>
      <View class="gap-4 p-5">
        {talk.map(([name, tone, text]) => (
          <View class="flex-row items-center gap-2">
            <Avatar size="sm" name={name} src={portrait(tone)} />
            <Bubble variant="muted">
              <BubbleContent>{text}</BubbleContent>
            </Bubble>
          </View>
        ))}
        <Bubble align="end">
          <BubbleContent>我不吃，谢谢！水和雨衣我来准备。</BubbleContent>
        </Bubble>
        <View class="flex-row items-center gap-2">
          <Avatar size="sm" name="周远" src={portrait("#a58b74")} />
          <Bubble variant="muted">
            <BubbleContent>好，那就地铁口见。</BubbleContent>
          </Bubble>
        </View>
      </View>
    </Scene>
  );
}

const variants: [BubbleVariant, string][] = [
  ["default", "默认：周六去爬山，来吗？"],
  ["secondary", "次要：几点出发？"],
  ["muted", "浅色：我都可以，听你们的。"],
  ["tinted", "淡主色：天气预报说是晴天。"],
  ["outline", "描边：记得带水和防晒。"],
  ["ghost", "没有外框：从南门上山，走到观景台大约两小时。中午在山顶吃饭，下午四点前下山。"],
  ["destructive", "危险：这条消息没有发出去。"],
];

function Bubbles() {
  const picked = signal("还没选");
  return (
    <View class="gap-8">
      <Section title="种类">
        {variants.map(([variant, text]) => (
          <Bubble variant={variant} testID={`bubble-${variant}`}>
            <BubbleContent>{text}</BubbleContent>
          </Bubble>
        ))}
      </Section>
      <Section title="对话">
        <Bubble align="end" testID="mine">
          <BubbleContent>周六早上 8 点，南门集合。</BubbleContent>
        </Bubble>
        <BubbleGroup>
          <Bubble variant="muted">
            <BubbleContent>好，我开车，可以带两个人。</BubbleContent>
          </Bubble>
          <Bubble variant="muted" class="mb-3">
            <BubbleContent>要不要顺便去吃那家面馆？</BubbleContent>
            <BubbleReactions label="2 个赞，1 个火">👍 2  🔥</BubbleReactions>
          </Bubble>
        </BubbleGroup>
      </Section>
      <Section title="能点击">
        <View class="flex-row flex-wrap gap-2">
          {["好的，没问题", "我晚点到", "这次去不了"].map((text) => (
            <Bubble variant="outline">
              <BubbleContent onPress={() => picked.set(text)}>{text}</BubbleContent>
            </Bubble>
          ))}
        </View>
        <Text class="text-sm text-muted-foreground">{`回复：${picked()}`}</Text>
      </Section>
    </View>
  );
}

export const bubblePage: GalleryPage = {
  id: "bubble",
  title: "气泡 Bubble",
  description: "对话里的一段话。",
  Showcase: GroupScene,
  Content: Bubbles,
};
