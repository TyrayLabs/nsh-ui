import { signal, Text, View } from "nsh";
import { Pagination } from "nsh-ui";
import { type GalleryPage, Section } from "./section";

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
  Content: Paginations,
};
