import { cleanup, createAnimatedValue, effect, reduceMotion, signal, Text, untracked, View } from "nsh";
import { letters, type MovingTextProps, Sentence } from "../lib/moving-text";

export interface TypewriterProps extends MovingTextProps {
  /** 要打的字。给几句就一句一句换：打完停一会儿，删掉，再打下一句。 */
  text: string | string[];
  /** 打一个字的毫秒数，默认 80。每个字会略快略慢，像真的在打。 */
  speed?: number;
  /** 删一个字的毫秒数，默认 35。 */
  eraseSpeed?: number;
  /** 打完一句停多久，默认 1800 毫秒。 */
  hold?: number;
  /** 是否一直循环。默认：有几句就循环，只有一句就停在最后。 */
  loop?: boolean;
  /** 是否显示光标，默认 `true`。 */
  cursor?: boolean;
  /** 光标的 class，默认 `bg-primary`。 */
  cursorClass?: string;
  /** 设为 `false` 时先空着，变成 `true` 再开始打。默认 `true`。 */
  active?: boolean;
}

/** 打字机：一个字一个字打出来，后面跟着光标。位置一开始就留好，旁边的内容不会被推着走。 */
export function Typewriter(props: TypewriterProps) {
  const lines = () => [props.text].flat();
  /** 第几句，和已经打出几个字。 */
  const line = signal(0);
  const typed = signal(0);
  const height = signal(0);
  const blink = createAnimatedValue(1);

  effect(() => {
    const all = lines();
    const still = reduceMotion();
    const active = props.active !== false;
    const loop = props.loop ?? all.length > 1;
    let timer: ReturnType<typeof setTimeout> | undefined;
    cleanup(() => clearTimeout(timer));
    line.set(0);
    typed.set(0);
    blink.set(1);
    if (!active) return;

    const length = () => letters(all[untracked(line)] ?? "").length;
    const next = () => {
      line.set((untracked(line) + 1) % all.length);
      typed.set(0);
      type();
    };
    const rest = () => {
      if (!still) blink.keyframes([1, 1, 0, 0], { duration: 1100, iterations: "infinite", easing: "easeInOut" });
      if (!loop && untracked(line) === all.length - 1) return;
      timer = setTimeout(still ? next : erase, untracked(() => props.hold ?? 1800));
    };
    const erase = () => {
      blink.set(1);
      if (untracked(typed) === 0) return next();
      typed.set(untracked(typed) - 1);
      timer = setTimeout(erase, untracked(() => props.eraseSpeed ?? 35));
    };
    const type = () => {
      if (still) typed.set(length());
      if (untracked(typed) >= length()) return rest();
      typed.set(untracked(typed) + 1);
      timer = setTimeout(type, untracked(() => props.speed ?? 80) * (0.6 + Math.random() * 0.8));
    };
    type();
  });

  const now = () => letters(lines()[line()] ?? "");
  /** 最长的一句，用它占住位置。中文字比英文宽一倍。 */
  const longest = () => {
    const wide = (text: string) => letters(text).reduce((sum, letter) => sum + (letter > "\u2e80" ? 2 : 1), 0);
    return lines().reduce((a, b) => (wide(b) > wide(a) ? b : a), "");
  };
  return (
    <Sentence level={props.level} class={props.class} testID={props.testID} label={lines().join("、")}>
      <Text
        accessibilityElementsHidden
        class="opacity-0 select-none"
        onTextLayout={({ lines: [first] }) => first && height.set((first.ascender + first.descender) * 0.8)}
      >
        {longest() || " "}
      </Text>
      <Text testID={props.testID && `${props.testID}-text`} accessibilityElementsHidden class="absolute inset-0">
        {now().slice(0, typed()).join("")}
        <If when={props.cursor !== false && !reduceMotion()}>
          <View class="w-0 align-middle" style={{ height: height() }}>
            <View class={`absolute inset-y-0 left-0.5 w-0.5 rounded-full ${props.cursorClass ?? "bg-primary"}`} style={{ opacity: blink }} />
          </View>
        </If>
        <Text class="invisible">{now().slice(typed()).join("")}</Text>
      </Text>
    </Sentence>
  );
}
