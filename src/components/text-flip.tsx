import type { ViewRef } from "nsh";
import { cleanup, createMotion, effect, reduceMotion, signal, Text, untracked, View } from "nsh";
import { type MovingTextProps, Sentence } from "../lib/moving-text";

const variants = {
  plain: "",
  box: "overflow-hidden rounded-xl border border-border bg-card px-3 py-1",
};

export interface TextFlipProps extends MovingTextProps {
  /** 轮流显示的词。 */
  words: string[];
  /** 每个词停多少毫秒，默认 2500。 */
  interval?: number;
  /** `plain` 只有字，`box` 装在方框里。默认 `plain`。 */
  variant?: keyof typeof variants;
  /** 设为 `false` 时停在当前的词。默认 `true`。 */
  active?: boolean;
  /** 换到第几个词。 */
  onChange?: (event: { index: number }) => void;
}

/** 轮流换词：旧词翻上去，新词从下面翻上来，宽度跟着变。放在 `flex-row` 里，两边的字会平滑让开。 */
export function TextFlip(props: TextFlipProps) {
  let box: ViewRef | undefined;
  /** 换过几次。 */
  const turn = signal(0);
  const height = signal(24);
  const word = (at: number) => props.words[at % props.words.length] ?? "";
  effect(() => {
    if (props.active === false || props.words.length < 2) return;
    const timer = setInterval(() => {
      if (!untracked(reduceMotion)) box?.animateLayout({ type: "spring", springDamping: 0.85, duration: 450 });
      const next = untracked(turn) + 1;
      turn.set(next);
      props.onChange?.({ index: next % untracked(() => props.words.length) });
    }, props.interval ?? 2500);
    cleanup(() => clearInterval(timer));
  });
  return (
    <Sentence level={props.level} testID={props.testID} label={props.words.join("、")} class={props.class}>
      <View
        ref={box}
        accessibilityElementsHidden
        class={`self-start ${variants[props.variant ?? "plain"]}`}
        onLayout={({ bounds }) => height.set(bounds.size.height)}
      >
        <View class="relative">
          {/* 走了的词留到下一次才撤掉，好让它把动画放完。 */}
          <Each of={turn() ? [turn() - 1, turn()] : [0]} key={(at) => at}>
            {(at) => <Word text={word(at())} enter={at() > 0} leaving={at() < turn()} reach={height()} />}
          </Each>
        </View>
      </View>
    </Sentence>
  );
}

function Word(props: { text: string; enter: boolean; leaving: boolean; reach: number }) {
  const reach = props.reach * 0.7;
  const motion = createMotion(
    props.enter
      ? {
          enter: {
            keyframes: { opacity: [0, 1], translateY: [reach, 0], rotateX: [-70, 0] },
            duration: 450,
            easing: "easeOut",
          },
        }
      : undefined,
  );
  effect(() => {
    if (props.leaving) motion.play({ keyframes: { opacity: [1, 0], translateY: [0, -reach], rotateX: [0, 70] }, duration: 300, easing: "easeIn" });
  });
  return (
    <View
      class={props.leaving ? "absolute top-0 left-0" : ""}
      style={{ opacity: motion.opacity, transform: [{ perspective: 600 }, ...motion.transform] }}
    >
      <Text class="whitespace-nowrap">{props.text}</Text>
    </View>
  );
}
