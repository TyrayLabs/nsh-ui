import { Text, View } from "nsh";
import { Button, Sheet, SheetBody, SheetClose, SheetDescription, SheetFooter, SheetHeader, type SheetSide, SheetTitle } from "nsh-ui";
import { DemoField } from "./demo-field";
import { type GalleryPage, Row, Section } from "./section";

const sides: [SheetSide, string][] = [
  ["top", "上"],
  ["right", "右"],
  ["bottom", "下"],
  ["left", "左"],
];

const log = Array.from({ length: 24 }, (_, i) => `3 月 ${24 - i} 日，修复了 ${(i % 5) + 2} 个问题，改进了搜索和同步的速度。`);

function Sheets() {
  return (
    <View class="gap-8">
      <Section title="四个方向">
        <Row>
          {sides.map(([side, label]) => (
            <Sheet
              side={side}
              trigger={
                <Button variant="outline" testID={`open-${side}`}>
                  {label}
                </Button>
              }
            >
              <SheetHeader>
                <SheetTitle>编辑资料</SheetTitle>
                <SheetDescription>修改你的个人资料，完成后点保存。</SheetDescription>
              </SheetHeader>
              <SheetBody>
                <DemoField label="姓名" value="陈小雨" />
                <DemoField label="用户名" value="xiaoyu" />
              </SheetBody>
              <SheetFooter>
                <SheetClose variant="default" testID="save">
                  保存
                </SheetClose>
                <SheetClose>取消</SheetClose>
              </SheetFooter>
            </Sheet>
          ))}
        </Row>
      </Section>
      <Section title="内容过长">
        <Row>
          <Sheet trigger={<Button variant="outline" testID="open-long">更新记录</Button>}>
            <SheetHeader>
              <SheetTitle>更新记录</SheetTitle>
              <SheetDescription>最近一个月的变化。</SheetDescription>
            </SheetHeader>
            <SheetBody>
              {log.map((line) => (
                <Text class="text-sm text-popover-foreground">{line}</Text>
              ))}
            </SheetBody>
            <SheetFooter>
              <SheetClose>关闭</SheetClose>
            </SheetFooter>
          </Sheet>
        </Row>
      </Section>
      <Section title="不显示关闭按钮">
        <Row>
          <Sheet showCloseButton={false} trigger={<Button variant="outline">打开</Button>}>
            <SheetHeader>
              <SheetTitle>键盘快捷键</SheetTitle>
              <SheetDescription>点外面或按 Esc 关闭。</SheetDescription>
            </SheetHeader>
          </Sheet>
        </Row>
      </Section>
    </View>
  );
}

export const sheetPage: GalleryPage = {
  id: "sheet",
  title: "侧边面板 Sheet",
  description: "从屏幕一边滑出的面板，放和当前页面有关的内容。",
  Content: Sheets,
};
