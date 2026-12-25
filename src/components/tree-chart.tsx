import { computed, token } from "nsh";
import { type ChartColor, type ChartProps, ink, textWidth, write } from "../lib/chart";
import { Figure, font, type Pen, type Point, polar, type Size } from "../lib/figure";
import { flatten, pathTo, type TreeNode } from "../lib/tree";

export interface TreeChartProps extends ChartProps {
  /** 根节点。 */
  data: TreeNode;
  /** 往哪边长：右、下，或者从中间往四周。默认 `right`。 */
  direction?: "right" | "down" | "radial";
  /** 连线是曲线还是直角，默认 `curve`；`radial` 时只有曲线。 */
  line?: "curve" | "elbow";
  color?: ChartColor;
}

/** 树图：一层一层的从属关系，例如目录、组织架构。指着一个，从根到它的路会亮起来。 */
export function TreeChart(props: TreeChartProps) {
  const rows = computed(() => flatten([props.data]));
  const direction = () => props.direction ?? "right";
  /** 每个节点横着排第几（0 到 1）、第几层（0 到 1）。最下面的一层均匀排开，上级站在下级中间。 */
  const spots = computed(() => {
    const list = rows();
    const leaves = list.filter((row) => !row.node.children?.length).length;
    const deep = Math.max(1, ...list.map((row) => row.depth));
    const places: Point[] = [];
    let next = 0;
    // 下级都在上级后面，倒着算，轮到上级时下级已经有位置了。
    list.forEach((row, i) => {
      if (!row.node.children?.length) places[i] = [(next++ + 0.5) / leaves, row.depth / deep];
    });
    for (let i = list.length - 1; i >= 0; i--) {
      if (places[i]) continue;
      const children = list.flatMap((row, at) => (row.parent === i ? [places[at][0]] : []));
      places[i] = [(children[0] + children[children.length - 1]) / 2, list[i].depth / deep];
    }
    return places;
  });
  /** 两头给名字留的地方。 */
  const room = () => {
    const list = rows();
    const last = list.filter((row) => !row.node.children?.length).map((row) => textWidth(row.node.name));
    return { first: textWidth(props.data.name) + 16, last: Math.max(0, ...last) + 16 };
  };
  const place = ([along, deep]: Point, size: Size): Point => {
    const { first, last } = room();
    if (direction() === "right") return [first + deep * (size.width - first - last), along * size.height];
    if (direction() === "down") return [along * size.width, 26 + deep * (size.height - 54)];
    const reach = Math.max(20, Math.min(size.width, size.height) / 2 - last);
    return polar([size.width / 2, size.height / 2], reach * deep, along * Math.PI * 2);
  };
  const link = (pen: Pen, from: Point, to: Point, size: Size) => {
    const [a, b] = [place(from, size), place(to, size)];
    pen.beginPath();
    pen.moveTo(...a);
    if (direction() === "radial") {
      // 根在圆心，没有方向，直接连过去。
      const middle = (from[1] + to[1]) / 2;
      pen.bezierCurveTo(...place([from[1] ? from[0] : to[0], middle], size), ...place([to[0], middle], size), ...b);
    } else if (props.line === "elbow") {
      const turn = direction() === "right" ? [[(a[0] + b[0]) / 2, a[1]], [(a[0] + b[0]) / 2, b[1]]] : [[a[0], (a[1] + b[1]) / 2], [b[0], (a[1] + b[1]) / 2]];
      for (const [x, y] of turn) pen.lineTo(x, y);
      pen.lineTo(...b);
    } else if (direction() === "right") {
      const middle = (a[0] + b[0]) / 2;
      pen.bezierCurveTo(middle, a[1], middle, b[1], ...b);
    } else {
      const middle = (a[1] + b[1]) / 2;
      pen.bezierCurveTo(a[0], middle, b[0], middle, ...b);
    }
    pen.stroke();
  };
  return (
    <Figure
      chart={props}
      enter={direction() === "radial" ? "grow" : "wipe"}
      shape={direction() === "radial" ? "aspect-square" : undefined}
      data={rows()}
      tip={(row, index) => ({
        label: pathTo(rows(), index).map((at) => rows()[at].node.name).join(" / "),
        items: [
          ...(row.value ? [{ label: "数值", value: write(props, row.value) }] : []),
          ...(row.node.children?.length ? [{ label: "下级", value: `${row.node.children.length} 个` }] : []),
        ],
      })}
      at={(index, size) => place(spots()[index], size)}
      hit={([x, y], size) => {
        const near = spots()
          .map((spot, i) => {
            const [cx, cy] = place(spot, size);
            return { i, far: Math.hypot(cx - x, cy - y) };
          })
          .sort((a, b) => a.far - b.far)[0];
        return near && near.far < 16 ? near.i : null;
      }}
      draw={(pen, size, hovered) => {
        const [list, places] = [rows(), spots()];
        const lit = new Set(hovered === null ? [] : pathTo(list, hovered));
        const color = ink(props.color ?? "chart-1");
        // 亮的线后画，不会被别的压住。
        for (const on of [false, true])
          list.forEach((row, i) => {
            if (row.parent < 0 || lit.has(i) !== on) return;
            pen.strokeStyle = on ? color : token("muted-foreground");
            pen.globalAlpha = on ? 1 : 0.35;
            pen.lineWidth = on ? 2 : 1.25;
            link(pen, places[row.parent], places[i], size);
          });
        pen.globalAlpha = 1;
        pen.textBaseline = "middle";
        list.forEach((row, i) => {
          const [x, y] = place(places[i], size);
          const leaf = !row.node.children?.length;
          pen.beginPath();
          pen.arc(x, y, 4.5, 0, Math.PI * 2);
          // 还有下级的是实心，到头的是空心。
          pen.fillStyle = leaf ? token("background") : color;
          pen.fill();
          pen.lineWidth = 2;
          pen.strokeStyle = color;
          pen.stroke();
          pen.font = font(lit.has(i) || row.depth === 0 ? 600 : 400);
          pen.fillStyle = token("foreground");
          if (direction() === "down") {
            const beside = !leaf && row.depth > 0;
            pen.textAlign = beside ? "left" : "center";
            pen.fillText(row.node.name, beside ? x + 10 : x, leaf ? y + 16 : beside ? y : y - 16);
          } else if (direction() === "right") {
            pen.textAlign = leaf ? "left" : "right";
            // 线从上面来，名字写下面；从下面来，写上面，不压着线。
            const side = row.depth === 0 || leaf ? 0 : places[i][0] > places[row.parent][0] ? 11 : -11;
            pen.fillText(row.node.name, leaf ? x + 10 : x - (side ? 4 : 10), y + side);
          } else if (row.depth) {
            // 名字顺着半径写，左半边翻过来。
            const angle = places[i][0] * Math.PI * 2;
            const left = angle > Math.PI;
            pen.save();
            pen.translate(x, y);
            pen.rotate(angle + (left ? Math.PI / 2 : -Math.PI / 2));
            pen.textAlign = left === leaf ? "right" : "left";
            pen.fillText(row.node.name, left === leaf ? -10 : 10, leaf ? 0 : -9);
            pen.restore();
          } else {
            pen.textAlign = "center";
            pen.fillText(row.node.name, x, y - 14);
          }
        });
      }}
    />
  );
}
