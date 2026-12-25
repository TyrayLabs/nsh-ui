import type { TextLayoutLine } from "nsh";
import { Canvas, computed, createAnimatedValue, effect, reduceMotion, signal, Text, token, View } from "nsh";
import { closing, type MovingTextProps, opening, Sentence } from "../lib/moving-text";

export type TextHighlightVariant = "marker" | "half" | "underline";

export interface TextHighlightProps extends MovingTextProps {
  /** 整段文字。 */
  text: string;
  /** 要划出来的词，在 `text` 里出现几次就划几次。 */
  marks: string | string[];
  /** `marker` 盖住整个字，`half` 只划下半截，`underline` 是一条线。默认 `marker`。 */
  variant?: TextHighlightVariant;
  /** 笔的颜色，任意 CSS 颜色，会画成半透明。默认是主题的 `chart-4`。 */
  color?: string;
  /** 划出来的字追加的 class，例如 `font-semibold`。 */
  markClass?: string;
  /** 全部划完的毫秒数，默认 900。 */
  duration?: number;
  /** 等多少毫秒再开始，默认 200。 */
  delay?: number;
  /** 设为 `false` 时先不划，变成 `true` 再划。默认 `true`。 */
  active?: boolean;
}

interface Point {
  x: number;
  y: number;
}

/** 笔的上边和下边离基线多远，是大写字母高度的几倍。 */
const strokes: Record<TextHighlightVariant, [top: number, bottom: number]> = {
  marker: [-1.35, 0.35],
  half: [-0.45, 0.3],
  underline: [0.2, 0.36],
};

const before = new RegExp(`[${opening}(\\["']+$`);
const after = new RegExp(`^[${closing},.!?;:)\\]"']+`);

/** 荧光笔：从左到右划过句子里的重点，换行时接着划下一行。 */
export function TextHighlight(props: TextHighlightProps) {
  const progress = createAnimatedValue(0);
  const lines = signal<TextLayoutLine[]>([]);
  /**
   * 每处重点的开头和结尾在哪里，由夹在字里的两个零宽视图告诉我们。
   * 视图旁边可以换行，所以把贴着重点的标点也包在里面，否则逗号会跑到行首；标点的宽另外量，画的时候减掉。
   */
  const ends = signal<Record<string, Point>>({});
  const widths = signal<Record<string, number>>({});
  /** 按重点拆开，单数位置是重点。 */
  const split = computed(() => {
    const marks = [props.marks].flat().filter(Boolean).sort((a, b) => b.length - a.length);
    if (!marks.length) return [props.text];
    return props.text.split(new RegExp(`(${marks.map((mark) => mark.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`));
  });
  /** 重点带着贴在两边的标点，其余的是普通文字。 */
  const parts = computed(() => {
    const all = split();
    return all.map((text, i) => {
      if (i % 2) return { mark: true, text, open: all[i - 1].replace(after, "").match(before)?.[0] ?? "", close: all[i + 1].match(after)?.[0] ?? "" };
      const rest = i > 0 ? text.replace(after, "") : text;
      return { mark: false, text: i < all.length - 1 ? rest.replace(before, "") : rest, open: "", close: "" };
    });
  });
  effect(() => {
    if (props.active === false) progress.set(0);
    else if (reduceMotion()) progress.set(1);
    else {
      progress.set(0);
      progress.timing(1, { duration: props.duration ?? 900, delay: props.delay ?? 200, easing: "easeInOut" });
    }
  });

  /** 一处重点可能跨几行，每行一段。 */
  const segments = () => {
    const rows = lines();
    const at = ends();
    const wide = widths();
    const row = (point: Point) => rows.findIndex(({ bounds }) => point.y >= bounds.origin.y && point.y <= bounds.origin.y + bounds.size.height);
    return parts().flatMap(({ mark, open, close }, i) => {
      const [from, to] = [at[`${i}-start`], at[`${i}-end`]];
      if (!mark || !from || !to) return [];
      const [first, last] = [row(from), row(to)];
      if (first < 0 || last < first) return [];
      return rows.slice(first, last + 1).map((line, n) => {
        const { origin, size } = line.bounds;
        const x = n === 0 ? from.x + (wide[open] ?? 0) : origin.x;
        const end = first + n === last ? to.x - (wide[close] ?? 0) : origin.x + size.width;
        return { x, width: Math.max(0, end - x), base: origin.y + (from.y - rows[first].bounds.origin.y), cap: line.capHeight || line.ascender * 0.7 };
      });
    });
  };
  const edge = (name: string) => (
    <View class="w-0" onLayout={({ bounds }) => ends.update((all) => ({ ...all, [name]: bounds.origin }))} />
  );
  return (
    <Sentence level={props.level} class={props.class} testID={props.testID} label={props.text}>
      <Canvas
        class="pointer-events-none absolute -inset-1"
        draw={(cx) => {
          const all = segments();
          const total = all.reduce((sum, { width }) => sum + width, 0);
          if (!total) return;
          const variant = props.variant ?? "marker";
          const [top, bottom] = strokes[variant];
          cx.translate(4, 4);
          cx.fillStyle = props.color ?? token("chart-4");
          cx.globalAlpha = variant === "underline" ? 0.9 : 0.4;
          let done = 0;
          for (const { x, width, base, cap } of all) {
            if (!width) continue;
            const height = (bottom - top) * cap;
            const shown = progress.interpolate({ inputRange: [done / total, (done + width) / total], outputRange: [0, width + 4] });
            cx.beginPath();
            cx.roundRect(x - 2, base + top * cap, shown, height, Math.min(3, height / 2));
            cx.fill();
            done += width;
          }
        }}
      />
      <Text accessibilityElementsHidden onTextLayout={(event) => lines.set(event.lines)}>
        <Each of={parts()}>
          {(part, i) =>
            part().mark ? (
              <>
                {edge(`${i()}-start`)}
                {part().open}
                <Text class={props.markClass}>{part().text}</Text>
                {part().close}
                {edge(`${i()}-end`)}
              </>
            ) : (
              part().text
            )
          }
        </Each>
      </Text>
      <Each of={[...new Set(parts().flatMap(({ open, close }) => [open, close]))].filter(Boolean)} key={(sign) => sign}>
        {(sign) => (
          <Text
            accessibilityElementsHidden
            class="pointer-events-none absolute top-0 left-0 opacity-0 select-none"
            onLayout={({ bounds }) => widths.update((all) => ({ ...all, [sign()]: bounds.size.width }))}
          >
            {sign()}
          </Text>
        )}
      </Each>
    </Sentence>
  );
}
