import type { JSX } from "nsh";
import { signal, Text, View } from "nsh";
import { Button, Chevron, Collapsible, CollapsibleContent, CollapsibleTrigger, Icon } from "tyray-nsh-ui";
import { type GalleryPage, Row, Scene, SceneTitle, Section } from "./section";

/** 结算明细，收起时只看合计。 */
function ReceiptScene() {
  const lines: [string, string][] = [
    ["无线耳机 × 2", "¥598.00"],
    ["运费", "¥12.00"],
    ["新用户优惠", "−¥30.00"],
  ];
  return (
    <Scene class="max-w-sm gap-4 p-6">
      <SceneTitle title="确认订单" detail="12 月 27 日前送到" />
      <Collapsible defaultOpen>
        <CollapsibleTrigger class="justify-between px-0" iconEnd={<Chevron />}>
          费用明细
        </CollapsibleTrigger>
        <CollapsibleContent class="gap-2.5 pt-2">
          {lines.map(([name, price]) => (
            <View class="flex-row justify-between">
              <Text class="text-sm text-muted-foreground">{name}</Text>
              <Text class="text-sm text-card-foreground tabular-nums">{price}</Text>
            </View>
          ))}
        </CollapsibleContent>
      </Collapsible>
      <View class="flex-row items-baseline justify-between border-t border-border pt-4">
        <Text class="text-sm font-medium text-card-foreground">合计</Text>
        <Text class="text-xl font-semibold text-card-foreground tabular-nums">¥580.00</Text>
      </View>
      <Button>提交订单</Button>
    </Scene>
  );
}

function Line(props: { name: string; value: string }) {
  return (
    <View class="flex-row items-center justify-between rounded-md border border-border px-4 py-2">
      <Text class="text-sm text-muted-foreground">{props.name}</Text>
      <Text class="text-sm font-medium text-foreground">{props.value}</Text>
    </View>
  );
}

function File(props: { name: string }) {
  return (
    <Button variant="ghost" size="sm" class="justify-start" iconStart={<Icon name="file" />}>
      {props.name}
    </Button>
  );
}

function Folder(props: { name: string; open?: boolean; children: JSX.Element }) {
  return (
    <Collapsible defaultOpen={props.open}>
      <CollapsibleTrigger
        size="sm"
        class="justify-start"
        iconStart={
          <>
            <Chevron direction="right" />
            <Icon name="folder" />
          </>
        }
      >
        {props.name}
      </CollapsibleTrigger>
      <CollapsibleContent class="ps-5">{props.children}</CollapsibleContent>
    </Collapsible>
  );
}

function Collapsibles() {
  const advanced = signal(false);
  return (
    <View class="gap-8">
      <Section title="基本">
        <Collapsible class="w-80">
          <View class="flex-row items-center justify-between gap-4 pl-4">
            <Text class="text-sm font-semibold text-foreground">订单 4189</Text>
            <CollapsibleTrigger size="icon" testID="order" accessibilityLabel="订单详情">
              <Icon name="chevrons-up-down" />
            </CollapsibleTrigger>
          </View>
          <View class="pt-2">
            <Line name="状态" value="已发货" />
          </View>
          <CollapsibleContent class="gap-2 pt-2" testID="order-details">
            <Line name="收货地址" value="杭州市西湖区文三路 90 号" />
            <Line name="商品" value="无线耳机 × 2" />
          </CollapsibleContent>
        </Collapsible>
      </Section>
      <Section title="箭头">
        <Collapsible defaultOpen class="w-80">
          <CollapsibleTrigger class="justify-between" iconEnd={<Chevron testID="chevron" />} testID="returns">
            退货说明
          </CollapsibleTrigger>
          <CollapsibleContent class="px-2.5 py-2 text-muted-foreground" testID="returns-details">
            签收后 7 天内，商品没有使用过就可以退货。
          </CollapsibleContent>
        </Collapsible>
      </Section>
      <Section title="文件树">
        <View class="w-80">
          <Folder name="src" open>
            <Folder name="components" open>
              <File name="button.tsx" />
              <File name="tabs.tsx" />
            </Folder>
            <Folder name="lib">
              <File name="look.ts" />
            </Folder>
            <File name="index.ts" />
          </Folder>
          <File name="nsh.json" />
        </View>
      </Section>
      <Section title="由应用控制和禁用">
        <Row>
          <Collapsible open={advanced()} onOpenChange={(e) => advanced.set(e.open)}>
            <CollapsibleTrigger variant="outline" class="self-start" testID="advanced">
              {advanced() ? "隐藏高级设置" : "显示高级设置"}
            </CollapsibleTrigger>
            <CollapsibleContent class="pt-2 text-muted-foreground">代理、超时时间和缓存目录。</CollapsibleContent>
          </Collapsible>
          <Collapsible disabled>
            <CollapsibleTrigger variant="outline" iconEnd={<Chevron />} testID="collapsible-disabled">
              没有更多内容
            </CollapsibleTrigger>
          </Collapsible>
        </Row>
      </Section>
    </View>
  );
}

export const collapsiblePage: GalleryPage = {
  id: "collapsible",
  title: "可折叠区域 Collapsible",
  description: "一段可以展开和收起的内容。",
  Showcase: ReceiptScene,
  Content: Collapsibles,
};
