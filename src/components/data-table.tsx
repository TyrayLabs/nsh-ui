import type { JSX } from "nsh";
import { computed, effect, fontScale, keymap, signal, split, Text, View } from "nsh";
import {
  DataTable as BaseDataTable,
  type DataTableCell as BaseDataTableCell,
  type DataTableColumn as BaseDataTableColumn,
  type DataTablePress,
  type DataTableProps as BaseDataTableProps,
  type DataTableSort,
} from "nsh/base";
import { Button } from "./button";
import { Checkbox } from "./checkbox";
import { Icon } from "./icon";

export interface DataTableCell<T> extends BaseDataTableCell {
  /** 这一行的数据。 */
  data: T;
}

export interface DataTableColumn<T = any> extends Omit<BaseDataTableColumn, "renderCell"> {
  /** 自己画单元格，例如徽章、按钮。不写就显示文字。 */
  renderCell?: (cell: DataTableCell<T>) => JSX.Element;
  /** 排序时用什么值比较，默认用单元格的值。中文要按拼音排时，在这里返回拼音。 */
  sortValue?: (row: T) => string | number | null;
}

export interface DataTableProps<T = any>
  extends Omit<
    BaseDataTableProps<T>,
    "columns" | "data" | "dataStart" | "rowCount" | "rowClasses" | "cellClasses" | "rowHeight" | "headerHeight" | "onRowPress" | "onRowActivate"
  > {
  /** 列。没写 `grow` 的列平分剩下的宽度。 */
  columns: DataTableColumn<T>[];
  /** 全部数据。排序、筛选、翻页都由表格完成，只有看得见的行会画出来。 */
  data: T[];
  /** 每一行的唯一标识，默认取 `id`。 */
  rowKey?: (row: T) => string;
  /** 只显示符合的行：写文字时，任意一列包含它就算符合（不分大小写）；也可以写函数。 */
  filter?: string | ((row: T) => boolean);
  /** 当前排序。不写时表格自己保存。 */
  sort?: DataTableSort;
  /** 最左边显示复选框，可以选多行，默认不显示。 */
  selectable?: boolean;
  /** 选中的行。不写时表格自己保存。 */
  selectedKeys?: string[];
  /** 一开始选中的行。 */
  defaultSelectedKeys?: string[];
  onSelectedKeysChange?: (event: { selectedKeys: string[] }) => void;
  /** 每页行数，下方出现翻页按钮，表格高度正好放下一页。不写就在表格里滚动，这时要用 `class` 给高度。 */
  pageSize?: number;
  /** 一行被按下，`data` 是这一行的数据。 */
  onRowPress?: (event: DataTablePress & { data: T }) => void;
  /** 键盘移到一行后按了回车。 */
  onRowActivate?: (event: { row: number; data: T }) => void;
}

const SELECT = "__select";
/** 交给原生表格的行数：看得见的行，前后再各留这么多。 */
const SPARE = 100;

