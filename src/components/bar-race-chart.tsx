import { type AnimatedValue, Canvas, cleanup, createAnimatedValue, effect, fontScale, reduceMotion, signal, token, untracked, View } from "nsh";
import { type ChartConfig, type ChartProps, ink, named, numberAt, textAt, textWidth, write } from "../lib/chart";
import { fit, font } from "../lib/figure";

export interface BarRaceChartProps<T> extends ChartProps {
  /** 现在这一刻的数据，顺序随便。换成下一刻的数据，条形就自己变长、换位置。 */
  data: T[];
  nameKey: Extract<keyof T, string>;
  valueKey: Extract<keyof T, string>;
  /** 名字的显示写法和颜色。颜色跟着名字走，换了名次也不变；不写就按第一次出现的顺序取。 */
  config?: ChartConfig;
  /** 显示前几名，默认 8。高度由它决定。 */
  count?: number;
  /** 从一刻变到下一刻用多少毫秒，默认 800。和换数据的间隔一样长时，看起来是连续的。 */
  duration?: number;
  /** 右下角的大字，例如年份。 */
  caption?: string;
}

interface Runner {
  rank: AnimatedValue;
  share: AnimatedValue;
  /** 第几个出现的，用来取颜色。 */
  order: number;
  from: number;
  to: number;
}

/** 动态排序柱状图：数据一刻一刻地变，条形跟着变长、超车。什么时候换数据由你决定。 */
export function BarRaceChart<T>(props: BarRaceChartProps<T>) {
  const runners = new Map<string, Runner>();
  const count = () => props.count ?? 8;
  const duration = () => props.duration ?? 800;
  const row = () => 36 * fontScale();
  const sorted = () => [...props.data].sort((a, b) => numberAt(b, props.valueKey) - numberAt(a, props.valueKey));
  /** 数字从旧的变到新的，走到哪了，0 到 1。位置和长度由平台自己动，不靠它。 */
  const progress = signal(1);
  effect(() => {
    const list = sorted();
    const most = Math.max(1, ...list.map((one) => numberAt(one, props.valueKey)));
    const still = reduceMotion();
    const time = untracked(duration);
    const at = untracked(progress);
    list.forEach((one, i) => {
      const name = textAt(one, props.nameKey);
      const value = numberAt(one, props.valueKey);
      const old = runners.get(name);
      const runner = old ?? { rank: createAnimatedValue(i), share: createAnimatedValue(0), order: runners.size, from: value, to: value };
      runner.from = old ? old.from + (old.to - old.from) * at : value;
      runner.to = value;
      runners.set(name, runner);
      if (still) {
        runner.rank.set(i);
        runner.share.set(value / most);
      } else {
        runner.rank.timing(i, { duration: Math.min(time, 500), easing: "easeInOut" });
        runner.share.timing(value / most, { duration: time, easing: "linear" });
      }
    });
    if (still) {
      progress.set(1);
      return;
    }
    const start = Date.now();
    progress.set(0);
    const timer = setInterval(() => {
      const now = Math.min(1, (Date.now() - start) / time);
      progress.set(now);
      if (now === 1) clearInterval(timer);
    }, 50);
    cleanup(() => clearInterval(timer));
  });
  const item = (name: string) => named(props.config, name, runners.get(name)?.order ?? 0);
  return (
    <View
      testID={props.testID}
      accessible
      role="image"
      accessibilityLabel={props.accessibilityLabel}
      accessibilityValue={{
        text: [props.caption, ...sorted().slice(0, count()).map((one) => `${item(textAt(one, props.nameKey)).label} ${write(props, numberAt(one, props.valueKey))}`)]
          .filter(Boolean)
          .join("，"),
      }}
      class={`w-full ${props.class ?? ""}`}
    >
      <Canvas
        accessibilityElementsHidden
        class="w-full"
        style={{ height: row() * count() }}
        draw={(pen, { width, height }) => {
          const done = progress();
          const list = sorted();
          const names = list.map((one) => textAt(one, props.nameKey));
          const labels = names.map((name) => item(name).label);
          const left = Math.min(width * 0.35, Math.max(0, ...labels.map(textWidth)) + 14);
          const right = Math.max(0, ...list.map((one) => textWidth(write(props, numberAt(one, props.valueKey))))) + 12;
          const room = Math.max(10, width - left - right);
          pen.textBaseline = "middle";
          if (props.caption) {
            pen.font = font(700, Math.min(64, width / 9));
            pen.textAlign = "right";
            pen.fillStyle = token("muted-foreground");
            pen.globalAlpha = 0.25;
            pen.fillText(props.caption, width - 4, height - Math.min(64, width / 9) * 0.6);
            pen.globalAlpha = 1;
          }
          pen.save();
          pen.beginPath();
          pen.rect(0, 0, width, height);
          pen.clip();
          // 名次低的先画，超车时高的在上面。
          names.forEach((_, back) => {
            const i = names.length - 1 - back;
            const runner = runners.get(names[i]);
            if (!runner) return;
            pen.save();
            pen.translate(0, runner.rank.mul(row()));
            pen.fillStyle = ink(item(names[i]).color);
            pen.beginPath();
            pen.roundRect(left, row() * 0.12, runner.share.mul(room).add(2), row() * 0.76, [0, 4, 4, 0]);
            pen.fill();
            pen.font = font(500);
            pen.textAlign = "right";
            pen.fillStyle = token("foreground");
            pen.fillText(fit(pen, labels[i], left - 12), left - 10, row() / 2);
            pen.font = font(500);
            pen.textAlign = "left";
            const value = runner.from + (runner.to - runner.from) * done;
            pen.fillText(write(props, Number.isInteger(runner.to) ? Math.round(value) : Number(value.toFixed(1))), runner.share.mul(room).add(left + 10), row() / 2);
            pen.restore();
          });
          pen.restore();
        }}
      />
    </View>
  );
}
