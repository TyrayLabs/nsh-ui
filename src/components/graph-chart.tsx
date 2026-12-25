import { computed, token } from "nsh";
import { type ChartConfig, type ChartProps, colorAt, ink, seriesOf, textWidth, write } from "../lib/chart";
import { Figure, font, type Point, type Size } from "../lib/figure";
import { type ChartNode, labelOf, resolve } from "../lib/network";

/** 关系图的一个节点。 */
export interface GraphNode extends ChartNode {
  /** 有多重要，决定圆的大小。默认一样大。 */
  value?: number;
  /** 属于哪一组，对应 `config` 的键，一组一种颜色。 */
  group?: string;
}

export interface GraphChartProps extends ChartProps {
  /** 节点，100 个以内比较合适。 */
  nodes: GraphNode[];
  /** 节点的 `value` 代表什么，写在提示里，默认“大小”。 */
  valueLabel?: string;
  /** 谁和谁有关系；`value` 决定线的粗细，默认 1。 */
  links: { source: string; target: string; value?: number }[];
  /** `force` 让有关系的靠近，`circle` 排成一圈。默认 `force`。 */
  layout?: "force" | "circle";
  /** 分组的名字和颜色。 */
  config?: ChartConfig;
  /** 圆最小和最大的半径，默认 `[5, 18]`。 */
  sizes?: [min: number, max: number];
  /** 写出每个节点的名字，默认写。节点多时关掉，指着才看得到。 */
  labels?: boolean;
  legend?: boolean;
}

/**
 * 互相推开、有关系的拉近，跑一定次数后停下。结果和起点都是固定的，同样的数据每次画出来都一样。
 * 返回 0 到 1 之间的位置。这里算得很多，所以用平铺的数组；节点越多轮数越少，时间差不多。
 */
function force(count: number, links: { source: number; target: number }[]): Point[] {
  const x = new Float64Array(count);
  const y = new Float64Array(count);
  const mx = new Float64Array(count);
  const my = new Float64Array(count);
  for (let i = 0; i < count; i++) {
    // 向日葵的排法：先均匀铺开，不会重叠。
    const radius = Math.sqrt((i + 0.5) / count) * 0.5;
    x[i] = radius * Math.cos(i * 2.399963);
    y[i] = radius * Math.sin(i * 2.399963);
  }
  const ideal = 0.9 / Math.sqrt(count);
  const square = ideal * ideal;
  const rounds = Math.round(Math.min(160, Math.max(24, 80000 / (count * count))));
  for (let round = 0; round < rounds; round++) {
    mx.fill(0);
    my.fill(0);
    for (let i = 0; i < count; i++) {
      const xi = x[i];
      const yi = y[i];
      let sx = 0;
      let sy = 0;
      for (let j = i + 1; j < count; j++) {
        const dx = xi - x[j];
        const dy = yi - y[j];
        const push = square / (dx * dx + dy * dy + 1e-5);
        sx += dx * push;
        sy += dy * push;
        mx[j] -= dx * push;
        my[j] -= dy * push;
      }
      mx[i] += sx;
      my[i] += sy;
    }
    for (const link of links) {
      const dx = x[link.source] - x[link.target];
      const dy = y[link.source] - y[link.target];
      const pull = Math.sqrt(dx * dx + dy * dy) / ideal;
      mx[link.source] -= dx * pull;
      my[link.source] -= dy * pull;
      mx[link.target] += dx * pull;
      my[link.target] += dy * pull;
    }
    // 每次能走多远，越来越小。
    const heat = 0.09 * (1 - round / rounds) + 0.002;
    for (let i = 0; i < count; i++) {
      const dx = mx[i] - x[i] * 0.6;
      const dy = my[i] - y[i] * 0.6;
      const far = Math.sqrt(dx * dx + dy * dy) || 1;
      const step = Math.min(far, heat) / far;
      x[i] += dx * step;
      y[i] += dy * step;
    }
  }
  const spread = (values: Float64Array) => {
    let low = Infinity;
    let high = -Infinity;
    for (const value of values) {
      low = Math.min(low, value);
      high = Math.max(high, value);
    }
    for (let i = 0; i < count; i++) values[i] = high > low ? (values[i] - low) / (high - low) : 0.5;
  };
  spread(x);
  spread(y);
  // 还挤在一起的再推开一点。图一般宽比高大，上下要隔得更远。
  const apart = Math.min(0.13, 0.62 / Math.sqrt(count));
  const inside = (value: number) => Math.min(1, Math.max(0, value));
  for (let round = 0, moved = true; moved && round < Math.min(40, rounds); round++) {
    moved = false;
    for (let i = 0; i < count; i++)
      for (let j = i + 1; j < count; j++) {
        const dx = x[i] - x[j] || 0.001;
        if (dx > apart || dx < -apart) continue;
        const dy = (y[i] - y[j]) * 0.6;
        const far = Math.sqrt(dx * dx + dy * dy);
        if (far >= apart) continue;
        moved = true;
        const push = (apart - far) / far / 2;
        x[i] = inside(x[i] + dx * push);
        x[j] = inside(x[j] - dx * push);
        y[i] = inside(y[i] + (dy / 0.6) * push);
        y[j] = inside(y[j] - (dy / 0.6) * push);
      }
  }
  return Array.from(x, (value, i): Point => [value, y[i]]);
}

