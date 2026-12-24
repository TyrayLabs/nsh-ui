import { Text, View } from "nsh";
import { Button, Popover, PopoverDescription, PopoverHeader, PopoverTitle } from "nsh-ui";
import { DemoField } from "./demo-field";
import { type GalleryPage, Row, Section } from "./section";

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
  Content: Popovers,
};
