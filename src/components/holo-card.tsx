import type { AnimatedNode, AnimatedValue, JSX, ViewRef } from "nsh";
import { Animated, cleanup, context, createAnimatedValue, effect, reduceMotion, Shader, ShaderEffect, signal, untracked, View } from "nsh";
import { foilShader, foils, frameShader, frames, glareShader, type HoloFoil, type HoloFrame } from "../lib/foil";
import { focusRing } from "../lib/look";
import { themeSize } from "../lib/theme-size";

export type { HoloFoil, HoloFrame } from "../lib/foil";

export interface HoloCardProps {
  /** 铺闪膜的底图，一般是 `Image`，铺满整张卡。闪膜按它的明暗和纹路反光。 */
  backdrop?: JSX.Element;
  /** 闪膜上面的内容：主体、文字。闪膜不会盖住它们。想要浮起来的放进 `HoloCardLayer`。 */
  children?: JSX.Element;
  /** 背面。写了才能翻面。 */
  back?: JSX.Element;
  /** 是否翻到背面，变化时转过去。 */
  flipped?: boolean;
  /**
   * 闪膜，默认 `rainbow`：
   * `rainbow` 彩虹光栅、`cosmos` 星尘、`laser` 镭射菱格、`crystal` 碎冰、`burst` 放射光芒、`gold` 鎏金刻线、`none` 没有。
   */
  foil?: HoloFoil;
  /** 闪膜的强度，0 到 1，默认 0.85。 */
  strength?: number;
  /** 金属边框，默认 `silver`：`gold`、`silver`、`black`、`prism`（彩色）、`none`。 */
  frame?: HoloFrame;
  /** 边框的粗细，默认 8。 */
  frameWidth?: number;
  /** 指针靠近时外圈光晕的颜色，任意 CSS 颜色。不写就没有。 */
  glow?: string;
  /** 最多倾斜多少度，默认 14。 */
  tilt?: number;
  /** 没人碰时自己慢慢晃，默认 `false`。会一直重画，一屏放一两张就好。 */
  idle?: boolean;
  /** 给了就能点击，例如翻面、放大。 */
  onPress?: () => void;
  /** 读屏软件念的名字。能点击时要写。 */
  accessibilityLabel?: string;
  /** 追加的 class。默认宽 `w-64`、比例 5:7，横着的卡写 `w-80 aspect-8/5`。 */
  class?: string;
  testID?: string;
}

const Light = context<{ x: AnimatedValue; y: AnimatedValue; light: LightUniforms; foil: () => number } | null>(null);

/** 交给着色器的光。 */
interface LightUniforms {
  px: AnimatedNode;
  py: AnimatedNode;
  on: AnimatedNode;
}

/** 光按小步变化：值没变着色器就不重画，慢慢晃时能少画一大半，倾斜本身不受影响。 */
const stepped = (value: AnimatedValue, step: number): AnimatedNode => value.sub(value.mod(step));

/** 跟手时的弹簧，和放开后回正的弹簧。 */
const follow = { stiffness: 240, damping: 24 };
const settle = { stiffness: 50, damping: 9 };
const clamp = (value: number) => Math.max(-1, Math.min(1, value));

/**
 * 闪卡：跟着指针倾斜，闪膜、金属边框和反光一起变化。手机上按住滑动。
 * 用着色器画，没有 GPU 的机器上只显示内容。减少动态效果时不倾斜，闪膜停在一个角度。
 */
