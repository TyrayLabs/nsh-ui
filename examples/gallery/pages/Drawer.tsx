import { signal, Text, View } from "nsh";
import {
  Button,
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  Icon,
  Progress,
} from "tyray-nsh-ui";
import { type GalleryPage, Row, Scene, SceneTitle, Section } from "./section";

/** 今天的运动量，目标在底部面板里调整。 */
function ActivityScene() {
  const goal = signal(400);
  const burned = 280;
  return (
    <Scene class="max-w-sm gap-6 p-6">
      <SceneTitle title="今天的运动" detail="12 月 25 日，星期五" />
      <View class="gap-3">
        <View class="flex-row items-baseline gap-2">
          <Text class="text-4xl font-semibold tracking-tight text-card-foreground tabular-nums">{burned}</Text>
          <Text class="text-sm text-muted-foreground">{`/ ${goal()} 千卡`}</Text>
        </View>
        <Progress value={Math.min(100, (burned / goal()) * 100)} accessibilityLabel="今天的进度" />
        <Text class="text-sm text-muted-foreground">
          {goal() > burned ? `再走 ${Math.round((goal() - burned) / 4)} 分钟就能完成` : "今天的目标已经完成"}
        </Text>
      </View>
      <View>
        <Drawer trigger={<Button variant="outline">调整目标</Button>}>
          <View class="mx-auto w-full max-w-sm">
            <DrawerHeader>
              <DrawerTitle>每天消耗多少</DrawerTitle>
              <DrawerDescription>一般建议 300 到 500 千卡。</DrawerDescription>
            </DrawerHeader>
            <View class="flex-row items-center justify-center gap-6 p-4">
              <Button
                variant="outline"
                size="icon"
                class="rounded-full"
                accessibilityLabel="少 20"
                disabled={goal() <= 100}
                onPress={() => goal.update((n) => n - 20)}
              >
                <Icon name="minus" />
              </Button>
              <Text class="w-32 text-center text-4xl font-semibold text-foreground tabular-nums">{goal()}</Text>
              <Button
                variant="outline"
                size="icon"
                class="rounded-full"
                accessibilityLabel="多 20"
                onPress={() => goal.update((n) => n + 20)}
              >
                <Icon name="plus" />
              </Button>
            </View>
            <DrawerFooter>
              <DrawerClose variant="default">完成</DrawerClose>
            </DrawerFooter>
          </View>
        </Drawer>
      </View>
    </Scene>
  );
}

const guide = [
  "在客厅选一个离插座近、远离金属柜的位置，把路由器平放。",
  "接上电源，等指示灯变成白色，大约需要一分钟。",
  "用网线连接光猫和路由器的蓝色接口。",
  "在手机上打开 Wi-Fi，连接名字以 Home 开头的网络。",
  "按提示设置网络名称和密码，密码至少 8 位。",
  "设置完成后路由器会重启一次，指示灯变白后就能上网。",
  "如果指示灯一直是橙色，请检查网线是否插紧，或重启光猫。",
  "房间较大时，可以再加一台路由器组成一个网络，信号会更稳定。",
];

function Drawers() {
  const goal = signal(350);
  const full = signal(false);
  return (
    <View class="gap-8">
      <Section title="默认">
        <Row>
          <Drawer
            trigger={
              <Button variant="outline" testID="open-goal">
                设置目标
              </Button>
            }
          >
            <View class="mx-auto w-full max-w-sm">
              <DrawerHeader>
                <DrawerTitle>每日目标</DrawerTitle>
                <DrawerDescription>设置每天要消耗的热量。</DrawerDescription>
              </DrawerHeader>
              <View class="flex-row items-center justify-center gap-6 p-4">
                <Button variant="outline" size="icon" class="rounded-full" accessibilityLabel="减少 10" onPress={() => goal.update((n) => n - 10)}>
                  <Icon name="minus" />
                </Button>
                <View class="w-32 items-center">
                  <Text class="text-6xl font-bold text-foreground tabular-nums">{goal()}</Text>
                  <Text class="text-xs text-muted-foreground">千卡 / 天</Text>
                </View>
                <Button variant="outline" size="icon" class="rounded-full" accessibilityLabel="增加 10" onPress={() => goal.update((n) => n + 10)}>
                  <Icon name="plus" />
                </Button>
              </View>
              <DrawerFooter>
                <DrawerClose variant="default" testID="submit">
                  保存
                </DrawerClose>
                <DrawerClose>取消</DrawerClose>
              </DrawerFooter>
            </View>
          </Drawer>
        </Row>
      </Section>
      <Section title="内容过长">
        <Row>
          <Drawer trigger={<Button variant="outline">安装说明</Button>}>
            <DrawerHeader>
              <DrawerTitle>安装说明</DrawerTitle>
              <DrawerDescription>大约需要五分钟。</DrawerDescription>
            </DrawerHeader>
            <DrawerBody class="py-4">
              {[...guide, ...guide.map((step) => `（第二台）${step}`)].map((step, i) => (
                <Text class="text-sm text-popover-foreground">{`${i + 1}. ${step}`}</Text>
              ))}
            </DrawerBody>
            <DrawerFooter>
              <DrawerClose>知道了</DrawerClose>
            </DrawerFooter>
          </Drawer>
        </Row>
      </Section>
      <Section title="停在几个高度">
        <Row>
          <Drawer
            detents={["medium", "large"]}
            onDetentChange={(e) => full.set(e.detent === "large")}
            trigger={
              <Button variant="outline" testID="open-detents">
                拖动把手调整高度
              </Button>
            }
          >
            <DrawerHeader>
              <DrawerTitle>附近的咖啡馆</DrawerTitle>
              <DrawerDescription>{full() ? "已展开到最高，往下拖收起。" : "往上拖看更多，往下拖到底关闭。"}</DrawerDescription>
            </DrawerHeader>
            <DrawerBody class="pt-4">
              {["山间咖啡，步行 3 分钟", "街角烘焙，步行 5 分钟", "慢读书店，步行 8 分钟", "河岸咖啡，步行 12 分钟"].map((place) => (
                <Text class="text-sm text-popover-foreground">{place}</Text>
              ))}
            </DrawerBody>
          </Drawer>
        </Row>
      </Section>
      <Section title="不显示把手">
        <Row>
          <Drawer showSwipeHandle={false} trigger={<Button variant="outline">打开</Button>}>
            <DrawerHeader>
              <DrawerTitle>已加入稍后阅读</DrawerTitle>
              <DrawerDescription>可以在侧边栏的“稍后阅读”里找到这篇文章。</DrawerDescription>
            </DrawerHeader>
            <DrawerFooter class="pt-4">
              <DrawerClose>好</DrawerClose>
            </DrawerFooter>
          </Drawer>
        </Row>
      </Section>
    </View>
  );
}

export const drawerPage: GalleryPage = {
  id: "drawer",
  title: "底部面板 Drawer",
  description: "从底部滑出的面板，往下拖就关闭。",
  Showcase: ActivityScene,
  Content: Drawers,
};