/** 数据表格：排序、筛选、多选、翻页或虚拟滚动，几十万行也不卡。 */
export function DataTable<T = any>(props: DataTableProps<T>) {
  const [own, rest] = split(props, [
    "columns", "data", "rowKey", "filter", "sort", "onSortChange", "selectable", "selectedKeys", "defaultSelectedKeys",
    "onSelectedKeysChange", "pageSize", "onRowPress", "onRowActivate", "onVisibleRowsChange", "onSelectionChange",
    "classes", "class", "style", "testID", "empty",
  ]);
  const keyOf = (row: T) => (own.rowKey ? own.rowKey(row) : String((row as { id: unknown }).id));
  const field = (row: T, key: string) => (row as Record<string, unknown>)[key];

  // 筛选和排序
  const ownSort = signal<DataTableSort | undefined>(undefined);
  const sort = () => ("sort" in props ? own.sort : ownSort());
  const searchable = computed(() =>
    own.data.map((row) => own.columns.map((c) => (c.hidden ? "" : String(field(row, c.key) ?? ""))).join("\n").toLowerCase()),
  );
  const matching = computed(() => {
    const filter = own.filter;
    if (!filter) return own.data;
    if (typeof filter === "function") return own.data.filter(filter);
    const text = filter.toLowerCase();
    const all = searchable();
    return own.data.filter((_, i) => all[i].includes(text));
  });
  const sorted = computed(() => {
    const by = sort();
    if (!by) return matching();
    const valueOf = own.columns.find((c) => c.key === by.key)?.sortValue ?? ((row: T) => field(row, by.key));
    return sortRows(matching(), valueOf, by.direction === "descending");
  });

  // 翻页
  const wanted = signal(0);
  effect(() => {
    void [own.filter, sort()]; // 换了筛选或排序，回到第一页
    wanted.set(0);
  });
  const pages = () => (own.pageSize ? Math.max(1, Math.ceil(sorted().length / own.pageSize)) : 1);
  const page = () => Math.min(wanted(), pages() - 1);
  const shown = computed(() => {
    const size = own.pageSize;
    return size ? sorted().slice(page() * size, (page() + 1) * size) : sorted();
  });

  // 多选
  const ownKeys = signal(own.defaultSelectedKeys ?? []);
  const selectedKeys = () => ("selectedKeys" in props ? (own.selectedKeys ?? []) : ownKeys());
  const checked = computed(() => new Set(selectedKeys()));
  const setChecked = (keys: Set<string>) => {
    const next = [...keys];
    ownKeys.set(next);
    own.onSelectedKeysChange?.({ selectedKeys: next });
  };
  const toggle = (row: T) => {
    const keys = new Set(checked());
    if (!keys.delete(keyOf(row))) keys.add(keyOf(row));
    setChecked(keys);
  };
  const toggleAll = (on: boolean) => {
    const keys = new Set(checked());
    for (const row of shown()) on ? keys.add(keyOf(row)) : keys.delete(keyOf(row));
    setChecked(keys);
  };
  const checkedShown = computed(() => shown().reduce((n, row) => n + (checked().has(keyOf(row)) ? 1 : 0), 0));
  const allChecked = () => shown().length > 0 && checkedShown() === shown().length;

  // 键盘：方向键移动当前行，空格勾选它
  const cursor = signal<number | undefined>(undefined);
  const byKeyboard = signal(false);
  const focusInside = signal(false);
  effect(() => {
    const row = cursor();
    if (!own.selectable || !focusInside() || row === undefined) return;
    keymap.bind("space", () => shown()[row] && toggle(shown()[row]), { when: "notEditing", forFocus: true, overFocused: true });
  });

  // 只把看得见的一段交给原生表格
  const start = signal(0);
  const visible = signal(0);
  const held = computed(() => shown().slice(start(), start() + visible() + SPARE * 2));
  const rowClasses = () =>
    held().map((row, i) =>
      [
        own.selectable && checked().has(keyOf(row)) ? "bg-muted" : "",
        start() + i === shown().length - 1 && own.pageSize ? "border-b-0" : "",
      ].join(" "),
    );

  const columns = computed(() => {
    const drawn = own.columns.map(({ renderCell, sortValue: _, ...column }): BaseDataTableColumn => ({
      grow: 1,
      ...column,
      renderCell: renderCell && ((cell) => <If when={shown()[cell.row]}>{(row) => renderCell({ ...cell, data: row() })}</If>),
    }));
    if (!own.selectable) return drawn;
    const box: BaseDataTableColumn = {
      key: SELECT,
      title: " ",
      width: 32,
      fixed: true,
      selectable: false,
      resizable: false,
      movable: false,
      renderCell: (cell) => {
        const row = shown()[cell.row];
        if (!row) return null;
        return (
          <Check
            label={`选择第 ${cell.row + 1} 行`}
            checked={checked().has(keyOf(row))}
            onChange={() => toggle(shown()[cell.row])}
          />
        );
      },
    };
    return [box, ...drawn];
  });

  const headerHeight = () => 40 * fontScale();
  const rowHeight = () => 37 * fontScale();
  const pageHeight = () =>
    shown().length ? headerHeight() + rowHeight() * Math.min(sorted().length, own.pageSize ?? 0) + 2 : headerHeight() + 98;

  return (
    <View testID={own.testID} class={`w-full gap-4 ${own.class ?? ""}`} style={own.style}>
      <View
        class={`relative overflow-hidden rounded-md border border-border ${own.pageSize ? "" : "flex-1"}`}
        style={own.pageSize ? { height: pageHeight() } : undefined}
      >
        <BaseDataTable
          columnSelectable={false}
          resizableColumns
          movableColumns={false}
          loopSelection={false}
          {...rest}
          class="flex-1"
          columns={columns()}
          data={held()}
          dataStart={start()}
          rowCount={shown().length}
          rowClasses={rowClasses()}
          rowHeight={rowHeight()}
          headerHeight={headerHeight()}
          sort={sort()}
          onSortChange={(event) => {
            ownSort.set(event.sort ?? undefined);
            own.onSortChange?.(event);
          }}
          onVisibleRowsChange={(event) => {
            const { start: first, end } = event.range;
            if (first < start() || end > start() + held().length || visible() === 0) {
              visible.set(end - first);
              start.set(Math.max(0, first - SPARE));
            }
            own.onVisibleRowsChange?.(event);
          }}
          onSelectionChange={(event) => {
            cursor.set(event.selection?.column == null ? (event.selection?.row ?? undefined) : undefined);
            byKeyboard.set(true);
            own.onSelectionChange?.(event);
          }}
          onRowPress={(event) => {
            byKeyboard.set(false);
            own.onRowPress?.({ ...event, data: shown()[event.row] });
          }}
          onRowActivate={(event) => own.onRowActivate?.({ ...event, data: shown()[event.row] })}
          onFocusIn={() => focusInside.set(true)}
          onFocusOut={() => focusInside.set(false)}
          empty={
            own.empty ?? (
              <View class="flex-1 items-center justify-center">
                <Text class="text-sm text-muted-foreground">没有结果</Text>
              </View>
            )
          }
          classes={{
            header: "border-b border-border",
            headerCell: "px-2 text-sm font-medium text-foreground",
            headerContent: "gap-1",
            sortIndicator: "rounded-md text-foreground hover:bg-muted",
            sortAscending: "opacity-40 selected:opacity-100",
            sortDescending: "opacity-40 selected:opacity-100",
            resizeHandle: "bg-transparent group-hover:bg-ring",
            moveIndicator: "bg-ring",
            row: "border-b border-border text-foreground",
            rowOdd: "bg-muted/50",
            rowHover: "bg-muted/50",
            rowSelected: byKeyboard() ? "shadow-[inset_0_2px_0_var(--ring),inset_0_-2px_0_var(--ring)]" : "",
            cell: "px-2",
            cellSelected: "inset-ring-2 inset-ring-ring/50",
            rowHeader: "text-muted-foreground",
            selectionFill: "bg-primary/10",
            selectionOutline: "border border-ring",
            fixedEdge: own.columns.some((c) => c.fixed) ? "bg-border" : "",
            ...own.classes,
          }}
        />
        <If when={own.selectable}>
          <View class="absolute top-0 left-0 w-8 ps-2" style={{ height: headerHeight() }}>
            <Check
              label="全选"
              focusable
              checked={allChecked()}
              indeterminate={checkedShown() > 0 && !allChecked()}
              onChange={() => toggleAll(!allChecked())}
            />
          </View>
        </If>
      </View>
      <If when={own.pageSize}>
        <View class="flex-row flex-wrap items-center gap-2">
          <Text class="grow text-sm text-muted-foreground">
            {own.selectable ? `已选 ${checked().size} 行，共 ${sorted().length} 行` : `共 ${sorted().length} 行`}
          </Text>
          <View class="flex-row items-center gap-2">
            <Text class="pr-2 text-sm font-medium text-foreground">{`第 ${page() + 1} 页，共 ${pages()} 页`}</Text>
            <Button variant="outline" size="sm" disabled={page() === 0} onPress={() => wanted.set(page() - 1)}>
              上一页
            </Button>
            <Button variant="outline" size="sm" disabled={page() >= pages() - 1} onPress={() => wanted.set(page() + 1)}>
              下一页
            </Button>
          </View>
        </View>
      </If>
    </View>
  );
}

