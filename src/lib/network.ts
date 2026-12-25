// 节点和连线：桑基图、和弦图、关系图共用。
import { type ChartColor, colorAt } from "./chart";

/** 一个节点。 */
export interface ChartNode {
  /** 名字，`links` 里用它来指。 */
  name: string;
  /** 显示的名字，不写就用 `name`。 */
  label?: string;
  color?: ChartColor;
}

/** 一条连线。 */
export interface ChartLink {
  source: string;
  target: string;
  /** 有多粗。 */
  value: number;
}

export const labelOf = (node: ChartNode) => node.label ?? node.name;

/** 把名字换成位置；名字对不上的连线去掉。 */
export function resolve(nodes: { name: string }[], links: { source: string; target: string; value?: number }[]) {
  const places = new Map(nodes.map((node, i) => [node.name, i]));
  return links.flatMap((link) => {
    const [source, target] = [places.get(link.source), places.get(link.target)];
    return source === undefined || target === undefined ? [] : [{ source, target, value: link.value ?? 1 }];
  });
}

/** 源头按顺序取颜色，后面的跟着流进来最多的那一个。 */
export function flowColors(nodes: ChartNode[], links: { source: number; target: number; value: number }[]): ChartColor[] {
  const colors: ChartColor[] = [];
  let next = 0;
  const visit = (index: number, seen: Set<number>): ChartColor => {
    if (colors[index]) return colors[index];
    const own = nodes[index].color;
    if (own) return (colors[index] = own);
    const main = links.filter((link) => link.target === index && !seen.has(link.source)).sort((a, b) => b.value - a.value)[0];
    return (colors[index] = main ? visit(main.source, new Set([...seen, index])) : colorAt(next++));
  };
  nodes.forEach((_, i) => visit(i, new Set([i])));
  return colors;
}
