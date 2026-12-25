import { computed, token } from "nsh";
import { type ChartProps, colorAt, ink, sum, textWidth, write } from "../lib/chart";
import { around, Figure, font, inside, type Point, polar, sector, type Size, trace } from "../lib/figure";
import { type ChartLink, type ChartNode, labelOf, resolve } from "../lib/network";

export interface ChordChartProps extends ChartProps {
  nodes: ChartNode[];
  /** 谁到谁、多少。两个方向可以各写一条，也可以自己到自己。 */
  links: ChartLink[];
}

interface Ribbon {
  a: number;
  b: number;
  /** 两个方向各多少。 */
  out: number;
  back: number;
  from: [number, number];
  to: [number, number];
}

const gap = 0.04;

/** 和弦图：几方之间互相来往有多少。圆弧是每一方的总数，带子两头的宽度是两个方向的量。 */
export function ChordChart(props: ChordChartProps) {
  /** 每一方占的角度，和每条带子两头的角度。 */
  const layout = computed(() => {
    const links = resolve(props.nodes, props.links);
    const count = props.nodes.length;
    const amount = (from: number, to: number) => sum(links.filter((link) => link.source === from && link.target === to).map((link) => link.value));
    const totals = props.nodes.map((_, i) => sum(links.filter((link) => link.source === i).map((link) => link.value)));
    const unit = (Math.PI * 2 - gap * count) / (sum(totals) || 1);
    let at = 0;
    const arcs = totals.map((value): [number, number] => {
      const start = at;
      at += value * unit + gap;
      return [start, start + value * unit];
    });
    const next = arcs.map(([start]) => start);
    const parts = props.nodes.map((_, i) => {
      const list: [number, number][] = [];
      // 从旁边那一方开始倒着排，带子之间才不会打结。
      for (let step = 1; step <= count; step++) {
        const j = (i - step + count) % count;
        const start = next[i];
        next[i] += amount(i, j) * unit;
        list[j] = [start, next[i]];
      }
      return list;
    });
    const ribbons: Ribbon[] = [];
    for (let a = 0; a < count; a++)
      for (let b = a; b < count; b++) {
        const [out, back] = [amount(a, b), amount(b, a)];
        if (out || back) ribbons.push({ a, b, out, back, from: parts[a][b], to: parts[b][a] });
      }
    return { arcs, totals, ribbons };
  });
  const color = (index: number) => ink(props.nodes[index].color ?? colorAt(index));
  const circle = ({ width, height }: Size) => {
    const half = Math.min(width, height) / 2;
    // 名字写在圈外，按最长的留地方，最多留一半。
    const outer = Math.max(half / 2, half - 16 - Math.max(0, ...props.nodes.map((node) => textWidth(labelOf(node)))));
    return { center: [width / 2, height / 2] as Point, outer, inner: outer * 0.93 };
  };
  /** 带子的轮廓：两段圆弧，中间用经过圆心的曲线连起来。 */
  const outline = (ribbon: Ribbon, size: Size) => {
    const { center, inner } = circle(size);
    const radius = inner - 3;
    const arc = ([start, end]: [number, number]) => Array.from({ length: 9 }, (_, i) => polar(center, radius, start + ((end - start) * i) / 8));
    const bend = (from: Point, to: Point) =>
      Array.from({ length: 13 }, (_, i): Point => {
        const t = (i + 1) / 14;
        const [p, q, r] = [(1 - t) ** 2, 2 * t * (1 - t), t ** 2];
        return [p * from[0] + q * center[0] + r * to[0], p * from[1] + q * center[1] + r * to[1]];
      });
    const [one, two] = [arc(ribbon.from), arc(ribbon.to)];
    return [...one, ...bend(one[8], two[0]), ...two, ...bend(two[8], one[0])];
  };
  // 前面是每一方，后面是每条带子。
  const things = computed(() => {
    const { arcs, totals, ribbons } = layout();
    return [...arcs.map((_, node) => ({ node, total: totals[node], ribbon: undefined })), ...ribbons.map((ribbon) => ({ node: -1, total: 0, ribbon }))];
  });
  const name = (index: number) => labelOf(props.nodes[index]);
  return (
    <Figure
      chart={props}
      shape="aspect-square"
      enter="grow"
      data={things()}
      tip={({ node, total, ribbon }) =>
        ribbon
          ? {
              items: [
                { label: `${name(ribbon.a)} → ${name(ribbon.b)}`, value: write(props, ribbon.out) },
                ...(ribbon.a === ribbon.b ? [] : [{ label: `${name(ribbon.b)} → ${name(ribbon.a)}`, value: write(props, ribbon.back) }]),
              ],
            }
          : { items: [{ label: name(node), color: props.nodes[node].color ?? colorAt(node), value: write(props, total) }] }
      }
      at={(index, size) => {
        const { arcs, ribbons } = layout();
        const { center, inner } = circle(size);
        const [start, end] = arcs[index] ?? ribbons[index - arcs.length].from;
        return polar(center, index < arcs.length ? inner : inner * 0.75, (start + end) / 2);
      }}
      hit={(point, size) => {
        const { arcs, ribbons } = layout();
        const { center, outer, inner } = circle(size);
        const { radius, angle } = around(center, point);
        if (radius > outer + 4) return null;
        if (radius >= inner - 2) {
          const index = arcs.findIndex(([start, end]) => angle >= start && angle <= end);
          return index < 0 ? null : index;
        }
        // 后画的在上面，先找它。
        for (let i = ribbons.length - 1; i >= 0; i--) if (inside(outline(ribbons[i], size), point)) return arcs.length + i;
        return null;
      }}
      draw={(pen, size, hovered) => {
        const { arcs, ribbons } = layout();
        const { center, outer, inner } = circle(size);
        const node = hovered !== null && hovered < arcs.length ? hovered : null;
        const one = hovered !== null && hovered >= arcs.length ? hovered - arcs.length : null;
        ribbons.forEach((ribbon, i) => {
          const lit = hovered === null || i === one || ribbon.a === node || ribbon.b === node;
          // 跟着流出多的那一方的颜色。
          pen.fillStyle = color(ribbon.out >= ribbon.back ? ribbon.a : ribbon.b);
          pen.globalAlpha = hovered === null ? 0.55 : lit ? 0.8 : 0.08;
          trace(pen, outline(ribbon, size), true);
          pen.fill();
        });
        pen.font = font();
        pen.textBaseline = "middle";
        arcs.forEach(([start, end], i) => {
          pen.globalAlpha = 1;
          pen.fillStyle = color(i);
          sector(pen, center, inner, outer, start, end);
          pen.fill();
          const angle = (start + end) / 2;
          const side = Math.sin(angle);
          pen.fillStyle = token("foreground");
          pen.textAlign = side > 0.2 ? "left" : side < -0.2 ? "right" : "center";
          pen.fillText(name(i), ...polar(center, outer + 12, angle));
        });
      }}
    />
  );
}
