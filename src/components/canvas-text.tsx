import { cleanup, createAnimatedValue, effect, reduceMotion, ShaderEffect, token } from "nsh";
import { type MovingTextProps, overhang, Sentence, ShaderInk } from "../lib/moving-text";

export interface CanvasTextProps extends MovingTextProps {
  /** 要显示的文字，可以换行。粗一点、大一点才看得清里面的线。 */
  text: string;
  /** 颜色，任意 CSS 颜色，最多 8 个：第一个是底色，其余是线。默认用主题的主色和图表色；主题色用 `token("chart-1")` 取。 */
  colors?: string[];
  /** 线和线的距离，默认 7。 */
  gap?: number;
  /** 线的粗细，默认 3。 */
  lineWidth?: number;
  /** 弯曲的幅度，默认 16，`0` 是直线。 */
  curve?: number;
  /** 流动一轮的秒数，默认 8。 */
  duration?: number;
  /** 是否流动，默认 `true`。 */
  active?: boolean;
}

const shader = /* wgsl */ `
struct Uniforms { colors: array<vec4f, 8>, count: f32, gap: f32, line: f32, bend: f32, phase: f32 }

fn shade(uv: vec2f) -> vec4f {
  let ink = sample_content(uv).a;
  let p = uv * nsh.size;
  // 两道波叠在一起。相位只乘整数，转完一圈正好接上。
  let wave = sin(p.x * 0.017 + uniforms.phase) + 0.6 * sin(p.x * 0.031 - uniforms.phase * 2.0 + p.y * 0.012);
  let band = (p.y + wave * uniforms.bend + p.x * 0.12) / uniforms.gap;
  let row = i32(floor(band)) + 1024;
  let off = abs(fract(band) - 0.5) * uniforms.gap;
  let soft = 0.6 / nsh.scale;
  let on = 1.0 - smoothstep(uniforms.line * 0.5 - soft, uniforms.line * 0.5 + soft, off);
  let lines = max(i32(uniforms.count) - 1, 1);
  let tone = uniforms.colors[min(row % lines + 1, 7)];
  let base = uniforms.colors[0];
  let color = mix(base, tone, on * step(1.5, uniforms.count));
  return vec4f(color.rgb, color.a * ink);
}`;

/** 彩色曲线在字里流动，适合大标题。用着色器画，没有 GPU 的机器上是普通文字；减少动态效果时线不动。 */
export function CanvasText(props: CanvasTextProps) {
  const phase = createAnimatedValue(0);
  effect(() => {
    if (props.active === false || reduceMotion()) return;
    phase.keyframes([0, Math.PI * 2], { duration: (props.duration ?? 8) * 1000, iterations: "infinite", easing: "linear" });
    cleanup(() => void phase.stop());
  });
  const colors = () =>
    props.colors?.length
      ? props.colors.slice(0, 8)
      : [token("primary"), token("chart-1"), token("chart-4"), token("chart-2"), token("chart-5")];
  return (
    <Sentence level={props.level} class={props.class} testID={props.testID} label={props.text}>
      <ShaderEffect
        accessibilityElementsHidden
        source={shader}
        maxSampleOffset={overhang}
        uniforms={{
          colors: colors(),
          count: colors().length,
          gap: Math.max(1, props.gap ?? 7),
          line: props.lineWidth ?? 3,
          bend: props.curve ?? 16,
          phase,
        }}
      >
        <ShaderInk text={props.text} />
      </ShaderEffect>
    </Sentence>
  );
}
