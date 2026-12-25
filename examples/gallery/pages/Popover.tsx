import { signal, Text, View } from "nsh";
import { Badge, Button, Checkbox, Icon, Label, Popover, PopoverDescription, PopoverHeader, PopoverTitle } from "tyray-nsh-ui";
import { DemoField } from "./demo-field";
import { type GalleryPage, Row, Scene, SceneTitle, Section } from "./section";

const issues: [string, string][] = [
  ["登录页在小屏幕上错位", "进行中"],
  ["导出的表格少一列", "待处理"],
  ["深色模式下图标看不清", "已完成"],
  ["搜索结果排序不对", "进行中"],
];
const kinds = ["待处理", "进行中", "已完成"];

/** 问题列表，在弹出框里选要看哪些状态。 */
function FilterScene() {
  const shown = signal(["待处理", "进行中"]);
  return (
    <Scene class="max-w-md">
      <View class="px-5 py-4">
        <SceneTitle title="问题" detail={`显示 ${issues.filter(([, kind]) => shown().includes(kind)).length} 条，共 4 条`}>
          <Popover
            align="end"
            popupClass="w-44"
            trigger={
              <Button variant="outline" size="sm" iconStart={<Icon name="list-filter" />}>
                筛选
              </Button>
            }
          >
            <PopoverTitle>状态</PopoverTitle>
            {kinds.map((kind) => (
              <Label>
                <Checkbox
                  checked={shown().includes(kind)}
                  onChange={({ checked }) =>
                    shown.update((all) => (checked ? [...all, kind] : all.filter((item) => item !== kind)))
                  }
                />
                {kind}
              </Label>
            ))}
          </Popover>
        </SceneTitle>
      </View>
      <Each of={issues.filter(([, kind]) => shown().includes(kind))} key={([title]) => title}>
        {(issue) => (
          <View class="flex-row items-center gap-3 border-t border-border px-5 py-3">
            <Text class="min-w-0 flex-1 text-sm text-card-foreground">{issue()[0]}</Text>
            <Badge variant={issue()[1] === "进行中" ? "secondary" : "outline"}>{issue()[1]}</Badge>
          </View>
        )}
      </Each>
    </Scene>
  );
}

function Popovers() {
  return (
    <View class="gap-8">
      <Section title="默认">
        <Row>
          <Popover
            align="start"
            testID="basic"
            trigger={
              <Button variant="outline" testID="open-basic">
                打开
              </Button>
            }
          >
            <PopoverHeader>
              <PopoverTitle>存储空间</PopoverTitle>
              <PopoverDescription>已用 8.2 GB，共 15 GB。清空回收站可以腾出 1.4 GB。</PopoverDescription>
            </PopoverHeader>
          </Popover>
        </Row>
      </Section>
      <Section title="表单">
        <Row>
          <Popover
            align="start"
            popupClass="w-64"
            trigger={
              <Button variant="outline" testID="open-form">
                尺寸
              </Button>
            }
          >
            <PopoverHeader>
              <PopoverTitle>尺寸</PopoverTitle>
              <PopoverDescription>设置图层的宽和高。</PopoverDescription>
            </PopoverHeader>
            <DemoField label="宽" value="100%" testID="width" />
            <DemoField label="高" value="25px" />
          </Popover>
        </Row>
      </Section>
      <Section title="对齐">
        <Row>
          {(["start", "center", "end"] as const).map((align, i) => (
            <Popover align={align} popupClass="w-40" trigger={<Button variant="outline">{["左对齐", "居中", "右对齐"][i]}</Button>}>
              <Text>{["左边和按钮对齐", "和按钮居中对齐", "右边和按钮对齐"][i]}</Text>
            </Popover>
          ))}
        </Row>
      </Section>
      <Section title="方向">
        <Row>
          {(["top", "right", "bottom", "left"] as const).map((placement, i) => (
            <Popover placement={placement} popupClass="w-40" trigger={<Button variant="outline">{["上", "右", "下", "左"][i]}</Button>}>
              放不下时会换到对面。
            </Popover>
          ))}
        </Row>
      </Section>
    </View>
  );
}

export const popoverPage: GalleryPage = {
  id: "popover",
  title: "弹出框 Popover",
  description: "按下按钮后，在旁边显示一小块内容。",
  Showcase: FilterScene,
  Content: Popovers,
};
