import type { CanvasRenderingContext2D } from "nsh";
import { Canvas, cleanup, createAnimatedValue, effect, reduceMotion, signal, token, untracked, View } from "nsh";
import { layoutBoard } from "../lib/board";

export interface FlipBoardProps {
  /** 要显示的文字，`\n` 换行。变化时逐格翻过去。英文显示成大写。 */
  text: string;
  /** 一行几格，默认 16。 */
  columns?: number;
  /** 几行，默认 3。 */
  rows?: number;
  /** 文字放在中间还是左上角，默认 `center`。 */
  align?: "start" | "center";
  /** `default` 是主题的卡片色，`inverse` 和主题相反：浅色主题里是一块黑板。默认 `default`。 */
  variant?: "default" | "inverse";
  /** 翻的时候偶尔闪过的色块，任意 CSS 颜色。默认没有。 */
  colors?: string[];
  /** 翻一页的毫秒数，默认 80。 */
  speed?: number;
  /** 追加的 class。高度按格子数自动算，用宽度控制大小。 */
  class?: string;
  testID?: string;
}

/** 一格里的一面：一个字，或者一块颜色。 */
interface Face {
  letter: string;
  color?: string;
}
interface Cell {
  from: Face;
  to: Face;
}

/** 格子的高、间距，都是格子宽的几倍。 */
const tall = 1.4;
const gap = 0.12;
const alphabet = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"];
const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];

/** 机场那种翻页板：每一格翻过几个字，停在要显示的字上。从左上角开始，像波浪一样传过去。 */
export function FlipBoard(props: FlipBoardProps) {
  const columns = () => Math.max(1, Math.round(props.columns ?? 16));
  const rows = () => Math.max(1, Math.round(props.rows ?? 3));
  /** 现在的格子，和翻到第几页。 */
  const board = signal<{ page: number; cells: Cell[] }>({ page: 0, cells: [] });
  /** 每翻一页加一，画的时候减去页数，换页时不会闪。 */
  const turned = createAnimatedValue(0);

  effect(() => {
    const target = layoutBoard(props.text, columns(), rows(), props.align ?? "center");
    const before = untracked(board).cells;
    const resized = before.length !== target.length;
    const now: Face[] = target.map((_, i) => (resized ? { letter: " " } : before[i].to));
    if (reduceMotion()) {
      const still = target.map((letter) => ({ letter }));
      board.set({ page: untracked(board).page, cells: still.map((face) => ({ from: face, to: face })) });
      return;
    }
    const letters = [...new Set([...target.filter((letter) => letter !== " "), ...alphabet])];
    // 每一格先等几下，再翻几页。
    const plan = target.map((letter, i) => {
      const same = now[i].letter === letter && !now[i].color;
      const wait = Math.floor((i % columns()) / 2) + Math.floor(i / columns()) * 2;
      return { wait: same ? 0 : wait, left: same ? 0 : 3 + Math.floor(Math.random() * 5) };
    });
    let timer: ReturnType<typeof setTimeout> | undefined;
    cleanup(() => clearTimeout(timer));
    const turn = () => {
      let moving = false;
      const next = target.map((letter, i): Cell => {
        const from = now[i];
        const its = plan[i];
        if (its.wait > 0) its.wait--;
        else if (its.left > 0) {
          its.left--;
          const colors = untracked(() => props.colors ?? []);
          if (its.left === 0) now[i] = { letter };
          else now[i] = colors.length && Math.random() < 0.18 ? { letter: " ", color: pick(colors) } : { letter: pick(letters) };
        }
        if (its.left > 0 || now[i] !== from) moving = true;
        return { from, to: now[i] };
      });
      const page = untracked(board).page + 1;
      board.set({ page, cells: next });
      turned.set(page);
      if (!moving) return;
      const speed = untracked(() => props.speed ?? 80);
      turned.timing(page + 1, { duration: speed, easing: "linear" });
      timer = setTimeout(turn, speed);
    };
    turn();
  });

  const draw = (cx: CanvasRenderingContext2D, { width }: { width: number }) => {
    const wide = width / (columns() + gap * (columns() - 1));
    const high = wide * tall;
    const radius = wide * 0.12;
    const seam = Math.max(1, wide * 0.03);
    const inverse = props.variant === "inverse";
    const [ink, back] = inverse ? [token("background"), token("foreground")] : [token("foreground"), token("muted")];
    const { page, cells } = board();
    const fold = turned.sub(page);
    cx.font = `600 ${wide * 0.78}px sans-serif`;
    cx.textAlign = "center";
    cx.textBaseline = "middle";
    /** 画一整面，原点在格子左边的转轴上。 */
    const face = ({ letter, color }: Face) => {
      cx.beginPath();
      cx.roundRect(0, -high / 2, wide, high, radius);
      cx.fillStyle = color ?? (inverse ? back : token("card"));
      cx.fill();
      if (inverse && !color) {
        // 比底板亮一点，格子才看得出来。
        cx.fillStyle = ink;
        cx.globalAlpha = 0.13;
        cx.fill();
        cx.globalAlpha = 1;
      }
      if (letter === " ") return;
      cx.fillStyle = ink;
      cx.fillText(letter, wide / 2, wide * 0.03);
    };
    const half = (side: "top" | "bottom", content: Face) => {
      cx.save();
      cx.beginPath();
      cx.rect(0, side === "top" ? -high / 2 : 0, wide, high / 2);
      cx.clip();
      face(content);
      cx.restore();
    };
    cells.forEach(({ from, to }, i) => {
      cx.save();
      cx.translate((i % columns()) * wide * (1 + gap), Math.floor(i / columns()) * (high + wide * gap) + high / 2);
      if (from === to) face(to);
      else {
        // 后面：上半是新字，下半是旧字；翻的那一页先是旧字的上半，过了转轴是新字的下半。
        half("top", to);
        half("bottom", from);
        cx.save();
        cx.scale(1, fold.interpolate({ inputRange: [0, 0.5], outputRange: [1, 0] }));
        half("top", from);
        cx.restore();
        cx.save();
        cx.scale(1, fold.interpolate({ inputRange: [0.5, 1], outputRange: [0, 1] }));
        half("bottom", to);
        cx.restore();
      }
      cx.fillStyle = back;
      cx.fillRect(0, -seam / 2, wide, seam);
      cx.restore();
    });
  };

  return (
    <View
      testID={props.testID}
      role="text"
      accessibilityLabel={props.text.replace(/\s+/g, " ")}
      class={`rounded-xl p-2 sm:p-3 ${props.variant === "inverse" ? "bg-foreground" : "bg-muted"} ${props.class ?? ""}`}
    >
      <Canvas
        accessibilityElementsHidden
        class="w-full"
        style={{ aspectRatio: (columns() + gap * (columns() - 1)) / (rows() * tall + gap * (rows() - 1)) }}
        draw={draw}
      />
    </View>
  );
}
