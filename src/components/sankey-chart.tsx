import { Sankey, type SankeyLink } from "nsh/base/plot";
import { ChartPlot, type ChartProps, paint, roomLeft, sum, write } from "../lib/chart";
import { type ChartLink, type ChartNode, flowColors, labelOf, resolve } from "../lib/network";

export interface SankeyChartProps extends ChartProps {
  nodes: ChartNode[];
  /** 从哪流到哪、流多少。不能绕回来。 */
  links: ChartLink[];
  /** 节点怎么靠：`justify` 时没有下家的都靠最右边。默认 `justify`。 */
  align?: "justify" | "left" | "right" | "center";
  /** 在节点旁边写出数值，默认写。 */
  showValues?: boolean;
}

/** 桑基图：东西从哪来、到哪去，带子越宽越多。 */
export function SankeyChart(props: SankeyChartProps) {
  const links = () => resolve(props.nodes, props.links);
  const colors = () => flowColors(props.nodes, links());
  const flow = (index: number, side: "source" | "target") => sum(links().filter((link) => link[side] === index).map((link) => link.value));
  const values = () => props.showValues !== false;
  /** 名字写在两边的外面，按最长的留地方；中间几列的写在节点上面。 */
  const room = (side: "source" | "target") =>
    roomLeft(props.nodes.flatMap((node, i) => (flow(i, side) ? [] : [labelOf(node), ...(values() ? [write(props, flow(i, side === "source" ? "target" : "source"))] : [])])));
  const middle = () => props.nodes.some((_, i) => flow(i, "source") && flow(i, "target"));
  return (
    <ChartPlot
      chart={props}
      data={props.nodes}
      room={{ left: room("target"), right: room("source") }}
      tip={(node, index) => {
        const [into, out] = [flow(index, "target"), flow(index, "source")];
        return {
          label: labelOf(node),
          items: [...(into ? [{ label: "流入", value: write(props, into) }] : []), ...(out ? [{ label: "流出", value: write(props, out) }] : [])],
        };
      }}
    >
      <Sankey
        links={links()}
        nodeAlign={props.align}
        nodeWidth={10}
        nodePadding={middle() ? (values() ? 38 : 22) : 16}
        nodeCornerRadius={3}
        nodeClass={(_: ChartNode, i: number) => paint[colors()[i]].fill}
        linkClass={(link: SankeyLink) => paint[colors()[link.source]].ribbon}
        hoverDim={0.7}
        nodeLabel={(node: ChartNode) => labelOf(node)}
        valueLabel={values() ? (_: ChartNode, value: number) => write(props, value) : undefined}
        nodeLabelClass="px-2 text-xs text-muted-foreground"
        valueLabelClass="font-medium text-foreground tabular-nums"
      />
    </ChartPlot>
  );
}
