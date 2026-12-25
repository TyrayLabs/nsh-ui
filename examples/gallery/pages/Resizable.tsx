import { signal, Text, View } from "nsh";
import { ResizablePanel, ResizablePanelGroup } from "tyray-nsh-ui";
import { type GalleryPage, Scene, Section } from "./section";

const pages: [string, string, string][] = [
  ["周会记录", "今天", "发布推迟到周五。安装包由周远负责，更新说明周四下班前写完。"],
  ["读书笔记", "昨天", "好的工具应该让人忘记它的存在，把注意力还给手里的事情。"],
  ["旅行清单", "周一", "身份证、充电器、雨衣、两天的水。离线地图出发前先下载好。"],
];

/** 笔记软件，拖动中间的分隔条调整列表宽度。 */
function NotesScene() {
  const open = signal(0);
  return (
    <Scene class="h-80 max-w-2xl">
      <ResizablePanelGroup withHandle handleAccessibilityLabel="调整笔记列表宽度">
        <ResizablePanel size={220} minSize={160} maxSize={320}>
          <View class="flex-1 gap-1 bg-muted/40 p-2">
            {pages.map(([title, date], i) => (
              <View
                role="button"
                accessibilityLabel={title}
                onPress={() => open.set(i)}
                class={`gap-0.5 rounded-lg border border-transparent px-3 py-2 outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 ${open() === i ? "bg-foreground/10" : "hover:bg-foreground/5"}`}
              >
                <Text class="truncate text-sm font-medium text-card-foreground">{title}</Text>
                <Text class="text-xs text-muted-foreground">{date}</Text>
              </View>
            ))}
          </View>
        </ResizablePanel>
        <ResizablePanel minSize={200}>
          <View class="gap-3 p-6">
            <Text class="text-lg font-semibold text-card-foreground">{pages[open()][0]}</Text>
            <Text class="text-sm text-muted-foreground">{pages[open()][2]}</Text>
          </View>
        </ResizablePanel>
      </ResizablePanelGroup>
    </Scene>
  );
}

function Label(props: { children: string }) {
  return (
    <View class="flex-1 items-center justify-center p-6">
      <Text class="font-semibold text-foreground">{props.children}</Text>
    </View>
  );
}
const frame = "rounded-lg border border-border";

function Resizables() {
  const sidebar = signal(200);
  return (
    <View class="gap-8">
      <Section title="左右两栏">
        <View class="h-48">
          <ResizablePanelGroup testID="horizontal" class={frame} handleAccessibilityLabel="调整侧边栏宽度">
            <ResizablePanel testID="sidebar" size={sidebar()} minSize={120} maxSize={320} onResize={({ size }) => sidebar.set(size)}>
              <Label>侧边栏</Label>
            </ResizablePanel>
            <ResizablePanel>
              <Label>内容</Label>
            </ResizablePanel>
          </ResizablePanelGroup>
        </View>
        <Text class="text-sm text-muted-foreground">{`侧边栏宽 ${Math.round(sidebar())}，在 120 到 320 之间。双击分隔条恢复。`}</Text>
      </Section>
      <Section title="带把手，横竖嵌套">
        <View class="h-64">
          <ResizablePanelGroup withHandle class={frame} handleAccessibilityLabel="调整左栏宽度">
            <ResizablePanel>
              <Label>一</Label>
            </ResizablePanel>
            <ResizablePanel>
              <ResizablePanelGroup testID="nested" orientation="vertical" withHandle handleAccessibilityLabel="调整上栏高度">
                <ResizablePanel testID="upper" size={80} minSize={60}>
                  <Label>二</Label>
                </ResizablePanel>
                <ResizablePanel minSize={60}>
                  <Label>三</Label>
                </ResizablePanel>
              </ResizablePanelGroup>
            </ResizablePanel>
          </ResizablePanelGroup>
        </View>
      </Section>
      <Section title="锁定">
        <View class="h-32">
          <ResizablePanelGroup testID="locked" disabled class={frame} handleAccessibilityLabel="已锁定">
            <ResizablePanel testID="locked-panel" size={240}>
              <Label>固定</Label>
            </ResizablePanel>
            <ResizablePanel>
              <Label>内容</Label>
            </ResizablePanel>
          </ResizablePanelGroup>
        </View>
      </Section>
    </View>
  );
}

export const resizablePage: GalleryPage = {
  id: "resizable",
  title: "可调整面板 Resizable",
  description: "拖动分隔条，或用方向键调整面板大小。",
  Showcase: NotesScene,
  Content: Resizables,
};
