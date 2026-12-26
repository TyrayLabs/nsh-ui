// 文件树、文件浏览、SFTP 管理器的测试。文件都在 pages/files/disk.ts 的假磁盘里。
import { type App, expect, test } from "nsh/test";
import { gallery, reveal } from "./testing";

const row = (id: string, path: string) => `id:${id}:${path}`;
const status = (app: App, id: string) => app.texts(`id:${id} >> text:/^(已选 )?\\d+ 项/`)[0];
const gone = (app: App, selector: string) => app.waitUntil(() => !app.shows(selector));
const doublePress = async (app: App, selector: string) => {
  await app.press(selector);
  await app.press(selector);
};

test("文件树：展开收起，文件夹在前，标记读屏念得出来", async () => {
  const app = await gallery("file-tree");
  expect(app.shows(row("editor", "/src/components/chart.tsx"))).toBe(true);
  expect(app.count("label:已修改")).toBeGreaterThan(0);
  const y = (path: string) => app.layout(row("editor", path))!.y;
  expect(y("/scripts")).toBeLessThan(y("/.env"));
  await app.press(row("editor", "/src"));
  expect(app.shows(row("editor", "/src/components"))).toBe(false);
});

test("文件树：查找时展开有结果的文件夹，清空后恢复", async () => {
  const app = await gallery("file-tree");
  await app.type("label:查找文件", "woff");
  await app.waitFor(row("editor", "/public/fonts/inter.woff2"));
  expect(app.shows(row("editor", "/README.md"))).toBe(false);
  await app.type("label:查找文件", "zzz");
  await app.waitFor("text:/^没有找到/");
});

test("文件树：F2 改名，重名时不让保存，Esc 取消", async () => {
  const app = await gallery("file-tree");
  await app.press(row("editor", "/scripts/deploy.sh"));
  await app.keyboard.press("f2");
  const input = "label:deploy.sh 的新名字";
  await app.waitFor(input);
  await app.clear(input);
  await app.type(input, "seed.sql");
  await app.keyboard.press("enter");
  expect(app.shows("text:已经有“seed.sql”了")).toBe(true);
  await app.keyboard.press("escape");
  await gone(app, input);
  expect(app.shows(row("editor", "/scripts/deploy.sh"))).toBe(true);
  await app.press(row("editor", "/scripts/deploy.sh"));
  await app.keyboard.press("f2");
  await app.waitFor(input);
  await app.clear(input);
  await app.type(input, "ship.sh");
  await app.keyboard.press("enter");
  await app.waitFor(row("editor", "/scripts/ship.sh"));
  expect(app.shows(row("editor", "/scripts/deploy.sh"))).toBe(false);
});

test("文件树：拖进别的文件夹，不能拖进自己里面", async () => {
  const app = await gallery("file-tree");
  await app.drag(row("editor", "/scripts/seed.sql"), row("editor", "/src/lib"));
  await gone(app, row("editor", "/scripts/seed.sql"));
  await app.press(row("editor", "/src/lib"));
  await app.waitFor(row("editor", "/src/lib/seed.sql"));
  await app.drag(row("editor", "/src"), row("editor", "/src/components"));
  expect(app.shows(row("editor", "/src/components/chart.tsx"))).toBe(true);
});

test("文件树：右键新建文件和删除", async () => {
  const app = await gallery("file-tree");
  await app.rightClick(row("editor", "/scripts"));
  await app.press("role:menuitem >> text:新建文件");
  const input = "label:新文件的名字";
  await app.waitFor(input);
  await app.type(input, "a.txt");
  await app.keyboard.press("enter");
  await app.waitFor(row("editor", "/scripts/a.txt"));
  await app.rightClick(row("editor", "/scripts/a.txt"));
  await app.press("role:menuitem >> text:删除");
  await gone(app, row("editor", "/scripts/a.txt"));
});

test("文件树：展开时才加载，失败写出原因，点一下重试", async () => {
  const app = await gallery("file-tree");
  await app.waitFor(row("lazy", "/var"));
  await app.press(row("lazy", "/var"));
  await app.waitFor("text:正在加载");
  await app.waitFor(row("lazy", "/var/www"));
  await app.press(row("lazy", "/root"));
  await app.waitFor("text:没有权限打开这个文件夹，点这里重试");
  await app.press("text:没有权限打开这个文件夹，点这里重试");
  await app.waitFor("text:正在加载");
});

