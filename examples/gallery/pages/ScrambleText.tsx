import { signal, Text, View } from "nsh";
import { Button, Icon, ScrambleText, Separator } from "tyray-nsh-ui";
import { type GalleryPage, Scene, Section } from "./section";

const secrets = [
  { name: "访问密钥", value: "nk7f 2Qd9 xW4e 81Lm" },
  { name: "恢复短语", value: "晚风 旧信 灯塔 归舟" },
  { name: "配对码", value: "4817 2069" },
];

/** 新设备的密钥：平时是乱码，按一下才解开。 */
function SecretScene() {
  const open = signal(false);
  return (
    <Scene class="max-w-md">
      <View class="flex-row items-center gap-3 p-5">
        <View class="size-10 items-center justify-center rounded-lg bg-muted">
          <Icon name={open() ? "eye" : "lock"} class="size-4.5 tint-foreground" />
        </View>
        <View class="min-w-0 flex-1 gap-0.5">
          <Text class="text-base font-semibold text-card-foreground">新设备已经登记</Text>
          <Text class="text-sm text-muted-foreground">{open() ? "抄下来，别截图。" : "旁边没有人的时候再看。"}</Text>
        </View>
      </View>
      <Separator />
      <View class="gap-5 p-5">
        {secrets.map(({ name, value }) => (
          <View class="gap-1">
            <Text class="text-sm text-muted-foreground">{name}</Text>
            <ScrambleText class="font-mono text-lg font-medium" text={value} speed={70} active={open()} />
          </View>
        ))}
      </View>
      <View class="border-t border-border bg-muted/40 p-4">
        <Button testID="reveal" variant={open() ? "outline" : "default"} iconStart={<Icon name={open() ? "eye-off" : "eye"} />} onPress={() => open.set(!open())}>
          {open() ? "重新藏起来" : "显示密钥"}
        </Button>
      </View>
    </Scene>
  );
}

function ScrambleTexts() {
  const over = signal(false);
  const lines = ["正在连接深空网络", "信号来自四十光年外", "内容已经翻译完成"];
  const at = signal(0);
  return (
    <View class="gap-8">
      <Section title="基本用法">
        <ScrambleText testID="basic" class="text-2xl font-semibold tracking-tight" text="你收到一封来自未来的信" />
      </Section>
      <Section title="英文和数字">
        <ScrambleText testID="mixed" class="font-mono text-lg" text="Flight NSH-2048, Gate 17" />
      </Section>
      <Section title="自己选乱码用的字">
        <View class="gap-3">
          <ScrambleText class="font-mono text-lg" text="01001000 01101001" characters="01" />
          <ScrambleText class="font-mono text-lg" text="LOADING COMPLETE" characters="#%&*+=?/" scrambleClass="text-chart-2" />
        </View>
      </Section>
      <Section title="换一句">
        <View class="items-start gap-4">
          <ScrambleText testID="change" class="text-lg font-medium" text={lines[at()]} />
          <Button variant="outline" size="sm" testID="next" onPress={() => at.set((at() + 1) % lines.length)}>
            下一句
          </Button>
        </View>
      </Section>
      <Section title="悬停时解开">
        <View testID="hover" class="self-start rounded-lg border border-border px-4 py-3" onMouseEnter={() => over.set(true)} onMouseLeave={() => over.set(false)}>
          <ScrambleText testID="hover-text" class="text-base" text="凶手就是管家" speed={90} active={over()} />
        </View>
      </Section>
    </View>
  );
}

export const scrambleTextPage: GalleryPage = {
  id: "scramble-text",
  title: "乱码解开 ScrambleText",
  description: "先是一串乱码，再从前往后变成正文。",
  Showcase: SecretScene,
  Content: ScrambleTexts,
};