/** 关系图：谁和谁有联系，谁是中心。指着一个，和它有关的都亮起来。 */
export function GraphChart(props: GraphChartProps) {
  const links = computed(() => resolve(props.nodes, props.links));
  const spots = computed(() => {
    const count = props.nodes.length;
    if (props.layout !== "circle") return force(count, links());
    return Array.from({ length: count }, (_, i): Point => {
      const angle = (Math.PI * 2 * i) / count;
      return [0.5 + Math.sin(angle) / 2, 0.5 - Math.cos(angle) / 2];
    });
  });
  const groups = () => (props.config ? seriesOf(props.config) : []);
  const color = (node: GraphNode) => node.color ?? groups().find((group) => group.key === node.group)?.color ?? (props.config ? "muted" : colorAt(0));
  const most = computed(() => Math.max(0, ...props.nodes.map((node) => node.value ?? 0)));
  const radius = (node: GraphNode) => {
    const [low, high] = props.sizes ?? [5, 18];
    // 面积和数值成正比。
    return most() ? Math.max(low, high * Math.sqrt((node.value ?? 0) / most())) : 8;
  };
  const place = (index: number, { width, height }: Size): Point => {
    const room = (props.sizes?.[1] ?? 18) + (props.layout === "circle" ? 8 + Math.max(0, ...props.nodes.map((node) => textWidth(labelOf(node)))) : 18);
    const [w, h] = props.layout === "circle" ? [Math.min(width, height), Math.min(width, height)] : [width, height];
    const [x, y] = spots()[index];
    return [(width - w) / 2 + room + x * (w - room * 2), (height - h) / 2 + room + y * (h - room * 2)];
  };
  const neighbours = (index: number) => new Set(links().flatMap((link) => (link.source === index ? [link.target] : link.target === index ? [link.source] : [])));
  return (
    <Figure
      chart={props}
      enter="grow"
      data={props.nodes}
      tip={(node, index) => ({
        label: labelOf(node),
        items: [
          ...(node.value === undefined ? [] : [{ label: props.valueLabel ?? "大小", value: write(props, node.value) }]),
          { label: "有关系的", value: `${neighbours(index).size} 个` },
        ],
      })}
      legend={(props.legend ?? true) ? groups() : undefined}
      at={place}
      hit={([x, y], size) => {
        let best: number | null = null;
        let near = Infinity;
        props.nodes.forEach((node, i) => {
          const [cx, cy] = place(i, size);
          const far = Math.hypot(cx - x, cy - y);
          if (far <= radius(node) + 6 && far < near) [best, near] = [i, far];
        });
        return best;
      }}
      draw={(pen, size, hovered) => {
        const around = hovered === null ? null : neighbours(hovered);
        const lit = (index: number) => !around || index === hovered || around.has(index);
        for (const link of links()) {
          const on = hovered !== null && (link.source === hovered || link.target === hovered);
          pen.globalAlpha = around ? (on ? 0.9 : 0.12) : 0.4;
          pen.strokeStyle = on ? token("foreground") : token("muted-foreground");
          pen.lineWidth = Math.min(6, 0.8 + Math.sqrt(link.value) * 0.5);
          const [from, to] = [place(link.source, size), place(link.target, size)];
          pen.beginPath();
          pen.moveTo(...from);
          if (props.layout === "circle") pen.quadraticCurveTo(size.width / 2, size.height / 2, ...to);
          else pen.lineTo(...to);
          pen.stroke();
        }
        pen.font = font();
        props.nodes.forEach((node, i) => {
          const [x, y] = place(i, size);
          pen.globalAlpha = lit(i) ? 1 : 0.2;
          pen.beginPath();
          pen.arc(x, y, radius(node), 0, Math.PI * 2);
          pen.fillStyle = ink(color(node));
          pen.fill();
          pen.lineWidth = 2;
          pen.strokeStyle = token("background");
          pen.stroke();
          if (props.labels === false && !(around && lit(i))) return;
          pen.fillStyle = token("foreground");
          if (props.layout !== "circle") {
            pen.textAlign = "center";
            pen.textBaseline = "top";
            pen.fillText(labelOf(node), x, y + radius(node) + 4);
            return;
          }
          // 排成一圈时名字写在圈外，不压着里面的线。
          const [across, down] = [spots()[i][0] * 2 - 1, spots()[i][1] * 2 - 1];
          const away = radius(node) + 6;
          pen.textAlign = across > 0.1 ? "left" : across < -0.1 ? "right" : "center";
          pen.textBaseline = down > 0.9 ? "top" : down < -0.9 ? "bottom" : "middle";
          pen.fillText(labelOf(node), x + across * away, y + down * away);
        });
        pen.globalAlpha = 1;
      }}
    />
  );
}
