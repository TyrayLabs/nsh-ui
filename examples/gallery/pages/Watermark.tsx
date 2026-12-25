import { signal, Text, View } from "nsh";
import { Badge, Button, Separator, Slider, Watermark } from "tyray-nsh-ui";
import { type GalleryPage, Scene, SceneTitle, Section } from "./section";

/** 内部合同预览：带着查看人的名字。 */
function ContractScene() {
  const rows: [string, string][] = [
    ["甲方", "杭州远山科技有限公司"],
    ["乙方", "上海青禾设计工作室"],
    ["金额", "¥186,000.00"],
    ["期限", "2027 年 1 月 1 日至 6 月 30 日"],
  ];
  return (
    <Scene class="max-w-lg">
      <Watermark content={["林晓 8086", "仅供内部查看"]} size="sm" gap={[60, 48]}>
        <View class="gap-5 p-8">
          <SceneTitle title="品牌设计服务合同" detail="编号 HT-2026-1187">
            <Badge variant="outline">待签署</Badge>
          </SceneTitle>
          <Separator />
          {rows.map(([name, value]) => (
            <View class="flex-row gap-4">
              <Text class="w-16 text-sm text-muted-foreground">{name}</Text>
              <Text class="min-w-0 flex-1 text-sm text-card-foreground">{value}</Text>
            </View>
          ))}
          <Text class="text-sm leading-relaxed text-muted-foreground">
            乙方按双方确认的需求完成标志、色彩和版式设计，分三个阶段交付。甲方在收到每个阶段的成果后五个工作日内确认或提出修改意见。
          </Text>
          <View class="flex-row justify-end gap-2">
            <Button variant="outline">退回修改</Button>
            <Button>签署</Button>
          </View>
        </View>
      </Watermark>
    </Scene>
  );
}

const picture = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="64" viewBox="0 0 240 64"><g fill="none" stroke="#808080" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><circle cx="32" cy="32" r="22"/><path d="m22 32 7 7 14-14"/><path d="M80 32h140"/></g></svg>',
)}`;
const box = "h-56 rounded-lg border border-border";

function Watermarks() {
  const angle = signal(-22);
  const pressed = signal(0);
  return (
    <View class="gap-8">
      <Section title="基本用法">
        <Watermark testID="basic" content="内部资料" class={box}>
          <View class="flex-1 items-center justify-center gap-2">
            <Button testID="under" variant="outline" onPress={() => pressed.set(pressed() + 1)}>
              水印下面也能点
            </Button>
            <Text class="text-sm text-muted-foreground">{`点了 ${pressed()} 次`}</Text>
          </View>
        </Watermark>
      </Section>
      <Section title="多行">
        <Watermark content={["tyray-nsh-ui", "请勿外传"]} class={box} />
      </Section>
      <Section title="图片">
        <Watermark image={picture} width={120} height={32} opacity={0.25} gap={[60, 60]} class={box} />
      </Section>
      <Section title="角度、间距和浓淡">
        <Watermark content="草稿" size="lg" rotate={angle()} gap={[48, 40]} opacity={0.2} class={box} />
        <View class="max-w-xs gap-3">
          <Slider min={-90} max={90} value={angle()} onChange={({ value }) => angle.set(value as number)} accessibilityLabel="角度" />
          <Text class="text-sm text-muted-foreground tabular-nums">{`旋转 ${angle()}°`}</Text>
        </View>
      </Section>
    </View>
  );
}

export const watermarkPage: GalleryPage = {
  id: "watermark",
  title: "水印 Watermark",
  description: "给一块内容盖上重复的文字或图片。",
  Showcase: ContractScene,
  Content: Watermarks,
};