/**
 * 按值排序，不改原数组：数字比大小，文字按字符编码比（不分大小写），空值总在最后，相同的保持原来的先后。
 * 只比较不同的值，再按名次排：比较函数调用太多次会超出应用一次能运行的时间。
 */
function sortRows<T>(rows: T[], valueOf: (row: T) => unknown, descending: boolean): T[] {
  const values = rows.map(valueOf);
  const numeric = values.every((value) => value == null || typeof value === "number");
  const keys = values.map((value) => (value == null ? null : numeric ? (value as number) : String(value).toLowerCase()));
  const distinct = [...new Set(keys)].filter((key) => key !== null);
  const sorted = numeric ? [...Float64Array.from(distinct as number[]).sort()] : distinct.sort();
  const rank = new Map(sorted.map((key, i) => [key as string | number, descending ? sorted.length - i : i]));
  const order = Float64Array.from(keys, (key, i) => (key === null ? sorted.length + 1 : rank.get(key)!) * rows.length + i).sort();
  return Array.from(order, (place) => rows[place % rows.length]);
}

/** 表格里的复选框。行里的不单独占 Tab，用空格勾选当前行。 */
function Check(props: { label: string; checked: boolean; indeterminate?: boolean; focusable?: boolean; onChange: () => void }) {
  return (
    <View class="flex-1 items-start justify-center">
      <Checkbox
        accessibilityLabel={props.label}
        focusable={props.focusable ?? false}
        checked={props.checked}
        indeterminate={props.indeterminate}
        onChange={props.onChange}
      />
    </View>
  );
}
