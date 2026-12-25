import { signal, Text, View } from "nsh";
import { Button, Icon, type IconName, TextFlip } from "tyray-nsh-ui";
import { type GalleryPage, Scene, Section } from "./section";

const trips: { place: string; icon: IconName; days: string; price: string; detail: string }[] = [
  { place: "大理", icon: "sun", days: "3 天", price: "¥1,280", detail: "环洱海骑一圈，傍晚在龙龛码头看日落。" },
  { place: "青岛", icon: "map-pin", days: "2 天", price: "¥860", detail: "住在老城区，早上去八大关散步。" },
  { place: "喀纳斯", icon: "telescope", days: "5 天", price: "¥3,960", detail: "九月中旬去，白桦林正好全黄。" },
  { place: "景德镇", icon: "palette", days: "2 天", price: "¥720", detail: "上午拉坯，下午逛陶溪川的市集。" },
];

/** 旅行应用的首页：标题里的地名一换，下面的行程跟着换。 */
function TripScene() {
  const at = signal(0);
  const trip = () => trips[at()];
  return (
    <View class="w-full max-w-xl items-center gap-8">
      <View class="flex-row flex-wrap items-center justify-center gap-2 sm:gap-3">
        <Text class="text-3xl font-semibold tracking-tight text-foreground sm:text-5xl">周末去</Text>
        <TextFlip
          testID="trip-place"
          variant="box"
          class="text-3xl font-semibold tracking-tight sm:text-5xl"
          words={trips.map(({ place }) => place)}
          interval={3000}
          onChange={({ index }) => at.set(index)}
        />
        <Text class="text-3xl font-semibold tracking-tight text-foreground sm:text-5xl">走走</Text>
      </View>
      <Scene class="flex-row items-center gap-4 p-4 sm:p-5">
        <View class="size-12 items-center justify-center rounded-lg bg-muted">
          <Icon name={trip().icon} class="size-5 tint-foreground" />
        </View>
        <View class="min-w-0 flex-1 gap-1">
          <Text testID="trip-detail" class="text-sm font-medium text-card-foreground">{`${trip().place} · ${trip().days}`}</Text>
          <Text class="text-sm text-muted-foreground">{trip().detail}</Text>
        </View>
        <View class="items-end gap-1.5">
          <Text class="text-base font-semibold text-card-foreground tabular-nums">{trip().price}</Text>
          <Button size="sm">看行程</Button>
        </View>
      </Scene>
    </View>
  );
}

function TextFlips() {
  const running = signal(true);
  return (
    <View class="gap-8">
      <Section title="基本用法">
        <View class="flex-row flex-wrap items-center gap-2">
          <Text class="text-2xl font-semibold text-foreground">让团队更</Text>
          <TextFlip testID="basic" class="text-2xl font-semibold text-primary" words={["专注", "默契", "有创造力"]} />
          <Text class="text-2xl font-semibold text-foreground">一点</Text>
        </View>
      </Section>
      <Section title="装在方框里">
        <View class="flex-row flex-wrap items-center gap-2">
          <Text class="text-2xl font-semibold text-foreground">用 nsh 写</Text>
          <TextFlip testID="box" variant="box" class="text-2xl font-semibold" words={["桌面应用", "网站", "手机 App"]} />
        </View>
      </Section>
      <Section title="换得快一点">
        <TextFlip testID="fast" class="text-lg font-medium" words={["整理照片", "压缩视频", "合并 PDF", "识别文字"]} interval={1200} />
      </Section>
      <Section title="暂停">
        <View class="flex-row items-center gap-4">
          <Button variant="outline" size="sm" testID="toggle" onPress={() => running.set(!running())}>
            {running() ? "暂停" : "继续"}
          </Button>
          <TextFlip testID="paused" class="text-lg font-medium" words={["春", "夏", "秋", "冬"]} interval={1000} active={running()} />
        </View>
      </Section>
    </View>
  );
}

export const textFlipPage: GalleryPage = {
  id: "text-flip",
  title: "轮流换词 TextFlip",
  description: "一句话里换着词说，旁边的字平滑让开。",
  Showcase: TripScene,
  Content: TextFlips,
};
