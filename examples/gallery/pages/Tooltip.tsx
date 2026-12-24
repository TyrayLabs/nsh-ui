import { View } from "nsh";
import { Button, Icon, Kbd, Tooltip } from "nsh-ui";
import { type GalleryPage, Row, Section } from "./section";

function Tooltips() {
  return (
    <View class="gap-8">
      <Section title="默认">
        <Row>
          <Tooltip
            testID="bubble"
            trigger={
              <Button variant="outline" testID="trigger">
                悬停看看
              </Button>
            }
          >
            加入收藏
          </Tooltip>
        </Row>
      </Section>
      <Section title="方向">
        <Row>
          {(["top", "right", "bottom", "left"] as const).map((placement, i) => (
            <Tooltip placement={placement} trigger={<Button variant="outline">{["上", "右", "下", "左"][i]}</Button>}>
              加入收藏
            </Tooltip>
          ))}
        </Row>
      </Section>
      <Section title="带快捷键">
        <Row>
          <Button
            variant="outline"
            size="icon-sm"
            testID="save"
            accessibilityLabel="保存"
            tooltip={
              <Tooltip class="pr-1.5">
                保存
                <Kbd variant="inverted">S</Kbd>
              </Tooltip>
            }
          >
            <Icon name="save" />
          </Button>
        </Row>
      </Section>
      <Section title="禁用的按钮">
        <Row>
          <Tooltip
            trigger={
              <Button variant="outline" disabled testID="disabled">
                导出
              </Button>
            }
          >
            免费版不支持导出，升级后可用。
          </Tooltip>
        </Row>
      </Section>
    </View>
  );
}

export const tooltipPage: GalleryPage = {
  id: "tooltip",
  title: "提示 Tooltip",
  description: "指针停在控件上时，用一句话说明它的作用。",
  Content: Tooltips,
};