test("文件浏览：双击进文件夹，后退、前进、上一级、输入路径", async () => {
  const app = await gallery("file-browser");
  await reveal(app, "id:browser");
  await app.waitFor(row("browser", "/Users/me/site/dist"));
  await doublePress(app, row("browser", "/Users/me/site/dist"));
  await app.waitFor(row("browser", "/Users/me/site/dist/index.html"));
  await app.press("id:browser >> label:后退");
  await app.waitFor(row("browser", "/Users/me/site/notes.md"));
  await app.press("id:browser >> label:前进");
  await app.waitFor(row("browser", "/Users/me/site/dist/index.html"));
  await app.press("id:browser >> label:上一级");
  await app.waitFor(row("browser", "/Users/me/site/notes.md"));
  await app.press("id:browser >> label:我的电脑的路径，按下后输入");
  const input = "label:我的电脑的路径";
  await app.waitFor(input);
  await app.clear(input);
  await app.type(input, "/Users/me/Desktop/");
  await app.keyboard.press("enter");
  await app.waitFor(row("browser", "/Users/me/Desktop/报价单.xlsx"));
  // 数字按大小排。
  const y = (name: string) => app.layout(row("browser", `/Users/me/Desktop/${name}`))!.y;
  expect(y("截图 2.png")).toBeLessThan(y("截图 10.png"));
});

test("文件浏览：按住 Ctrl 逐个选，按住 Shift 选一段，键盘也行", async () => {
  const app = await gallery("file-browser");
  await reveal(app, "id:browser");
  const file = (name: string) => row("browser", `/Users/me/site/${name}`);
  /** 真的鼠标点之前总会先移过去，按住的键从那时知道。 */
  const click = async (name: string) => {
    await app.hover(file(name));
    await app.press(file(name));
  };
  await app.waitFor(file("notes.md"));
  await click("backup.tar.gz");
  expect(status(app, "browser")).toBe("已选 1 项，64 MB");
  await app.keyboard.down("mod");
  await click("notes.md");
  await app.keyboard.up("mod");
  expect(status(app, "browser")).toMatch(/^已选 2 项/);
  await click("backup.tar.gz");
  await app.keyboard.down("shift");
  await click("nginx.conf");
  await app.keyboard.up("shift");
  expect(status(app, "browser")).toMatch(/^已选 3 项/);
  await click("deploy.sh");
  await app.keyboard.press("shift+down");
  await app.keyboard.press("shift+down");
  expect(status(app, "browser")).toMatch(/^已选 3 项/);
  await app.keyboard.press("mod+a");
  expect(status(app, "browser")).toMatch(/^已选 5 项/);
});

test("文件浏览：排序和显示隐藏的文件", async () => {
  const app = await gallery("file-browser");
  await reveal(app, "id:browser");
  const y = (name: string) => app.layout(row("browser", `/Users/me/site/${name}`))!.y;
  await app.waitFor(row("browser", "/Users/me/site/notes.md"));
  await app.press("id:browser >> label:按大小排序");
  expect(y("deploy.sh")).toBeLessThan(y("backup.tar.gz"));
  await app.press("id:browser >> label:按大小排序，现在从小到大");
  expect(y("backup.tar.gz")).toBeLessThan(y("deploy.sh"));
  // 文件夹总在前面。
  expect(y("dist")).toBeLessThan(y("backup.tar.gz"));
  expect(app.shows(row("browser", "/Users/me/site/.env"))).toBe(false);
  await app.press("label:我的电脑：更多");
  await app.press("text:显示隐藏的文件");
  await app.waitFor(row("browser", "/Users/me/site/.env"));
});

