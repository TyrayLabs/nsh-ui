import { signal, Text, View } from "nsh";
import { ResizablePanel, ResizablePanelGroup } from "nsh-ui";
import { type GalleryPage, Section } from "./section";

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
  Content: Resizables,
};
