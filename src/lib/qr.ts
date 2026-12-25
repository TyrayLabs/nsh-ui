// 二维码的编码：文字变成一格一格的黑白。按 ISO/IEC 18004，只用字节模式（UTF-8）。
// 编码方法和纠错表来自 Project Nayuki 的 QR Code generator library（MIT），许可见 THIRD_PARTY_LICENSES.md。

/** 纠错等级：被挡住或弄脏多少还能扫出来，约 7%、15%、25%、30%。 */
export type QRLevel = "L" | "M" | "Q" | "H";

const levels: QRLevel[] = ["L", "M", "Q", "H"];
/** 写进格式信息里的等级编号。 */
const levelBits: Record<QRLevel, number> = { L: 1, M: 0, Q: 3, H: 2 };

/** 每一块的纠错字节数，下标是版本减一。 */
const eccPerBlock: Record<QRLevel, number[]> = {
  L: [7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28, 28, 28, 30, 30, 26, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
  M: [10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26, 26, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28],
  Q: [13, 22, 18, 26, 18, 24, 18, 22, 20, 24, 28, 26, 24, 20, 30, 24, 28, 28, 26, 30, 28, 30, 30, 30, 30, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
  H: [17, 28, 22, 16, 22, 28, 26, 26, 24, 28, 24, 28, 22, 24, 24, 30, 28, 28, 26, 28, 30, 24, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
};
/** 分成几块。 */
const blockCount: Record<QRLevel, number[]> = {
  L: [1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12, 12, 12, 13, 14, 15, 16, 17, 18, 19, 19, 20, 21, 22, 24, 25],
  M: [1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21, 23, 25, 26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49],
  Q: [1, 1, 2, 2, 4, 4, 6, 6, 8, 8, 8, 10, 12, 16, 12, 17, 16, 18, 21, 20, 23, 23, 25, 27, 29, 34, 34, 35, 38, 40, 43, 45, 48, 51, 53, 56, 59, 62, 65, 68],
  H: [1, 1, 2, 4, 4, 4, 5, 6, 8, 8, 11, 11, 16, 16, 18, 16, 19, 21, 25, 25, 25, 34, 30, 32, 35, 37, 40, 42, 45, 48, 51, 54, 57, 60, 63, 66, 70, 74, 77, 81],
};

/** 除去固定图案后，能放数据的格子数。 */
function rawModules(version: number) {
  let count = (16 * version + 128) * version + 64;
  if (version >= 2) {
    const align = Math.floor(version / 7) + 2;
    count -= (25 * align - 10) * align - 55;
    if (version >= 7) count -= 36;
  }
  return count;
}

const totalBytes = (version: number) => Math.floor(rawModules(version) / 8);
const dataBytes = (version: number, level: QRLevel) =>
  totalBytes(version) - eccPerBlock[level][version - 1] * blockCount[level][version - 1];

/** GF(2^8) 上的乘法，纠错码用。 */
function multiply(x: number, y: number) {
  let z = 0;
  for (let i = 7; i >= 0; i--) z = (z << 1) ^ ((z >>> 7) * 0x11d) ^ (((y >>> i) & 1) * x);
  return z & 0xff;
}

function divisor(degree: number) {
  const result: number[] = new Array(degree - 1).fill(0).concat(1);
  let root = 1;
  for (let i = 0; i < degree; i++) {
    for (let j = 0; j < degree; j++) result[j] = multiply(result[j], root) ^ (result[j + 1] ?? 0);
    root = multiply(root, 2);
  }
  return result;
}

function remainder(data: number[], by: number[]) {
  const result: number[] = new Array(by.length).fill(0);
  for (const byte of data) {
    const factor = byte ^ result.shift()!;
    result.push(0);
    by.forEach((value, i) => (result[i] ^= multiply(value, factor)));
  }
  return result;
}

/** 数据分块，加上纠错码，再交错排列。 */
function withCorrection(data: number[], version: number, level: QRLevel) {
  const count = blockCount[level][version - 1];
  const ecc = eccPerBlock[level][version - 1];
  const total = totalBytes(version);
  const shortBlocks = count - (total % count);
  const shortLength = Math.floor(total / count) - ecc;
  const by = divisor(ecc);
  const blocks: { data: number[]; ecc: number[] }[] = [];
  for (let i = 0, at = 0; i < count; i++) {
    const length = shortLength + (i < shortBlocks ? 0 : 1);
    const part = data.slice(at, at + length);
    at += length;
    blocks.push({ data: part, ecc: remainder(part, by) });
  }
  const result: number[] = [];
  for (let i = 0; i <= shortLength; i++) for (const block of blocks) if (i < block.data.length) result.push(block.data[i]);
  for (let i = 0; i < ecc; i++) for (const block of blocks) result.push(block.ecc[i]);
  return result;
}

/** 小定位图案的中心位置。 */
function alignment(version: number) {
  if (version === 1) return [];
  const count = Math.floor(version / 7) + 2;
  const step = Math.floor((version * 8 + count * 3 + 5) / (count * 4 - 4)) * 2;
  const result = [6];
  for (let at = version * 4 + 10; result.length < count; at -= step) result.splice(1, 0, at);
  return result;
}

const masks: ((x: number, y: number) => boolean)[] = [
  (x, y) => (x + y) % 2 === 0,
  (_, y) => y % 2 === 0,
  (x) => x % 3 === 0,
  (x, y) => (x + y) % 3 === 0,
  (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0,
  (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
  (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0,
  (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0,
];

/** 给一种掩码打分，越低越好扫。 */
function penalty(cells: boolean[][]) {
  const size = cells.length;
  let score = 0;
  let dark = 0;
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      if (cells[y][x]) dark++;
      if (x + 1 < size && y + 1 < size) {
        const here = cells[y][x];
        if (here === cells[y][x + 1] && here === cells[y + 1][x] && here === cells[y + 1][x + 1]) score += 3;
      }
    }
  for (const across of [true, false])
    for (let a = 0; a < size; a++) {
      let line = "";
      for (let b = 0; b < size; b++) line += (across ? cells[a][b] : cells[b][a]) ? "1" : "0";
      for (const run of line.match(/0{5,}|1{5,}/g) ?? []) score += run.length - 2;
      // 像大定位图案的一段，两侧留白算在外面。
      const open = `0000${line}0000`;
      for (let at = 0; at + 11 <= open.length; at++) {
        const part = open.slice(at, at + 11);
        if (part === "10111010000" || part === "00001011101") score += 40;
      }
    }
  return score + Math.floor(Math.abs((dark * 20) / (size * size) - 10)) * 10;
}

/**
 * 把文字编码成二维码，`true` 是深色格，先行后列。
 * 同样大小能放下更高的纠错等级时会自动提高。文字太长、二维码放不下时返回 `null`。
 */
export function qrMatrix(text: string, wanted: QRLevel): boolean[][] | null {
  const bytes = [...new TextEncoder().encode(text)];
  const bitsNeeded = (version: number) => 4 + (version < 10 ? 8 : 16) + bytes.length * 8;
  let version = 1;
  while (version <= 40 && bitsNeeded(version) > dataBytes(version, wanted) * 8) version++;
  if (version > 40) return null;
  let level = wanted;
  for (const higher of levels.slice(levels.indexOf(wanted) + 1))
    if (bitsNeeded(version) <= dataBytes(version, higher) * 8) level = higher;

  // 模式、长度、内容、结尾，不够的用固定字节补满。
  let bits = `0100${bytes.length.toString(2).padStart(version < 10 ? 8 : 16, "0")}`;
  for (const byte of bytes) bits += byte.toString(2).padStart(8, "0");
  const capacity = dataBytes(version, level) * 8;
  bits += "0".repeat(Math.min(4, capacity - bits.length));
  bits += "0".repeat((8 - (bits.length % 8)) % 8);
  const data = bits.match(/.{8}/g)!.map((part) => Number.parseInt(part, 2));
  for (let pad = 0xec; data.length < capacity / 8; pad ^= 0xec ^ 0x11) data.push(pad);
  const words = withCorrection(data, version, level);

  const size = version * 4 + 17;
  const cells: boolean[][] = Array.from({ length: size }, () => new Array(size).fill(false));
  const fixed: boolean[][] = Array.from({ length: size }, () => new Array(size).fill(false));
  const put = (x: number, y: number, dark: boolean) => {
    cells[y][x] = dark;
    fixed[y][x] = true;
  };

  // 固定图案：两条虚线、三个角、小定位图案。
  for (let i = 0; i < size; i++) {
    put(6, i, i % 2 === 0);
    put(i, 6, i % 2 === 0);
  }
  for (const [cx, cy] of [[3, 3], [size - 4, 3], [3, size - 4]])
    for (let dy = -4; dy <= 4; dy++)
      for (let dx = -4; dx <= 4; dx++) {
        const ring = Math.max(Math.abs(dx), Math.abs(dy));
        const [x, y] = [cx + dx, cy + dy];
        if (x >= 0 && x < size && y >= 0 && y < size) put(x, y, ring !== 2 && ring !== 4);
      }
  const centers = alignment(version);
  const end = centers.length - 1;
  centers.forEach((cx, i) =>
    centers.forEach((cy, j) => {
      if ((i === 0 && j === 0) || (i === 0 && j === end) || (i === end && j === 0)) return;
      for (let dy = -2; dy <= 2; dy++)
        for (let dx = -2; dx <= 2; dx++) put(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
    }),
  );
  if (version >= 7) {
    let rest = version;
    for (let i = 0; i < 12; i++) rest = (rest << 1) ^ ((rest >>> 11) * 0x1f25);
    const info = (version << 12) | rest;
    for (let i = 0; i < 18; i++) {
      const dark = ((info >>> i) & 1) === 1;
      const [a, b] = [size - 11 + (i % 3), Math.floor(i / 3)];
      put(a, b, dark);
      put(b, a, dark);
    }
  }
  const format = (mask: number) => {
    const value = (levelBits[level] << 3) | mask;
    let rest = value;
    for (let i = 0; i < 10; i++) rest = (rest << 1) ^ ((rest >>> 9) * 0x537);
    const info = ((value << 10) | rest) ^ 0x5412;
    const dark = (i: number) => ((info >>> i) & 1) === 1;
    for (let i = 0; i <= 5; i++) put(8, i, dark(i));
    put(8, 7, dark(6));
    put(8, 8, dark(7));
    put(7, 8, dark(8));
    for (let i = 9; i < 15; i++) put(14 - i, 8, dark(i));
    for (let i = 0; i < 8; i++) put(size - 1 - i, 8, dark(i));
    for (let i = 8; i < 15; i++) put(8, size - 15 + i, dark(i));
    put(8, size - 8, true);
  };
  format(0); // 先占住位置，选好掩码再写真的。

  // 数据从右下角开始，两列一组上下来回。
  let at = 0;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let step = 0; step < size; step++)
      for (let j = 0; j < 2; j++) {
        const x = right - j;
        const y = ((right + 1) & 2) === 0 ? size - 1 - step : step;
        if (fixed[y][x] || at >= words.length * 8) continue;
        cells[y][x] = ((words[at >>> 3] >>> (7 - (at & 7))) & 1) === 1;
        at++;
      }
  }

  const flip = (mask: number) => {
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (!fixed[y][x] && masks[mask](x, y)) cells[y][x] = !cells[y][x];
  };
  let best = 0;
  let lowest = Number.POSITIVE_INFINITY;
  for (let mask = 0; mask < 8; mask++) {
    flip(mask);
    format(mask);
    const score = penalty(cells);
    if (score < lowest) [best, lowest] = [mask, score];
    flip(mask);
  }
  flip(best);
  format(best);
  return cells;
}
