import { Canvas, createAnimatedValue, effect, reduceMotion, Text, token, untracked, View } from "nsh";
import type { JSX } from "nsh";
import { Arc, Plot } from "nsh/base/plot";
import { type ChartColor, type ChartProps, motion, paint, write } from "../lib/chart";
import { font, polar } from "../lib/figure";

/** 一段刻度：到多少为止是什么颜色。 */
export interface GaugeSegment {
  to: number;
  /** 图表颜色，或者 `destructive`（危险）。 */
  color: ChartColor | "destructive";
}

const fill = (color: ChartColor | "destructive") => (color === "destructive" ? "fill-destructive" : paint[color].fill);

export interface GaugeChartProps extends ChartProps {
  value: number;
  /** 量程，默认 0 到 100。 */
  min?: number;
  max?: number;
  /** 数值下面的一行说明。 */
  label?: string;
  /** `progress` 是一段填满的弧，`dial` 是带刻度的表盘和指针。默认 `progress`。 */
  variant?: "progress" | "dial";
  /** 弧有多大，默认 270 度；180 是半圆。 */
  sweep?: number;
  color?: ChartColor;
  /** 分段：例如到 60 是绿色，到 85 是黄色。`progress` 用数值所在那段的颜色，`dial` 全部画在表盘上。 */
  segments?: GaugeSegment[];
  /** 表盘分几大格，默认 10。 */
  ticks?: number;
  /** 中间的内容，默认是数值和说明。 */
  children?: JSX.Element;
}

/** 仪表盘：一个数在量程里的什么位置。 */
export function GaugeChart(props: GaugeChartProps) {
  const min = () => props.min ?? 0;
  const max = () => props.max ?? 100;
  const half = () => (Math.min(360, Math.max(60, props.sweep ?? 270)) / 360) * Math.PI;
  const angle = (value: number) => -half() + ((Math.min(max(), Math.max(min(), value)) - min()) / (max() - min())) * half() * 2;
  const dial = () => props.variant === "dial";
  const color = () => props.segments?.find((segment) => props.value <= segment.to)?.color ?? props.segments?.[props.segments.length - 1]?.color ?? props.color ?? "chart-1";
  /** 弧不到底，下面的空白裁掉。单位是半径。 */
  const flat = () => half() <= Math.PI / 2;
  const tall = () => 1 + Math.max(0, -Math.cos(half())) + (half() < Math.PI ? 0.08 : 0) + (dial() && flat() ? 0.42 : 0);
  const needle = createAnimatedValue(untracked(() => angle(reduceMotion() ? props.value : min())));
  effect(() => {
    const to = angle(props.value);
    if (reduceMotion()) needle.set(to);
    else needle.timing(to, { duration: 700, easing: "easeOut" });
  });
  return (
    <View
      testID={props.testID}
      accessible
      role="progressbar"
      accessibilityLabel={props.accessibilityLabel}
      accessibilityValue={{ min: min(), max: max(), now: props.value, text: write(props, props.value) }}
      class={`relative w-full overflow-hidden ${props.class ?? ""}`}
      style={{ aspectRatio: 2 / tall() }}
    >
      <Plot data={[{}]} interactive={false} appearGeneration={1} motion={motion} class="pointer-events-none absolute inset-x-0 top-0 aspect-square">
        <If
          when={dial() && props.segments?.length}
          else={
            <Arc
              startAngle={-half()}
              endAngle={half()}
              innerRadius={dial() ? "94%" : "82%"}
              cornerRadius={99}
              class={dial() ? "fill-muted-foreground/30" : "fill-foreground/8"}
            />
          }
        >
          <Each of={props.segments ?? []}>
            {(segment, i) => (
              <Arc
                startAngle={angle(i() ? (props.segments?.[i() - 1]?.to ?? min()) : min()) + (i() ? 0.012 : 0)}
                endAngle={angle(segment().to)}
                innerRadius="94%"
                class={fill(segment().color)}
              />
            )}
          </Each>
        </If>
        <If when={!dial() && props.value > min()}>
          <Arc startAngle={-half()} endAngle={angle(props.value)} innerRadius="82%" cornerRadius={99} class={fill(color())} />
        </If>
      </Plot>
      <If when={dial()}>
        <Canvas
          accessibilityElementsHidden
          class="pointer-events-none absolute inset-x-0 top-0 aspect-square"
          draw={(pen, { width }) => {
            const middle = width / 2;
            const count = props.ticks ?? 10;
            pen.font = font(400, width < 180 ? 10 : 12);
            pen.textAlign = "center";
            pen.textBaseline = "middle";
            pen.lineCap = "round";
            for (let i = 0; i <= count * 5; i++) {
              const value = min() + ((max() - min()) * i) / (count * 5);
              const main = i % 5 === 0;
              pen.strokeStyle = main ? token("foreground") : token("muted-foreground");
              pen.globalAlpha = main ? 1 : 0.45;
              pen.lineWidth = main ? 1.5 : 1;
              const at = angle(value);
              pen.beginPath();
              pen.moveTo(...polar([middle, middle], middle * 0.9, at));
              pen.lineTo(...polar([middle, middle], middle * (main ? 0.84 : 0.87), at));
              pen.stroke();
              pen.globalAlpha = 1;
              if (!main || (half() >= Math.PI && i === count * 5)) continue;
              pen.fillStyle = token("muted-foreground");
              pen.fillText(Number(value.toPrecision(6)).toLocaleString(), ...polar([middle, middle], middle * 0.71, at));
            }
            pen.save();
            pen.translate(middle, middle);
            pen.rotate(needle);
            pen.fillStyle = token("foreground");
            pen.beginPath();
            pen.moveTo(-middle * 0.03, 0);
            pen.lineTo(0, -middle * 0.6);
            pen.lineTo(middle * 0.03, 0);
            pen.closePath();
            pen.fill();
            pen.beginPath();
            pen.arc(0, 0, middle * 0.055, 0, Math.PI * 2);
            pen.fill();
            pen.restore();
          }}
        />
      </If>
      <View
        class={`pointer-events-none absolute inset-x-0 h-0 items-center ${flat() && !dial() ? "justify-end" : "justify-center"}`}
        // 有指针时数值写在圆心下面，不会被指针挡住。
        style={{ top: `${((dial() ? (flat() ? 1.28 : 1.45) : 1) / tall()) * 100}%` }}
      >
        <If
          when={props.children}
          else={
            <View class="items-center">
              <Text class="text-2xl font-semibold tracking-tight text-foreground tabular-nums">{write(props, props.value)}</Text>
              <If when={props.label}>
                <Text class="text-sm text-muted-foreground">{props.label}</Text>
              </If>
            </View>
          }
        >
          {props.children}
        </If>
      </View>
    </View>
  );
}
