import { Image, signal, Text, View } from "nsh";
import {
  Button,
  Icon,
  Sheet,
  SheetBody,
  SheetClose,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  type SheetSide,
  SheetTitle,
} from "tyray-nsh-ui";
import { DemoField } from "./demo-field";
import { landscape } from "./sample";
import { type GalleryPage, Row, Scene, Section } from "./section";

/** 商品页，购物车从右边滑出来。 */
function ShopScene() {
  const count = signal(1);
  return (
    <Scene class="max-w-md">
      <View class="flex-row items-center border-b border-border py-2.5 pr-3 pl-5">
        <Text class="flex-1 text-sm font-semibold text-card-foreground">北坡商店</Text>
        <Sheet
          trigger={
            <Button variant="ghost" iconStart={<Icon name="wallet" />}>
              {`购物车 ${count()}`}
            </Button>
          }
        >
          <SheetHeader>
            <SheetTitle>购物车</SheetTitle>
            <SheetDescription>{count() ? `共 ${count()} 件商品` : "还没有商品"}</SheetDescription>
          </SheetHeader>
          <SheetBody>
            <If when={count() > 0}>
              <View class="flex-row items-center gap-3">
                <Image src={landscape} accessibilityLabel="风景装饰画" class="size-14 rounded-md object-cover" />
                <View class="min-w-0 flex-1">
                  <Text class="text-sm font-medium text-popover-foreground">风景装饰画</Text>
                  <Text class="text-sm text-muted-foreground">{`¥168 × ${count()}`}</Text>
                </View>
                <Button variant="ghost" size="icon-sm" accessibilityLabel="移除一件" onPress={() => count.update((n) => n - 1)}>
                  <Icon name="minus" />
                </Button>
              </View>
            </If>
          </SheetBody>
          <SheetFooter>
            <SheetClose variant="default" disabled={count() === 0}>
              {`去结算 ¥${count() * 168}`}
            </SheetClose>
            <SheetClose>继续逛逛</SheetClose>
          </SheetFooter>
        </Sheet>
      </View>
      <Image src={landscape} accessibilityLabel="风景装饰画的画面" class="h-48 w-full object-cover" />
      <View class="flex-row items-center gap-4 p-5">
        <View class="min-w-0 flex-1 gap-1">
          <Text class="text-base font-semibold text-card-foreground">风景装饰画</Text>
          <Text class="text-sm text-muted-foreground">50 × 70 厘米，含画框</Text>
        </View>
        <Text class="text-base font-semibold text-card-foreground">¥168</Text>
        <Button onPress={() => count.update((n) => n + 1)}>加入购物车</Button>
      </View>
    </Scene>
  );
}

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
  Showcase: ShopScene,
  Content: Sheets,
};