export function HoloCard(props: HoloCardProps) {
  // 光的位置：左上角是 -1、-1。停着时略偏左上，边框才有高光。
  const x = createAnimatedValue(0);
  const y = createAnimatedValue(0);
  const on = createAnimatedValue(0);
  const flip = createAnimatedValue(props.flipped ? 180 : 0);
  let box: ViewRef | undefined;
  let size = { width: 1, height: 1 };
  let held = false;
  let resting: { stop: () => void } | undefined;

  const sway = (value: AnimatedValue, reach: number, duration: number) =>
    Animated.loop(
      Animated.sequence([
        Animated.timing(value, { toValue: reach, duration, easing: "easeInOut" }),
        Animated.timing(value, { toValue: -reach, duration: duration * 2, easing: "easeInOut" }),
        Animated.timing(value, { toValue: 0, duration, easing: "easeInOut" }),
      ]),
    );
  const stopResting = () => {
    resting?.stop();
    resting = undefined;
  };
  const rest = () => {
    stopResting();
    if (!props.idle || reduceMotion()) return;
    const both = Animated.parallel([sway(x, 0.6, 2100), sway(y, 0.45, 2900)]);
    both.start();
    on.timing(0.7, { duration: 1000 });
    resting = both;
  };
  effect(() => {
    void [props.idle, reduceMotion()];
    if (!held) rest();
  });
  cleanup(stopResting);

  const point = (left: number, top: number) => {
    if (reduceMotion()) return;
    held = true;
    stopResting();
    x.spring(clamp((left / size.width) * 2 - 1), follow);
    y.spring(clamp((top / size.height) * 2 - 1), follow);
    on.spring(1, follow);
  };
  const leave = () => {
    if (!held) return;
    held = false;
    y.spring(0, settle);
    on.spring(0, settle);
    x.spring(0, settle).then(({ finished }) => {
      if (finished && !held) rest();
    });
  };
  // 手指只看不抢：页面仍然能滚动，一滚动就算放开。
  let origin = { x: 0, y: 0 };
  const touch = async (pageX: number, pageY: number) => {
    const at = await box?.measure();
    if (!at) return;
    origin = at.pagePosition;
    point(pageX - origin.x, pageY - origin.y);
  };

  // 背面只在翻着的时候放上去，平时不多画一份。
  const turned = () => !!props.flipped && !!props.back;
  const backShown = signal(turned());
  let first = true;
  effect(() => {
    const over = turned();
    const to = over ? 180 : 0;
    if (over) backShown.set(true);
    const done = () => {
      if (!untracked(turned)) backShown.set(false);
    };
    if (first || reduceMotion()) {
      flip.set(to);
      done();
    } else flip.spring(to, { stiffness: 90, damping: 14 }).then(({ finished }) => finished && done());
    first = false;
  });

  const tilt = () => props.tilt ?? 14;
  const frame = () => props.frame ?? "silver";
  const border = () => (frame() === "none" ? 0 : (props.frameWidth ?? 8));
  const radius = () => themeSize("radius-2xl");
  const light: LightUniforms = { px: stepped(x, 0.03), py: stepped(y, 0.03), on: stepped(on, 0.05) };
  /** 一面的姿态。两面各转各的，转过一半时换另一面出现。 */
  const pose = (turned: 0 | 180) => ({
    opacity: flip.interpolate({ inputRange: [89.9, 90], outputRange: turned ? [0, 1] : [1, 0] }),
    transform: [
      { perspective: 900 },
      { rotateX: y.mul(-tilt()) },
      { rotateY: x.mul(tilt() * 1.15).add(flip).add(-turned) },
      { scale: on.mul(0.04).add(1) },
    ],
  });
  const shell = (content: () => JSX.Element) => (
    <>
      <If when={frame() !== "none"}>
        <Shader
          source={frameShader}
          uniforms={{ px: light.px, py: light.py, on: light.on, metal: frames.indexOf(frame() as (typeof frames)[number]), radius: radius(), width: border() }}
          class="absolute inset-0 overflow-hidden rounded-2xl bg-muted"
        />
      </If>
      <View
        class="absolute overflow-hidden bg-card"
        style={{ top: border(), right: border(), bottom: border(), left: border(), borderRadius: Math.max(0, radius() - border()) }}
      >
        {content()}
      </View>
      <Shader source={glareShader} uniforms={{ px: light.px, py: light.py, on: light.on }} class="absolute inset-0 overflow-hidden rounded-2xl" />
    </>
  );

  return (
    <View
      ref={box}
      testID={props.testID}
      role={props.onPress ? "button" : props.accessibilityLabel ? "group" : undefined}
      accessibilityLabel={props.accessibilityLabel}
      onPress={props.onPress ? () => props.onPress?.() : undefined}
      onLayout={({ bounds }) => {
        size = bounds.size;
      }}
      onMouseMove={(event) => point(event.position.x, event.position.y)}
      onMouseLeave={leave}
      onTouchStart={(event) => event.pointerType === "touch" && void touch(event.pageX, event.pageY)}
      onTouchMove={(event) => event.pointerType === "touch" && held && point(event.pageX - origin.x, event.pageY - origin.y)}
      onTouchEnd={(event) => event.pointerType === "touch" && leave()}
      onTouchCancel={leave}
      class={`relative aspect-5/7 w-64 rounded-2xl ${props.onPress ? focusRing : ""} ${props.class ?? ""}`}
    >
      <If when={props.glow}>
        {(color) => (
          <View
            accessibilityElementsHidden
            class="pointer-events-none absolute inset-1 rounded-2xl"
            style={{ opacity: on, boxShadow: `0 0 24px ${color()}, 0 0 72px ${color()}` }}
          />
        )}
      </If>
      <Light.Provider value={{ x, y, light, foil: () => foils.indexOf(props.foil ?? "rainbow") }}>
        <If when={backShown()}>
          <View accessibilityElementsHidden={!turned()} class="pointer-events-none absolute inset-0 rounded-2xl shadow-xl" style={pose(180)}>
            {shell(() => props.back)}
          </View>
        </If>
        <View accessibilityElementsHidden={turned()} class="pointer-events-none absolute inset-0 rounded-2xl shadow-xl" style={pose(0)}>
          {shell(() => (
            <>
              <ShaderEffect
                source={foilShader}
                uniforms={{ px: light.px, py: light.py, on: light.on, kind: foils.indexOf(props.foil ?? "rainbow"), strength: props.strength ?? 0.85 }}
                class="absolute inset-0"
              >
                {props.backdrop}
              </ShaderEffect>
              <View class="absolute inset-0">{props.children}</View>
            </>
          ))}
        </View>
      </Light.Provider>
    </View>
  );
}

export interface HoloCardLayerProps {
  /** 浮起多高，默认 1。越大跟着指针移动得越多；负数是往里沉。 */
  depth?: number;
  /** 这一层也带上卡片的闪膜，0 到 1 是强度，默认 0。主体用 0.4 左右，文字不要用。 */
  shine?: number;
  children?: JSX.Element;
  /** 追加的 class，默认铺满整张卡。 */
  class?: string;
}

/** `HoloCard` 里浮起来的一层，倾斜时和背景错开，看起来有前后。 */
export function HoloCardLayer(props: HoloCardLayerProps) {
  const light = Light();
  const reach = () => (props.depth ?? 1) * 7;
  return (
    <View
      class={`absolute inset-0 ${props.class ?? ""}`}
      style={light ? { transform: [{ translateX: light.x.mul(reach()) }, { translateY: light.y.mul(reach()) }] } : undefined}
    >
      <If when={light && props.shine} else={props.children}>
        <ShaderEffect
          source={foilShader}
          uniforms={{ px: light!.light.px, py: light!.light.py, on: light!.light.on, kind: light!.foil(), strength: props.shine ?? 0 }}
          class="flex-1"
        >
          {props.children}
        </ShaderEffect>
      </If>
    </View>
  );
}
