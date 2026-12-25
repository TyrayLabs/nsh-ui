import { Image, signal, Text, View } from "nsh";
import {
  Avatar,
  Badge,
  Button,
  Icon,
  type IconName,
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemFooter,
  ItemGroup,
  ItemHeader,
  ItemMedia,
  ItemSeparator,
  ItemTitle,
  Progress,
} from "tyray-nsh-ui";
import { landscape, portrait } from "./sample";
import { type GalleryPage, Scene, SceneTitle, Section } from "./section";

/** 登录过的设备。 */
function DevicesScene() {
  const devices = signal<[IconName, string, string, boolean][]>([
    ["monitor", "书房的台式电脑", "杭州，现在", true],
    ["phone", "工作手机", "杭州，2 小时前", false],
    ["app-window", "会议室的笔记本", "上海，12 月 18 日", false],
  ]);
  return (
    <Scene class="max-w-lg gap-4 p-6">
      <SceneTitle title="登录过的设备" detail="看到不认识的设备，请退出它并修改密码。" />
      <ItemGroup>
        <Each of={devices()} key={([, name]) => name}>
          {(device) => (
            <Item variant="outline" size="sm">
              <ItemMedia variant="icon">
                <Icon name={device()[0]} />
              </ItemMedia>
              <ItemContent>
                <ItemTitle>{device()[1]}</ItemTitle>
                <ItemDescription>{device()[2]}</ItemDescription>
              </ItemContent>
              <ItemActions>
                {device()[3] ? (
                  <Badge variant="secondary">这台设备</Badge>
                ) : (
                  <Button
                    variant="outline"
                    size="sm"
                    onPress={() => devices.update((all) => all.filter((item) => item[1] !== device()[1]))}
                  >
                    退出登录
                  </Button>
                )}
              </ItemActions>
            </Item>
          )}
        </Each>
      </ItemGroup>
    </Scene>
  );
}

function Items() {
  const opened = signal("还没有");
  return (
    <View class="gap-8">
      <Section title="外观">
        {(
          [
            ["default", "默认"],
            ["outline", "描边"],
            ["muted", "浅色底"],
          ] as const
        ).map(([variant, label]) => (
          <Item variant={variant} testID={`item-${variant}`}>
            <ItemContent>
              <ItemTitle>{label}</ItemTitle>
              <ItemDescription>自动更新已开启，每天检查一次。</ItemDescription>
            </ItemContent>
            <ItemActions>
              <Button variant="outline" size="sm">
                修改
              </Button>
            </ItemActions>
          </Item>
        ))}
      </Section>
      <Section title="大小">
        {(
          [
            ["default", "默认"],
            ["sm", "小"],
            ["xs", "超小"],
          ] as const
        ).map(([size, label]) => (
          <Item variant="outline" size={size} testID={`size-${size}`}>
            <ItemMedia variant="image">
              <Image src={landscape} class="size-full object-cover" />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>{label}</ItemTitle>
              <ItemDescription>北坡观景台，3 月 12 日拍摄</ItemDescription>
            </ItemContent>
          </Item>
        ))}
      </Section>
      <Section title="整条能点击">
        <Item
          variant="outline"
          testID="item-press"
          onPress={() => opened.set("安全设置")}
        >
          <ItemMedia variant="icon">
            <Icon name="shield" />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>安全设置</ItemTitle>
            <ItemDescription>密码、两步验证和登录过的设备</ItemDescription>
          </ItemContent>
          <ItemActions>
            <Icon name="chevron-right" class="tint-muted-foreground" />
          </ItemActions>
        </Item>
        <Text class="text-sm text-muted-foreground">{`打开过：${opened()}`}</Text>
      </Section>
      <Section title="一组">
        <ItemGroup class="gap-0">
          {[
            ["林晓", "设计", "#7d8fa8"],
            ["周远", "开发", "#a58b74"],
            ["陈默", "测试", "#7f9a86"],
          ].map(([name, job, tone], i) => (
            <>
              {i > 0 && <ItemSeparator />}
              <Item>
                <ItemMedia>
                  <Avatar name={name} src={portrait(tone)} accessibilityLabel="" />
                </ItemMedia>
                <ItemContent>
                  <ItemTitle>{name}</ItemTitle>
                  <ItemDescription>{job}</ItemDescription>
                </ItemContent>
                <ItemActions>
                  <Button variant="ghost" size="icon-sm" accessibilityLabel={`移除${name}`}>
                    <Icon name="x" />
                  </Button>
                </ItemActions>
              </Item>
            </>
          ))}
        </ItemGroup>
      </Section>
      <Section title="顶部和底部">
        <Item variant="outline">
          <ItemHeader>
            <Text class="text-xs text-muted-foreground">正在下载</Text>
            <Text class="text-xs text-muted-foreground tabular-nums">62%</Text>
          </ItemHeader>
          <ItemMedia variant="icon">
            <Icon name="download" />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>产品介绍视频.mp4</ItemTitle>
          </ItemContent>
          <ItemFooter>
            <Progress value={62} accessibilityLabel="下载进度" />
          </ItemFooter>
        </Item>
      </Section>
    </View>
  );
}

export const itemPage: GalleryPage = {
  id: "item",
  title: "条目 Item",
  description: "带图标、标题、说明和操作的一条内容。",
  Showcase: DevicesScene,
  Content: Items,
};
