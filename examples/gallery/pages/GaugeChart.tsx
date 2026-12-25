import { signal, Text, View } from "nsh";
import { GaugeChart, type GaugeSegment, Slider } from "tyray-nsh-ui";
import { type GalleryPage, Row, Scene, SceneTitle, Section } from "./section";

const levels: GaugeSegment[] = [
  { to: 60, color: "chart-2" },
  { to: 85, color: "chart-4" },
  { to: 100, color: "destructive" },
];

function Showcase() {
  const speed = signal(86);
  return (
    <Scene class="max-w-2xl gap-6 p-6">
      <SceneTitle title="驾驶舱" detail="拖动滑块，指针和电量跟着变" />
      <View class="flex-row flex-wrap items-end justify-center gap-8">
        <GaugeChart
          variant="dial"
          accessibilityLabel="时速"
          value={speed()}
          max={200}
          label="km/h"
          segments={[
            { to: 120, color: "muted" },
            { to: 160, color: "chart-4" },
            { to: 200, color: "destructive" },
          ]}
          class="w-64"
        />
        <GaugeChart accessibilityLabel="剩余电量" value={Math.round(100 - speed() * 0.32)} label="剩余电量" color="chart-2" formatValue={(value) => `${value}%`} class="w-44" />
      </View>
      <Slider accessibilityLabel="时速滑块" value={speed()} max={200} onChange={({ value }) => speed.set(value as number)} />
    </Scene>
  );
}

function Content() {
  return (
    <View class="gap-8">
      <Section title="进度">
        <Row>
          <GaugeChart testID="gauge" accessibilityLabel="本月目标完成度" value={72} label="本月目标" formatValue={(value) => `${value}%`} class="w-44" />
          <GaugeChart testID="gauge-half" accessibilityLabel="磁盘用量" value={186} max={256} sweep={180} label="共 256 GB" color="chart-3" formatValue={(value) => `${value} GB`} class="w-52" />
          <GaugeChart testID="gauge-full" accessibilityLabel="倒计时" value={40} max={60} sweep={360} color="chart-4" class="w-36">
            <Text class="text-3xl font-light text-foreground tabular-nums">40</Text>
          </GaugeChart>
        </Row>
      </Section>
      <Section title="按数值换颜色">
        <Row>
          {[42, 78, 93].map((value) => (
            <GaugeChart accessibilityLabel={`处理器用量 ${value}`} value={value} segments={levels} label={value > 85 ? "很忙" : value > 60 ? "偏高" : "正常"} formatValue={(v) => `${v}%`} class="w-36" />
          ))}
        </Row>
      </Section>
      <Section title="表盘">
        <Row>
          <GaugeChart testID="dial" variant="dial" accessibilityLabel="室外温度" value={24} min={-20} max={40} ticks={6} label="室外温度" formatValue={(value) => `${value}°`} class="w-56" />
          <GaugeChart testID="dial-half" variant="dial" sweep={180} accessibilityLabel="处理器温度" value={78} ticks={5} segments={levels} formatValue={(value) => `${value}°`} class="w-64" />
        </Row>
      </Section>
    </View>
  );
}

export const gaugeChartPage: GalleryPage = {
  id: "gauge-chart",
  title: "仪表盘 GaugeChart",
  description: "一个数在量程里的什么位置：进度弧，或者带指针的表盘。",
  Showcase,
  Content,
};
