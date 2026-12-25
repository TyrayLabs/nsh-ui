import { signal, Text, View } from "nsh";
import { Badge, FileTree, type FileMark, type FileNode, Input } from "tyray-nsh-ui";
import { Disk, project, server } from "./files/disk";
import { type GalleryPage, Scene, Section } from "./section";

const parentOf = (path: string) => path.slice(0, path.lastIndexOf("/")) || "/";
const changed: Record<string, FileMark> = {
  "/src/components/file-tree.tsx": { text: "A", label: "新增" },
  "/src/components/chart.tsx": { text: "M", label: "已修改" },
  "/README.md": { text: "M", label: "已修改" },
  "/scripts/seed.sql": { text: "!", label: "有冲突", tone: "destructive" },
};

/** 编辑器的侧边栏：改名、新建、删除、拖动都是真的。 */
function Showcase() {
  const disk = new Disk(project(), 0);
  const items = signal(disk.tree());
  const word = signal("");
  const opened = signal<string>();
  const refresh = async (work: Promise<unknown>) => {
    await work;
    items.set(disk.tree());
  };
  return (
    <Scene class="max-w-2xl flex-row">
      <View class="h-112 w-64 shrink-0 border-r border-border bg-muted/30 max-sm:w-full max-sm:border-r-0">
        <View class="gap-2 border-b border-border p-2">
          <View class="flex-row items-center gap-2 px-1">
            <Text class="flex-1 text-xs font-medium text-muted-foreground">我的项目</Text>
            <Badge variant="secondary">4 处改动</Badge>
          </View>
          <Input accessibilityLabel="查找文件" placeholder="查找文件" value={word()} onChange={(event) => word.set(event.value)} class="min-h-7" />
        </View>
        <FileTree
          testID="editor"
          class="flex-1"
          accessibilityLabel="项目文件"
          items={items()}
          defaultExpanded={["/src", "/src/components", "/scripts"]}
          filter={word()}
          mark={(node) => changed[node.path]}
          onOpen={(node) => opened.set(node.path)}
          onRename={(node, name) => refresh(disk.rename(node.path, `${parentOf(node.path) === "/" ? "" : parentOf(node.path)}/${name}`))}
          onDelete={(node) => refresh(disk.remove([node.path]))}
          onMove={(node, folder) => refresh(disk.rename(node.path, `${folder.path}/${node.name}`))}
          onCreate={(folder, name, kind) => refresh(kind === "folder" ? disk.makeFolder(`${folder.path}/${name}`) : Promise.resolve(disk.write(`${folder.path}/${name}`, 0)))}
        />
      </View>
      <View class="flex-1 items-center justify-center gap-1 p-6 max-sm:hidden">
        <Text class="text-center text-sm font-medium text-foreground">{opened() ?? "双击一个文件"}</Text>
        <Text class="text-center text-sm text-muted-foreground">{opened() ? "已打开" : "也可以按右键改名、新建，或者拖到别的文件夹里"}</Text>
      </View>
    </Scene>
  );
}

function Content() {
  const disk = new Disk(server(), 900);
  disk.locked.add("/root");
  const root: FileNode[] = [{ path: "/", name: "web-01", kind: "folder" }];
  const picked = signal("还没有选");
  return (
    <View class="gap-8">
      <Section title="展开时才加载">
        <FileTree testID="lazy" items={root} load={(folder) => disk.list(folder.path)} defaultExpanded={["/"]} class="h-72 w-full max-w-sm rounded-lg border border-border" />
        <Text class="text-sm text-muted-foreground">文件夹第一次展开时才去取内容。root 没有权限，展开后会写出原因，点一下重试。</Text>
      </Section>
      <Section title="只显示文件夹，不画竖线">
        <FileTree
          testID="folders"
          items={new Disk(server(), 0).tree()}
          foldersOnly
          guides={false}
          defaultExpanded={["/var", "/var/www"]}
          onSelectedChange={({ selected }) => picked.set(selected)}
          class="h-64 w-full max-w-sm rounded-lg border border-border"
        />
        <Text class="text-sm text-muted-foreground">{`选中：${picked()}`}</Text>
      </Section>
    </View>
  );
}

export const fileTreePage: GalleryPage = {
  id: "file-tree",
  title: "文件树 FileTree",
  description: "一层一层的文件和文件夹。能改名、新建、拖动，也能展开时才加载。",
  Showcase,
  Content,
};
