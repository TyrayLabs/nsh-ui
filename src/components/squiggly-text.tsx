import { cleanup, createAnimatedValue, Easing, effect, reduceMotion, ShaderEffect } from "nsh";
import { type MovingTextProps, overhang, Sentence, ShaderInk } from "../lib/moving-text";

export interface SquigglyTextProps extends MovingTextProps {
  /** 要显示的文字。 */
  text: string;
  /** 抖动的幅度，默认 2.5。字越小要越小，否则看不清。 */
  strength?: number;
  /** 一秒换几个样子，默认 8，像翻动画。 */
  speed?: number;
  /** 起伏的大小，默认 14。越小边缘越碎。 */
  scale?: number;
  /** 是否抖动，默认 `true`。停下时仍是手绘的样子。 */
  active?: boolean;
}

const shader = /* wgsl */ `
struct Uniforms { strength: f32, scale: f32, frame: f32 }

fn hash(p: vec2f) -> f32 {
  let q = bitcast<vec2u>(vec2i(floor(p)));
  var h = q.x * 374761393u + q.y * 668265263u;
  h = (h ^ (h >> 13u)) * 1274126177u;
  return f32(h ^ (h >> 16u)) / 4294967295.0;
}
fn noise(p: vec2f) -> f32 {
  let i = floor(p);
  let f = fract(p);
  let u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2f(1.0, 0.0)), u.x), mix(hash(i + vec2f(0.0, 1.0)), hash(i + vec2f(1.0, 1.0)), u.x), u.y);
}

fn shade(uv: vec2f) -> vec4f {
  let p = uv * nsh.size;
  let seed = floor(uniforms.frame + 0.01) * 53.0;
  let q = p / uniforms.scale;
  let push = vec2f(noise(q + seed), noise(q + seed + 211.0)) - 0.5;
  return sample_content((p + push * 2.0 * uniforms.strength) / nsh.size);
}`;

/** 轮换的样子有几个。 */
const frames = 6;

/** 边缘像手绘一样抖动的文字。用着色器画，没有 GPU 的机器上是普通文字。 */
export function SquigglyText(props: SquigglyTextProps) {
  const frame = createAnimatedValue(0);
  effect(() => {
    if (props.active === false || reduceMotion()) return;
    frame.keyframes([0, frames], {
      duration: (frames * 1000) / Math.max(1, props.speed ?? 8),
      easing: Easing.steps(frames),
      iterations: "infinite",
    });
    cleanup(() => void frame.stop());
  });
  const strength = () => props.strength ?? 2.5;
  return (
    <Sentence level={props.level} class={props.class} testID={props.testID} label={props.text}>
      <ShaderEffect
        accessibilityElementsHidden
        source={shader}
        maxSampleOffset={Math.ceil(strength()) + overhang}
        uniforms={{ strength: strength(), scale: Math.max(1, props.scale ?? 14), frame }}
      >
        <ShaderInk text={props.text} />
      </ShaderEffect>
    </Sentence>
  );
}