test("文件浏览：新建文件夹后直接改名，删除前先问", async () => {
  const app = await gallery("file-browser");
  await reveal(app, "id:browser");
  await app.waitFor(row("browser", "/Users/me/site/notes.md"));
  await app.press("id:browser >> label:新建文件夹");
  const input = "label:新建文件夹 的新名字";
  await app.waitFor(input);
  await app.clear(input);
  await app.type(input, "图片");
  await app.keyboard.press("enter");
  await app.waitFor(row("browser", "/Users/me/site/图片"));
  await app.press(row("browser", "/Users/me/site/图片"));
  await app.keyboard.press("delete");
  await app.waitFor("text:删除“图片”？");
  await app.press("role:button >> text:取消");
  expect(app.shows(row("browser", "/Users/me/site/图片"))).toBe(true);
  await app.press(row("browser", "/Users/me/site/图片"));
  await app.keyboard.press("delete");
  await app.waitFor("text:删除“图片”？");
  await app.press("role:button >> text:删除");
  await gone(app, row("browser", "/Users/me/site/图片"));
});

/** 到只有一个文件夹的 /Users 去：右键按的是列表正中，那里要是空白。 */
const toUsers = async (app: App, id: string, name: string) => {
  await reveal(app, `id:${id}`);
  await app.press(`label:${name}的路径，按下后输入`);
  const input = `label:${name}的路径`;
  await app.waitFor(input);
  await app.clear(input);
  await app.type(input, "/Users");
  await app.keyboard.press("enter");
  await app.waitFor(row(id, "/Users/me"));
};

test("文件浏览：右键空白处能刷新和新建文件夹，点在文件上还是文件的菜单", async () => {
  const app = await gallery("file-browser");
  await toUsers(app, "browser", "我的电脑");
  await app.press(row("browser", "/Users/me"));
  expect(status(app, "browser")).toMatch(/^已选 1 项/);
  await app.rightClick("id:browser-list");
  await app.waitFor("role:menuitem >> text:刷新");
  expect(app.count("role:menuitem")).toBe(2);
  expect(status(app, "browser")).toBe("1 项");
  await app.press("role:menuitem >> text:新建文件夹");
  await app.waitFor("label:新建文件夹 的新名字");
  await app.keyboard.press("escape");
  await app.waitFor(row("browser", "/Users/新建文件夹"));
  await app.rightClick(row("browser", "/Users/me"));
  await app.waitFor("role:menuitem >> text:改名");
  expect(app.shows("role:menuitem >> text:刷新")).toBe(false);
});

test("文件浏览：只能看的位置，右键空白处只有刷新", async () => {
  const app = await gallery("file-browser");
  await toUsers(app, "readonly", "只读");
  await app.rightClick("id:readonly-list");
  await app.waitFor("role:menuitem >> text:刷新");
  expect(app.count("role:menuitem")).toBe(1);
  await app.press("role:menuitem >> text:刷新");
  await gone(app, "role:menuitem");
  expect(app.shows(row("readonly", "/Users/me"))).toBe(true);
});

test("文件浏览：左边的树一打开就展开到当前文件夹", async () => {
  const app = await gallery("file-browser");
  // 从 /var/www/shop 打开：每一级都展开，包括它自己。
  await app.waitFor(row("site-tree", "/var/www/shop/assets"));
  expect(app.shows(row("site-tree", "/var/www/blog"))).toBe(true);
  // 从 / 打开：直接看到第一层。
  await reveal(app, "id:root");
  await app.waitFor(row("root-tree", "/etc"));
  expect(app.shows(row("root-tree", "/var"))).toBe(true);
  expect(app.shows(row("root-tree", "/var/www"))).toBe(false);
});

test("文件浏览：在右边进到更深的地方，左边的树跟着展开；在树里点还能收起", async () => {
  const app = await gallery("file-browser");
  await reveal(app, "id:root");
  await app.waitFor(row("root", "/var"));
  await doublePress(app, row("root", "/var"));
  await app.waitFor(row("root", "/var/www"));
  await doublePress(app, row("root", "/var/www"));
  await app.waitFor(row("root", "/var/www/shop"));
  await app.waitFor(row("root-tree", "/var/www"));
  // 点树里展开着的 /var，是要收起它，不会又被展开。
  await app.press(row("root-tree", "/var"));
  await app.waitFor(row("root", "/var/log"));
  await gone(app, row("root-tree", "/var/www"));
});

