import { letters, pieces } from "./moving-text";

/** 把文字排进翻页板的格子，放不下的行不显示。英文按词换行，和真的翻页板一样全用大写。 */
export function layoutBoard(text: string, columns: number, rows: number, align: "start" | "center"): string[] {
  const lines: string[][] = [[]];
  for (const piece of pieces(text.toUpperCase())) {
    if (piece === "\n") {
      lines.push([]);
      continue;
    }
    const all = letters(piece);
    const line = lines[lines.length - 1];
    if (line.length + all.length <= columns) {
      // 行首不留空格。
      if (piece.trim() || line.length) line.push(...all);
      continue;
    }
    if (!piece.trim()) continue;
    // 比一行还长的词只能拆开。
    let rest = line.length && all.length <= columns ? all : [...(lines.pop() ?? []), ...all];
    for (; rest.length; rest = rest.slice(columns)) lines.push(rest.slice(0, columns));
  }
  const shown = lines.slice(0, rows).map((line) => letters(line.join("").trimEnd()));
  const above = align === "center" ? Math.floor((rows - shown.length) / 2) : 0;
  const cells = Array<string>(columns * rows).fill(" ");
  shown.forEach((line, row) => {
    const left = align === "center" ? Math.floor((columns - line.length) / 2) : 0;
    line.forEach((letter, i) => (cells[(above + row) * columns + left + i] = letter));
  });
  return cells;
}
