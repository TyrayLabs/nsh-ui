// 层级数据：矩形树图、旭日图、树图共用。
import type { ChartColor } from "./chart";

/** 一个节点。有 `children` 时它的大小是下面的合计，不用写 `value`。 */
export interface TreeNode {
  name: string;
  value?: number;
  children?: TreeNode[];
  /** 最外层节点的颜色，下面的跟着它。不写就按顺序取。 */
  color?: ChartColor;
}

export const total = (node: TreeNode): number => (node.children?.length ? node.children.reduce((all, child) => all + total(child), 0) : (node.value ?? 0));

export interface TreeRow {
  node: TreeNode;
  /** 第几层，最外层是 0。 */
  depth: number;
  value: number;
  /** 上一级在列表里的位置，没有就是 -1。 */
  parent: number;
  /** 属于最外层的第几个。 */
  top: number;
}

/** 摊平成一列，上级在下级前面。 */
export function flatten(nodes: TreeNode[]): TreeRow[] {
  const rows: TreeRow[] = [];
  const walk = (node: TreeNode, depth: number, parent: number, top: number) => {
    const at = rows.push({ node, depth, value: total(node), parent, top }) - 1;
    for (const child of node.children ?? []) walk(child, depth + 1, at, top);
  };
  nodes.forEach((node, i) => walk(node, 0, -1, i));
  return rows;
}

/** 从最外层到这个节点，经过的位置。 */
export function pathTo(rows: TreeRow[], index: number): number[] {
  const path: number[] = [];
  for (let at = index; at >= 0; at = rows[at].parent) path.unshift(at);
  return path;
}
