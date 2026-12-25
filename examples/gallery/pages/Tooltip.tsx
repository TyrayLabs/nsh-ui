import { Image, signal, Text, View } from "nsh";
import { Button, Icon, type IconName, Kbd, Separator, Tooltip } from "tyray-nsh-ui";
import { landscape } from "./sample";
import { type GalleryPage, Row, Scene, Section } from "./section";

const tools: [IconName, string, string][][] = [
  [
    ["zoom-in", "放大", "+"],
    ["zoom-out", "缩小", "-"],
    ["maximize", "适合窗口", "0"],
  ],
  [
    ["rotate-ccw", "向左转", "L"],
    ["rotate-cw", "向右转", "R"],
    ["scissors", "裁剪", "C"],
  ],
  [
    ["download", "下载", "D"],
    ["share", "分享", "S"],
  ],
];

/** 看图工具栏，按钮只有图标，名字和快捷键在提示里。 */
function ToolbarScene() {
  const used = signal("把指针停在图标上，看它是做什么的");
  return (
    <Scene class="max-w-lg">
      <View class="flex-row items-center justify-center gap-2 border-b border-border p-2">
        {tools.map((group, i) => (
          <>
            {i > 0 ? <Separator orientation="vertical" class="h-5 self-center" /> : null}
            {group.map(([icon, name, key]) => (
              <Button
                variant="ghost"
                size="icon"
                accessibilityLabel={name}
                onPress={() => used.set(`刚刚按了“${name}”`)}
                tooltip={
                  <Tooltip placement="bottom" class="pr-1.5">
                    {name}
                    <Kbd variant="inverted">{key}</Kbd>
                  </Tooltip>
                }
              >
                <Icon name={icon} />
              </Button>
            ))}
          </>
        ))}
      </View>
      <Image src={landscape} accessibilityLabel="正在查看的照片" class="aspect-video w-full object-cover" />
      <Text class="border-t border-border px-4 py-2.5 text-xs text-muted-foreground">{used()}</Text>
    </Scene>
  );
}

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
  Showcase: ToolbarScene,
  Content: Tooltips,
};
