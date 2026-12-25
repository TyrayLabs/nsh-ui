// `Plot` 里没有的图形画在 Canvas 上。这里管大小、提示、鼠标、触摸、键盘、读屏和进场动画，图表只管画和判断指着谁。
import { Canvas, type CanvasRenderingContext2D, createAnimatedValue, effect, fontScale, type JSX, reduceMotion, signal, View } from "nsh";
import { Dot, Plot } from "nsh/base/plot";
import { type ChartIndicator, type ChartItem, ChartLegendContent, type ChartProps, type ChartTip, ChartTooltipContent, hovering } from "./chart";
import { focusRing } from "./look";

export interface Size {
  width: number;
  height: number;
}
export type Point = [x: number, y: number];
export type Pen = CanvasRenderingContext2D;

export interface FigureProps<T> {
  chart: ChartProps;
  /** 能指到的每一样东西，键盘按这个顺序走。 */
  data: T[];
  tip: (row: T, index: number) => ChartTip | undefined;
  /** 画。`hovered` 是指着的那一个。 */
  draw: (pen: Pen, size: Size, hovered: number | null) => void;
  /** 这一点上是哪一个。 */
  hit: (point: Point, size: Size) => number | null;
  /** 用键盘走到这一个时，提示放在哪。 */
  at: (index: number, size: Size) => Point;
  /** 进场：从中间长出来，或者从左往右展开。 */
  enter: "grow" | "wipe";
  shape?: string;
  indicator?: ChartIndicator;
  legend?: ChartItem[];
  /** 盖在图上面的内容。 */
  children?: JSX.Element;
}

export function Figure<T>(props: FigureProps<T>) {
  let size: Size = { width: 0, height: 0 };
  const hover = hovering(
    () => props.data,
    (row, index) => props.tip(row, index),
  );
  // 鼠标和键盘各记各的：鼠标经过时 Plot 会报告“没指着谁”，不能把鼠标指着的冲掉。
  let pointed: number | null = null;
  let keyed: number | null = null;
  const spot = signal<{ at: Point; size: Size }>({ at: [0, 0], size });
  const update = (at?: Point) => {
    if (at) spot.set({ at, size });
    hover.hover(pointed ?? keyed);
  };
  const point = (x: number, y: number) => {
    pointed = props.hit([x, y], size);
    update(pointed === null ? undefined : [x, y]);
  };
  const leave = () => {
    pointed = null;
    update();
  };
  const shown = createAnimatedValue(reduceMotion() ? 1 : 0);
  effect(() => {
    if (!reduceMotion()) shown.timing(1, { duration: 700, easing: "easeOut" });
  });
  return (
    <View testID={props.chart.testID} class={`w-full ${props.shape ?? "aspect-video"} ${props.chart.class ?? ""}`}>
      <View
        class="relative flex-1"
        onLayout={({ bounds }) => {
          size = bounds.size;
        }}
        onMouseMove={(event) => point(event.position.x, event.position.y)}
        onMouseLeave={leave}
        onTouchStart={(event) => event.pointerType === "touch" && point(event.locationX, event.locationY)}
        onTouchMove={(event) => event.pointerType === "touch" && point(event.locationX, event.locationY)}
        onTouchEnd={(event) => event.pointerType === "touch" && leave()}
        onTouchCancel={leave}
      >
        <Canvas
          accessibilityElementsHidden
          class="pointer-events-none absolute inset-0"
          draw={(pen, { width, height }) => {
            size = { width, height };
            pen.save();
            if (props.enter === "grow") {
              pen.translate(width / 2, height / 2);
              pen.scale(shown, shown);
              pen.translate(-width / 2, -height / 2);
            } else {
              pen.beginPath();
              pen.rect(0, 0, shown.mul(width), height);
              pen.clip();
            }
            props.draw(pen, size, hover.hovered());
            pen.restore();
          }}
        />
        {props.children}
        {/* 看不见的点，一样东西一个：方向键、Home、End、Esc 和读屏的逐条查看都由 Plot 处理。 */}
        <Plot
          data={props.data}
          x={(_: T, i: number) => i}
          xScale={{ type: "linear", domain: [-1, props.data.length] }}
          yScale={{ type: "linear", domain: [0, 2] }}
          accessibilityLabel={props.chart.accessibilityLabel}
          accessibilityValue={{ text: hover.spoken() }}
          onHoverChange={({ index }) => {
            keyed = index;
            update(index === null ? undefined : props.at(index, size));
          }}
          class={`absolute inset-0 rounded-sm border border-transparent ${focusRing}`}
        >
          <Dot value={() => 1} r={0} hitRadius={0} hoverDotClass="hidden" class="fill-transparent" />
        </Plot>
        <View
          accessibilityElementsHidden
          class={`pointer-events-none absolute transition-opacity duration-100 motion-reduce:transition-none ${hover.hovered() === null ? "opacity-0" : "opacity-100"}`}
          style={beside(spot())}
        >
          <If when={hover.shown()}>
            {(tip) => <ChartTooltipContent label={tip().label} items={tip().items} indicator={props.indicator} />}
          </If>
        </View>
      </View>
      <If when={props.legend?.length}>
        <ChartLegendContent items={props.legend ?? []} />
      </If>
    </View>
  );
}

