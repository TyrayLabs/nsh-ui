// 文件树、文件浏览和 SFTP 管理器共用：文件的样子，和路径、大小、时间、权限的写法。
import type { IconName } from "../icons";

/** 一个文件或文件夹。 */
export interface FileEntry {
  /** 完整路径，也是它的标识，例如 `/var/www/index.html`。 */
  path: string;
  name: string;
  kind: "file" | "folder" | "link";
  /** 多少字节。文件夹一般没有。 */
  size?: number;
  /** 最后修改的时间：`Date`、毫秒数，或 `"2026-03-01T09:30"`。 */
  modified?: Date | number | string;
  /** 权限，写成八进制数字，例如 `0o644`。 */
  mode?: number;
  owner?: string;
}

export const isFolder = (entry: { kind: FileEntry["kind"] }) => entry.kind === "folder";

/** 路径用 `/` 还是 `\`，看它自己怎么写的。 */
const separator = (path: string) => (/^[a-z]:\\|^\\\\/i.test(path) ? "\\" : "/");
export const joinPath = (folder: string, name: string) => (folder.endsWith(separator(folder)) ? folder + name : folder + separator(folder) + name);

/** 从最上层到这里，每一级的名字和路径。`C:\Users\me` 的最上层是 `C:\`，`/var/www` 的是 `/`。 */
export function crumbs(path: string): { name: string; path: string }[] {
  const by = separator(path);
  const parts = path.split(by).filter(Boolean);
  const top = by === "/" ? "/" : `${parts.shift()}\\`;
  const list = [{ name: top, path: top }];
  for (const name of parts) list.push({ name, path: joinPath(list[list.length - 1].path, name) });
  return list;
}

/** 上一级，已经在最上层时是空。 */
export const parentOf = (path: string) => crumbs(path).at(-2)?.path;

/** 这个文件夹是不是它自己，或者在它下面。用来拦住“把文件夹拖进它自己里面”。 */
export const within = (path: string, folder: string) => path === folder || path.startsWith(folder.endsWith(separator(folder)) ? folder : folder + separator(folder));

const kinds: [IconName, string][] = [
  ["file-image", "png jpg jpeg gif webp avif svg ico bmp psd"],
  ["file-video", "mp4 mov mkv webm avi"],
  ["file-music", "mp3 wav flac ogg m4a"],
  ["file-archive", "zip tar gz tgz bz2 xz 7z rar deb rpm"],
  ["file-terminal", "sh bash zsh ps1 bat cmd"],
  ["file-cog", "conf cfg ini env toml yaml yml service lock"],
  ["file-spreadsheet", "csv tsv xls xlsx"],
  ["database", "sql db sqlite"],
  ["file-lock", "pem key crt cer pub"],
  ["file-code", "js jsx ts tsx mjs css scss html xml json py rs go java c h cpp rb php vue"],
  ["file-text", "md txt log pdf doc docx rtf"],
];
const byExtension = new Map(kinds.flatMap(([icon, names]) => names.split(" ").map((name) => [name, icon] as const)));

/** 按后缀名选图标。 */
export function fileIcon(entry: { name: string; kind: FileEntry["kind"] }): IconName {
  if (entry.kind === "folder") return "folder";
  if (entry.kind === "link") return "file-symlink";
  return byExtension.get(entry.name.toLowerCase().split(".").pop() ?? "") ?? "file";
}

/** `1536` 写成 `1.5 KB`。 */
export function sizeText(bytes: number | undefined) {
  if (bytes === undefined) return "";
  const units = ["B", "KB", "MB", "GB", "TB"];
  let value = bytes;
  let unit = 0;
  while (value >= 1000 && unit < units.length - 1) {
    value /= 1024;
    unit++;
  }
  return `${unit && value < 100 ? Number(value.toFixed(1)) : Math.round(value)} ${units[unit]}`;
}

const two = (value: number) => String(value).padStart(2, "0");
/** 今年的写“3-12 09:30”，往年的写“2024-03-12”。 */
export function dateText(value: FileEntry["modified"]) {
  if (value === undefined) return "";
  const date = value instanceof Date ? value : new Date(value);
  const day = `${two(date.getMonth() + 1)}-${two(date.getDate())}`;
  return date.getFullYear() === new Date().getFullYear() ? `${day} ${two(date.getHours())}:${two(date.getMinutes())}` : `${date.getFullYear()}-${day}`;
}

/** `0o644` 写成 `rw-r--r--`。 */
export const modeText = (mode: number | undefined) =>
  mode === undefined ? "" : Array.from({ length: 9 }, (_, i) => (mode & (0o400 >> i) ? "rwx"[i % 3] : "-")).join("");

/** 名字按人的习惯排：不分大小写，`图 2` 在 `图 10` 前面。 */
export const nameKey = (name: string) => name.toLowerCase().replace(/\d+/g, (digits) => digits.padStart(12, "0"));

export type FileSortKey = "name" | "size" | "modified" | "mode";

/** 文件夹总在前面。 */
export function sortFiles<T extends FileEntry>(entries: T[], key: FileSortKey = "name", descending = false): T[] {
  const value = (entry: T): string | number =>
    key === "name" ? nameKey(entry.name) : key === "modified" ? new Date(entry.modified ?? 0).getTime() : (entry[key] ?? -1);
  const turn = descending ? -1 : 1;
  return entries
    .map((entry) => ({ entry, folder: isFolder(entry), value: value(entry), name: nameKey(entry.name) }))
    .sort((a, b) => {
      if (a.folder !== b.folder) return a.folder ? -1 : 1;
      if (a.value !== b.value) return a.value < b.value ? -turn : turn;
      return a.name < b.name ? -1 : a.name > b.name ? 1 : 0;
    })
    .map((one) => one.entry);
}

/** 新名字哪里不对，没有问题时是空。`others` 是同一个文件夹里别的名字。 */
export function nameProblem(name: string, others: string[]) {
  const text = name.trim();
  if (!text) return "名字不能是空的";
  if (/[/\\]/.test(text) || text === "." || text === "..") return "名字里不能有 / 和 \\";
  if (others.includes(text)) return `已经有“${text}”了`;
  return undefined;
}

/** `新建文件夹` 已经有了时，用 `新建文件夹 2`。后缀名留在最后。 */
export function freeName(name: string, others: string[]) {
  if (!others.includes(name)) return name;
  const dot = name.lastIndexOf(".");
  const [stem, end] = dot > 0 ? [name.slice(0, dot), name.slice(dot)] : [name, ""];
  let count = 2;
  while (others.includes(`${stem} ${count}${end}`)) count++;
  return `${stem} ${count}${end}`;
}

/** 错误写成一句话。 */
export const problemOf = (error: unknown) => (error instanceof Error ? error.message : String(error));
