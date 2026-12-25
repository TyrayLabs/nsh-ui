import { signal, Text, View } from "nsh";
import { Badge, Pagination } from "tyray-nsh-ui";
import { type GalleryPage, Scene, SceneTitle, Section } from "./section";

const buyers = ["林晓", "周远", "陈默", "赵一鸣", "何苗"];

/** 订单列表，翻页后换一批订单。 */
function OrdersScene() {
  const current = signal(2);
  const orders = () =>
    [0, 1, 2, 3].map((i) => {
      const n = (current() - 1) * 4 + i;
      return { id: `${4190 - n}`, buyer: buyers[n % 5], price: `¥${((n * 137) % 900) + 99}.00`, sent: n % 3 !== 0 };
    });
  return (
    <Scene class="max-w-lg">
      <View class="px-6 py-5">
        <SceneTitle title="订单" detail="共 48 笔，按时间倒序" />
      </View>
      <Each of={orders()} key={(_, i) => i}>
        {(order) => (
          <View class="flex-row items-center gap-4 border-t border-border px-6 py-3">
            <Text class="w-14 text-sm font-medium text-card-foreground tabular-nums">{order().id}</Text>
            <Text class="flex-1 text-sm text-muted-foreground">{order().buyer}</Text>
            <Badge variant={order().sent ? "secondary" : "outline"}>{order().sent ? "已发货" : "待发货"}</Badge>
            <Text class="w-20 text-right text-sm text-card-foreground tabular-nums">{order().price}</Text>
          </View>
        )}
      </Each>
      <View class="border-t border-border py-3">
        <Pagination
          page={current()}
          totalPages={12}
          visiblePages={5}
          accessibilityLabel="订单分页"
          onChange={(e) => current.set(e.page)}
        />
      </View>
    </Scene>
  );
}

function Paginations() {
  const page = signal(6);
  const rows = signal(1);
  return (
    <View class="gap-8">
      <Section title="基本">
        <Pagination totalPages={3} defaultPage={2} accessibilityLabel="搜索结果" testID="basic" />
      </Section>
      <Section title="页数很多">
        <Pagination
          page={page()}
          totalPages={20}
          visiblePages={7}
          accessibilityLabel="订单"
          testID="many"
          onChange={(e) => page.set(e.page)}
        />
        <Text class="self-center text-sm text-muted-foreground">{`由应用控制，当前是第 ${page()} 页。`}</Text>
      </Section>
      <Section title="只有前后两个按钮">
        <Pagination
          compact
          page={rows()}
          totalPages={12}
          accessibilityLabel="表格"
          testID="compact"
          onChange={(e) => rows.set(e.page)}
        >
          <Text class="px-2 text-sm text-foreground">{`${rows()} / 12`}</Text>
        </Pagination>
      </Section>
      <Section title="禁用">
        <Pagination totalPages={3} defaultPage={2} disabled testID="pagination-disabled" />
      </Section>
    </View>
  );
}

export const paginationPage: GalleryPage = {
  id: "pagination",
  title: "分页 Pagination",
  description: "在一组结果的各页之间移动。",
  Showcase: OrdersScene,
  Content: Paginations,
};