/** 提示放在这一点旁边，朝图的中间，不会伸出去。 */
function beside({ at: [x, y], size }: { at: Point; size: Size }) {
  return {
    ...(x < size.width / 2 ? { left: x + 12 } : { right: size.width - x + 12 }),
    ...(y < size.height / 2 ? { top: y + 12 } : { bottom: size.height - y + 12 }),
  };
}

/** 小号字，跟着系统的字号变。 */
export const font = (weight = 400, points = 12) => `${weight} ${points * fontScale()}px sans-serif`;

/** 放不下时截短，末尾加省略号；一个字都放不下就不写。 */
export function fit(pen: Pen, text: string, width: number) {
  if (pen.measureText(text).width <= width) return text;
  const letters = [...text];
  while (letters.length > 1) {
    letters.pop();
    const short = `${letters.join("")}…`;
    if (pen.measureText(short).width <= width) return short;
  }
  return "";
}

/** 圆心在 `center`、从 12 点钟方向顺时针转 `angle`（弧度）、离圆心 `radius` 的点。 */
export const polar = ([x, y]: Point, radius: number, angle: number): Point => [x + radius * Math.sin(angle), y - radius * Math.cos(angle)];

/** 一段圆环。角度从 12 点钟方向顺时针算；`gap` 是和旁边留的缝，里外一样宽。 */
export function sector(pen: Pen, [x, y]: Point, inner: number, outer: number, start: number, end: number, gap = 0) {
  const trim = (radius: number) => Math.min((end - start) / 2, gap / 2 / Math.max(radius, 1));
  const [a, b] = [start - Math.PI / 2, end - Math.PI / 2];
  pen.beginPath();
  pen.arc(x, y, outer, a + trim(outer), b - trim(outer));
  if (inner > 0) pen.arc(x, y, inner, b - trim(inner), a + trim(inner), true);
  else pen.lineTo(x, y);
  pen.closePath();
}

/** 这一点离圆心多远、在哪个角度（0 到 2π，从 12 点钟方向顺时针）。 */
export function around([cx, cy]: Point, [x, y]: Point) {
  const angle = Math.atan2(x - cx, cy - y);
  return { radius: Math.hypot(x - cx, y - cy), angle: angle < 0 ? angle + Math.PI * 2 : angle };
}

/** 沿着这些点画一条路径。 */
export function trace(pen: Pen, points: Point[], close = false) {
  pen.beginPath();
  points.forEach(([x, y], i) => (i ? pen.lineTo(x, y) : pen.moveTo(x, y)));
  if (close) pen.closePath();
}

/** 点在不在多边形里。 */
export function inside(points: Point[], [x, y]: Point) {
  let within = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [[ax, ay], [bx, by]] = [points[i], points[j]];
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) within = !within;
  }
  return within;
}
