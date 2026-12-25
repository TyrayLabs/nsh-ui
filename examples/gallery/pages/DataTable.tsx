import { signal, Text, View } from "nsh";
import { Button, DataTable, type DataTableColumn, Icon, Input } from "tyray-nsh-ui";
import { type GalleryPage, Scene, SceneTitle, Section } from "./section";

/** 收款记录：搜索、排序、翻页。 */
function PaymentsScene() {
  const word = signal("");
  return (
    <Scene class="max-w-2xl gap-4 p-5">
      <SceneTitle title="收款记录" detail="点列名可以排序。">
        <Button variant="outline" size="sm" iconStart={<Icon name="download" />}>
          导出
        </Button>
      </SceneTitle>
      <Input
        accessibilityLabel="搜索收款"
        placeholder="搜索编号或邮箱"
        value={word()}
        onChange={({ value }) => word.set(value)}
        class="max-w-xs"
      />
      <DataTable accessibilityLabel="收款记录" columns={columns} data={few} filter={word()} pageSize={5} />
    </Scene>
  );
}

interface Payment {
  id: string;
  status: string;
  email: string;
  amount: number;
}
const names = ["lin.xiaoyu", "chen.siyuan", "zhao.emily", "wang.lei", "zhou.jing", "liu.yang", "sun.hao", "he.min"];
const statuses = ["成功", "处理中", "失败"];
const payments = (count: number): Payment[] =>
  Array.from({ length: count }, (_, i) => ({
    id: `P${String(i + 1).padStart(6, "0")}`,
    status: statuses[(i * 7) % 3],
    email: `${names[(i * 5) % names.length]}${i + 1}@example.com`,
    amount: ((i * 7919) % 90000) / 100 + 10,
  }));
const few = payments(23);
const many = payments(100_000);
const money = (value: number) => `¥${value.toFixed(2)}`;

const columns: DataTableColumn<Payment>[] = [
  { key: "id", title: "编号", width: 110, sortable: true },
  {
    key: "status",
    title: "状态",
    width: 100,
    sortable: true,
    sortValue: (row) => statuses.indexOf(row.status),
    renderCell: (cell) => (
      <View class="flex-1 flex-row items-center gap-1.5">
        <Icon
          name={cell.text === "成功" ? "circle-check" : cell.text === "失败" ? "circle-x" : "clock"}
          class={cell.text === "失败" ? "size-3.5 tint-destructive" : "size-3.5 tint-muted-foreground"}
        />
        <Text class="text-sm text-foreground">{cell.text}</Text>
      </View>
    ),
  },
  { key: "email", title: "邮箱", width: 220, grow: 2, sortable: true },
  {
    key: "amount",
    title: "金额",
    width: 110,
    align: "end",
    sortable: true,
    renderCell: (cell) => (
      <View class="flex-1 justify-center">
        <Text class="text-right text-sm font-medium text-foreground tabular-nums">{money(cell.data.amount)}</Text>
      </View>
    ),
  },
];

function DataTables() {
  const filter = signal("");
  const selected = signal<string[]>([]);
  const pressed = signal("");
  return (
    <View class="gap-8">
      <Section title="筛选、排序、多选、翻页">
        <Input
          testID="filter"
          accessibilityLabel="筛选付款"
          placeholder="搜索编号、状态或邮箱"
          value={filter()}
          onChange={({ value }) => filter.set(value)}
          class="max-w-sm"
        />
        <DataTable
          testID="payments"
          accessibilityLabel="付款"
          columns={columns}
          data={few}
          filter={filter()}
          selectable
          defaultSelectedKeys={["P000002"]}
          onSelectedKeysChange={({ selectedKeys }) => selected.set(selectedKeys)}
          onRowPress={({ data }) => pressed.set(data.id)}
          pageSize={8}
        />
        <Text class="text-sm text-muted-foreground">{pressed() ? `按了 ${pressed()}` : "点一行，或按 Tab 后用方向键移动、空格勾选。"}</Text>
      </Section>
      <Section title="十万行，虚拟滚动">
        <DataTable testID="many" accessibilityLabel="全部付款" columns={columns} data={many} selectable class="h-80" />
      </Section>
      <Section title="没有数据">
        <DataTable testID="none" accessibilityLabel="退款" columns={columns} data={[]} pageSize={5} />
      </Section>
      <Section title="由应用控制选中的行">
        <View class="flex-row gap-2">
          <Button testID="pick-first" variant="outline" size="sm" onPress={() => selected.set(["P000001", "P000003"])}>
            选第 1、3 行
          </Button>
          <Button testID="pick-none" variant="ghost" size="sm" onPress={() => selected.set([])}>
            清空
          </Button>
        </View>
        <DataTable
          testID="controlled"
          accessibilityLabel="最近付款"
          columns={columns.slice(0, 3)}
          data={few.slice(0, 4)}
          selectable
          selectedKeys={selected()}
          onSelectedKeysChange={({ selectedKeys }) => selected.set(selectedKeys)}
          pageSize={4}
        />
      </Section>
    </View>
  );
}

export const dataTablePage: GalleryPage = {
  id: "data-table",
  title: "数据表格 DataTable",
  description: "排序、筛选、多选、翻页，数据多也能流畅滚动。",
  Showcase: PaymentsScene,
  Content: DataTables,
};
