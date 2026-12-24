import { signal, Text, View } from "nsh";
import { Field, FieldDescription, FieldTitle, Slider } from "nsh-ui";
import { type GalleryPage, Section } from "./section";

function Sliders() {
  const volume = signal(40);
  const saved = signal(40);
  const price = signal<[number, number]>([200, 800]);
  return (
    <View class="gap-8">
      <Section title="基本">
        <Field>
          <View class="flex-row justify-between">
            <FieldTitle>音量</FieldTitle>
            <Text class="text-sm text-muted-foreground">{`${volume()}`}</Text>
          </View>
          <Slider
            testID="volume"
            value={volume()}
            onChange={({ value }) => volume.set(value as number)}
            onChangeEnd={({ value }) => saved.set(value as number)}
          />
          <FieldDescription>{`松手后保存：${saved()}`}</FieldDescription>
        </Field>
      </Section>
      <Section title="范围">
        <Slider
          testID="price"
          value={price()}
          onChange={({ value }) => price.set(value as [number, number])}
          max={1000}
          step={10}
          startAccessibilityLabel="最低价"
          accessibilityLabel="最高价"
        />
        <Text class="text-sm text-muted-foreground">{`${price()[0]} 元到 ${price()[1]} 元`}</Text>
      </Section>
      <Section title="两端和大步长">
        <Slider testID="start" defaultValue={0} accessibilityLabel="最小值" />
        <Slider testID="end" defaultValue={100} accessibilityLabel="最大值" />
        <Slider testID="step" defaultValue={50} step={25} accessibilityLabel="每次 25" />
      </Section>
      <Section title="禁用">
        <Slider testID="disabled" disabled defaultValue={60} accessibilityLabel="亮度" />
      </Section>
      <Section title="竖向">
        <View class="h-40 flex-row gap-8">
          <Slider testID="vertical" axis="vertical" defaultValue={50} accessibilityLabel="低音" />
          <Slider axis="vertical" defaultValue={25} accessibilityLabel="中音" />
          <Slider axis="vertical" defaultValue={[20, 80]} accessibilityLabel="高音" />
        </View>
      </Section>
    </View>
  );
}

export const sliderPage: GalleryPage = {
  id: "slider",
  title: "滑块 Slider",
  description: "拖动选择一个数或一段范围。",
  Content: Sliders,
};