test("文件浏览：改权限，勾格子和写数字是同一个值", async () => {
  const app = await gallery("file-browser");
  await reveal(app, "id:browser");
  await app.waitFor(row("browser", "/Users/me/site/notes.md"));
  await app.rightClick(row("browser", "/Users/me/site/notes.md"));
  await app.press("role:menuitem >> text:权限");
  await app.waitFor("label:权限的数字");
  expect(app.value("label:权限的数字")).toBe("644");
  await app.press("label:同组可以写");
  expect(app.value("label:权限的数字")).toBe("664");
  await app.press("role:button >> text:保存");
  await app.waitFor(`${row("browser", "/Users/me/site/notes.md")} >> text:rw-rw-r--`);
});

test("文件浏览：没写的功能就没有，打不开时写出原因", async () => {
  const app = await gallery("file-browser");
  await reveal(app, "id:readonly");
  await app.waitFor(row("readonly", "/Users/me/Desktop/报价单.xlsx"));
  expect(app.count("id:readonly >> label:新建文件夹")).toBe(0);
  await app.waitFor("id:denied >> text:没有权限打开这个文件夹");
  // 说明和按钮都在列表的范围里，不会盖住底栏；没有列表就没有表头。
  const area = app.layout("id:denied-list")!;
  const button = app.layout("id:denied >> role:button >> text:重试")!;
  expect(button.y + button.height).toBeLessThanOrEqual(area.y + area.height);
  expect(app.layout("id:denied >> text:打不开这个文件夹")!.y).toBeGreaterThanOrEqual(area.y);
  expect(app.shows("id:denied >> text:大小")).toBe(false);
  expect(app.shows("id:denied >> text:0 项")).toBe(false);
});

test("SFTP：上传后对面出现新文件，重名时先问，两个都留会换名字", async () => {
  const app = await gallery("sftp-manager");
  const local = (name: string) => row("sftp-local", `/Users/me/site/${name}`);
  const remote = (name: string) => row("sftp-remote", `/var/www/shop/${name}`);
  await app.waitFor(remote("index.html"));
  await app.press(local("notes.md"));
  await app.press("id:sftp-upload");
  await app.waitFor(remote("notes.md"));
  expect(app.shows("id:sftp-queue >> text:1 个已完成")).toBe(true);
  await app.press("id:sftp-upload");
  await app.waitFor("text:已经有“notes.md”了");
  await app.press("role:button >> text:两个都留");
  await app.waitFor(remote("notes 2.md"));
});

test("SFTP：拖到对面的文件夹里就传进去", async () => {
  const app = await gallery("sftp-manager");
  await app.waitFor(row("sftp-remote", "/var/www/shop/uploads"));
  await app.drag(row("sftp-local", "/Users/me/site/deploy.sh"), row("sftp-remote", "/var/www/shop/uploads"));
  await app.waitFor("id:sftp-queue >> text:1 个已完成");
  await doublePress(app, row("sftp-remote", "/var/www/shop/uploads"));
  await app.waitFor(row("sftp-remote", "/var/www/shop/uploads/deploy.sh"));
});

test("SFTP：取消正在传的，不会留下半个文件，能重传", async () => {
  const app = await gallery("sftp-manager");
  await app.waitFor(row("sftp-remote", "/var/www/shop/index.html"));
  await app.press(row("sftp-local", "/Users/me/site/backup.tar.gz"));
  await app.press("id:sftp-upload");
  await app.waitFor("id:sftp-queue >> text:/^1 个正在传/");
  await app.press("label:取消 backup.tar.gz");
  await app.waitFor("text:已取消");
  await app.wait(600);
  expect(app.shows(row("sftp-remote", "/var/www/shop/backup.tar.gz"))).toBe(false);
  await app.press("label:重传 backup.tar.gz");
  await app.waitFor("id:sftp-queue >> text:/^1 个正在传/");
});

test("SFTP：断开后右边写出原因，连上后回到原来的文件夹", async () => {
  const app = await gallery("sftp-manager");
  await app.waitFor(row("sftp-remote", "/var/www/shop/uploads"));
  await doublePress(app, row("sftp-remote", "/var/www/shop/uploads"));
  await app.waitFor(row("sftp-remote", "/var/www/shop/uploads/2026-12"));
  await app.press("id:sftp >> text:断开");
  await app.waitFor("id:sftp >> text:没有连接");
  await app.press("id:sftp >> role:button >> text:连接");
  await app.waitFor(row("sftp-remote", "/var/www/shop/uploads/2026-12"));
});
