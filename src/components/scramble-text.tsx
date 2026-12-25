import { cleanup, effect, reduceMotion, signal, Text, untracked } from "nsh";
import { letters, type MovingTextProps, Sentence } from "../lib/moving-text";

export interface ScrambleTextProps extends MovingTextProps {
  /** 最后要显示的文字。变化时重新来一遍。 */
  text: string;
  /** 解开一个字的毫秒数，默认 60。 */
  speed?: number;
  /** 乱码用的字。默认按原来的字挑：汉字换汉字、数字换数字，这样宽度不会乱跳。 */
  characters?: string;
  /** 乱码部分的 class，默认 `text-muted-foreground`。 */
  scrambleClass?: string;
  /** 设为 `false` 时一直是乱码，变成 `true` 再解开。默认 `true`。 */
  active?: boolean;
}

const pools: [RegExp, string][] = [
  [/[0-9]/, "0123456789"],
  [/[a-z]/, "abcdefghjkmnopqrsuvxyz"],
  [/[A-Z]/, "ABCDEFGHKLNOPQRSTUVXYZ"],
  [/[\u3400-\u9fff]/, "天地玄黄宇宙洪荒日月盈昃辰宿列张寒来暑往秋收冬藏云腾致雨露结为霜"],
];

/** 换一个样子差不多的字。空格和标点不变，句子的轮廓还在。 */
function scramble(letter: string, characters?: string) {
  const pool = pools.find(([kind]) => kind.test(letter))?.[1];
  if (!pool) return letter;
  const from = [...(characters || pool)];
  return from[Math.floor(Math.random() * from.length)];
}

/** 多久换一次乱码。 */
const tick = 45;

/** 乱码逐渐变成正文：从前往后，一个字一个字解开。 */
export function ScrambleText(props: ScrambleTextProps) {
  /** 已经解开几个字，和后面的乱码。 */
  const solved = signal(0);
  const noise = signal("");
  effect(() => {
    const all = letters(props.text);
    const still = reduceMotion();
    const active = props.active !== false;
    const mix = () => noise.set(all.slice(untracked(solved)).map((letter) => scramble(letter, untracked(() => props.characters))).join(""));
    solved.set(still ? all.length : 0);
    mix();
    if (still || !active) return;
    const began = Date.now();
    const timer = setInterval(() => {
      solved.set(Math.min(all.length, Math.floor((Date.now() - began) / untracked(() => props.speed ?? 60))));
      mix();
      if (untracked(solved) === all.length) clearInterval(timer);
    }, tick);
    cleanup(() => clearInterval(timer));
  });
  return (
    <Sentence level={props.level} class={props.class} testID={props.testID} label={props.text}>
      <Text accessibilityElementsHidden class="opacity-0 select-none">
        {props.text}
      </Text>
      <Text testID={props.testID && `${props.testID}-text`} accessibilityElementsHidden class="absolute inset-0">
        {letters(props.text).slice(0, solved()).join("")}
        <Text class={props.scrambleClass ?? "text-muted-foreground"}>{noise()}</Text>
      </Text>
    </Sentence>
  );
}
