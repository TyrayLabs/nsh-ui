// 展示用的假磁盘：文件都在内存里，每一步都等一会儿，像真的网络一样。
import type { FileEntry, FileNode } from "tyray-nsh-ui";

/** `名字: 大小` 是文件，`名字: { … }` 是文件夹。 */
export type Layout = { [name: string]: number | Layout };

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
/** 每个文件的修改时间都不一样，但每次打开都相同。 */
const stamp = (path: string) => {
  let hash = 7;
  for (const letter of path) hash = (hash * 31 + letter.charCodeAt(0)) % 100_000;
  return new Date(2026, 11, 20, 9, 0).getTime() - hash * 60_000 * 4;
};

export class Disk {
  private files = new Map<string, FileEntry>();
  /** 打开这个文件夹会失败，用来展示没有权限。 */
  locked = new Set<string>();

  constructor(
    layout: Layout,
    private delay = 250,
    private owner = "deploy",
  ) {
    this.files.set("/", { path: "/", name: "/", kind: "folder" });
    this.fill("", layout);
  }

  private fill(folder: string, layout: Layout) {
    for (const [name, inside] of Object.entries(layout)) {
      const path = `${folder}/${name}`;
      if (typeof inside === "number") this.write(path, inside);
      else {
        this.files.set(path, { path, name, kind: "folder", mode: 0o755, modified: stamp(path), owner: this.owner });
        this.fill(path, inside);
      }
    }
  }

  write(path: string, size: number, modified = stamp(path)) {
    const name = path.slice(path.lastIndexOf("/") + 1);
    const mode = /\.(pem|key)$/.test(name) ? 0o600 : name.endsWith(".sh") ? 0o755 : 0o644;
    this.files.set(path, { path, name, kind: "file", size, mode, modified, owner: this.owner });
  }

  /** 这个文件夹下面直接有哪些。 */
  inside(folder: string): FileEntry[] {
    const start = folder === "/" ? "/" : `${folder}/`;
    return [...this.files.values()].filter((file) => file.path !== "/" && file.path.startsWith(start) && !file.path.slice(start.length).includes("/"));
  }

  /** 这一个，和它下面的全部。 */
  under(path: string) {
    return [...this.files.values()].filter((file) => file.path === path || file.path.startsWith(`${path}/`));
  }

  list = async (folder: string) => {
    await wait(this.delay);
    if (this.locked.has(folder)) throw new Error("没有权限打开这个文件夹");
    if (!this.files.has(folder)) throw new Error("这个文件夹不在了");
    return this.inside(folder);
  };

  rename = async (from: string, to: string) => {
    await wait(this.delay / 2);
    for (const file of this.under(from)) {
      this.files.delete(file.path);
      const path = to + file.path.slice(from.length);
      this.files.set(path, { ...file, path, name: path.slice(path.lastIndexOf("/") + 1) });
    }
  };

  remove = async (paths: string[]) => {
    await wait(this.delay);
    for (const path of paths) for (const file of this.under(path)) this.files.delete(file.path);
  };

  makeFolder = async (path: string) => {
    await wait(this.delay / 2);
    this.files.set(path, { path, name: path.slice(path.lastIndexOf("/") + 1), kind: "folder", mode: 0o755, modified: Date.now(), owner: this.owner });
  };

  setMode = async (paths: string[], mode: number) => {
    await wait(this.delay / 2);
    for (const path of paths) {
      const file = this.files.get(path);
      if (file) this.files.set(path, { ...file, mode });
    }
  };

  /** 整棵树，写成 `FileTree` 要的样子。 */
  tree(folder = "/"): FileNode[] {
    return this.inside(folder).map((file) => (file.kind === "folder" ? { ...file, children: this.tree(file.path) } : file));
  }
}

const KB = 1024;
const MB = 1024 * KB;

export const project = (): Layout => ({
  src: {
    components: { "button.tsx": 4 * KB, "chart.tsx": 9 * KB, "file-tree.tsx": 17 * KB, "table.tsx": 6 * KB },
    lib: { "color.ts": 3 * KB, "files.ts": 7 * KB, "look.ts": 5 * KB },
    "index.ts": 900,
  },
  public: { "logo.svg": 2 * KB, "cover.png": 640 * KB, fonts: { "inter.woff2": 98 * KB } },
  scripts: { "deploy.sh": 1.4 * KB, "seed.sql": 22 * KB },
  ".env": 240,
  "README.md": 5 * KB,
  "package.json": 1.8 * KB,
  "theme.json": 6 * KB,
});

export const laptop = (): Layout => ({
  Users: {
    me: {
      Desktop: { "截图 2.png": 820 * KB, "截图 10.png": 910 * KB, "报价单.xlsx": 48 * KB },
      Documents: { 合同: { "租房合同.pdf": 1.2 * MB }, "周报.md": 6 * KB },
      Movies: { "演示.mp4": 186 * MB },
      site: {
        dist: { assets: { "index-4f2a.js": 412 * KB, "index-91bc.css": 38 * KB, "cover.webp": 220 * KB }, "index.html": 1.6 * KB, "robots.txt": 60 },
        "backup.tar.gz": 64 * MB,
        "nginx.conf": 2.2 * KB,
        "deploy.sh": 1.1 * KB,
        "notes.md": 3 * KB,
        ".env": 310,
      },
    },
  },
});

export const server = (): Layout => ({
  etc: { nginx: { "nginx.conf": 2.6 * KB, "mime.types": 5 * KB, "sites-enabled": { "shop.conf": 1.2 * KB } }, ssl: { "shop.key": 1.7 * KB, "shop.crt": 2 * KB } },
  home: { deploy: { ".ssh": { authorized_keys: 780 }, ".bashrc": 3.4 * KB } },
  root: {},
  var: {
    log: { nginx: { "access.log": 48 * MB, "error.log": 1.3 * MB } },
    www: {
      shop: {
        assets: { "index-1c0d.js": 398 * KB, "index-77e0.css": 36 * KB, "cover.webp": 220 * KB },
        uploads: { "2026-11": { "a1.jpg": 340 * KB, "a2.jpg": 420 * KB }, "2026-12": { "b1.jpg": 510 * KB } },
        "index.html": 1.5 * KB,
        "robots.txt": 60,
        "sitemap.xml": 14 * KB,
        ".htaccess": 420,
      },
      blog: { "index.html": 2.1 * KB },
    },
  },
});
