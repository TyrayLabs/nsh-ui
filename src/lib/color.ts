// 画在 Canvas 上的颜色计算：主题色是字符串，混色和判断深浅前要先拆开。

type Rgb = [r: number, g: number, b: number];

const linear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const gamma = (c: number) => (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055);
const clamp = (c: number) => Math.min(1, Math.max(0, c));

function fromOklch(l: number, c: number, hue: number): Rgb {
  const a = c * Math.cos((hue * Math.PI) / 180);
  const b = c * Math.sin((hue * Math.PI) / 180);
  const [x, y, z] = [
    (l + 0.3963377774 * a + 0.2158037573 * b) ** 3,
    (l - 0.1055613458 * a - 0.0638541728 * b) ** 3,
    (l - 0.0894841775 * a - 1.291485548 * b) ** 3,
  ];
  return [
    clamp(gamma(4.0767416621 * x - 3.3077115913 * y + 0.2309699292 * z)),
    clamp(gamma(-1.2684380046 * x + 2.6097574011 * y - 0.3413193965 * z)),
    clamp(gamma(-0.0041960863 * x - 0.7034186147 * y + 1.707614701 * z)),
  ];
}

/** 拆出红绿蓝，0 到 1。认 `oklch()`、`rgb()` 和十六进制，其他写法当成中灰。 */
export function rgb(color: string): Rgb {
  const numbers = (color.match(/-?[\d.]+%?/g) ?? []).map((n) => (n.endsWith("%") ? Number.parseFloat(n) / 100 : Number(n)));
  if (color.startsWith("oklch")) return fromOklch(numbers[0], numbers[1], numbers[2] ?? 0);
  if (color.startsWith("rgb")) return [numbers[0] / 255, numbers[1] / 255, numbers[2] / 255];
  const hex = /^#([\da-f]{3,8})$/i.exec(color)?.[1];
  if (!hex) return [0.5, 0.5, 0.5];
  const wide = hex.length < 6 ? [...hex].map((h) => h + h).join("") : hex;
  return [0, 2, 4].map((at) => Number.parseInt(wide.slice(at, at + 2), 16) / 255) as Rgb;
}

const write = (color: Rgb) => `rgb(${color.map((c) => Math.round(c * 255)).join(", ")})`;

/** 往 `to` 混 `amount`（0 到 1），得到不透明的颜色。 */
export function mix(from: string, to: string, amount: number) {
  const [a, b] = [rgb(from), rgb(to)];
  return write(a.map((c, i) => c + (b[i] - c) * amount) as Rgb);
}

/** 写在这个底色上看得清的字：深底白字，浅底黑字。 */
export function inkOn(color: string) {
  const [r, g, b] = rgb(color).map(linear);
  const light = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  // 和白字、黑字的对比度，取大的。
  return 1.05 / (light + 0.05) >= (light + 0.05) / 0.05 ? "#fff" : "#000";
}
