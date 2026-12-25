import { computed, createMotion, effect, Text, View } from "nsh";
import { type MovingTextProps, pieces, Sentence } from "../lib/moving-text";

export interface TextRevealProps extends MovingTextProps {
  /** 要显示的文字。在后面接着加字（例如 AI 正在回答）时，只有新加的会淡入。 */
  text: string;
  /** 前后两个词差多少毫秒，默认 50。 */
  stagger?: number;
  /** 一个词淡入要多少毫秒，默认 450。 */
  duration?: number;
  /** 设为 `false` 时先藏着，变成 `true` 再开始。默认 `true`。 */
  active?: boolean;
}

/** 逐词淡入：英文按词，中文按字，一个接一个浮上来。 */
export function TextReveal(props: TextRevealProps) {
  const active = () => props.active !== false;
  let before = "";
  let round = 0;
  /** 下一个词最早什么时候出来，后来的排在后面。 */
  let free = 0;
  const words = computed(() => {
    // 换成另一段话时全部重来，只是变长时接着往下。
    if (!props.text.startsWith(before)) {
      round++;
      free = 0;
    }
    before = props.text;
    return pieces(props.text).map((text, i) => ({ text, key: `${round}-${i}` }));
  });
  effect(() => {
    if (!active()) free = 0;
  });
  const delay = () => {
    const now = Date.now();
    const start = Math.max(now, free);
    free = start + (props.stagger ?? 50);
    return start - now;
  };
  return (
    <Sentence level={props.level} class={props.class} testID={props.testID} label={props.text}>
      <Text accessibilityElementsHidden>
        <Each of={words()} key={(word) => word.key}>
          {(word) =>
            // 空白和换行直接写在段落里，换行才和平常一样。
            word().text.trim() ? <Piece text={word().text} active={active()} delay={delay} duration={props.duration ?? 450} /> : word().text
          }
        </Each>
      </Text>
    </Sentence>
  );
}

function Piece(props: { text: string; active: boolean; delay: () => number; duration: number }) {
  const motion = createMotion({ initial: { opacity: 0 } });
  effect(() => {
    if (props.active)
      motion.play({
        keyframes: { opacity: [0, 1], translateY: [8, 0] },
        duration: props.duration,
        delay: props.delay(),
        easing: "easeOut",
      });
    else {
      motion.stop();
      motion.opacity.set(0);
    }
  });
  return (
    <View copyText={props.text} style={motion.style}>
      <Text>{props.text}</Text>
    </View>
  );
}
