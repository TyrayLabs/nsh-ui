import { Scroll, split } from "nsh";
import {
  Table as BaseTable,
  TableBody as BaseTableBody,
  TableCaption as BaseTableCaption,
  TableCell as BaseTableCell,
  TableFooter as BaseTableFooter,
  TableHead as BaseTableHead,
  TableHeader as BaseTableHeader,
  type TableProps as BaseTableProps,
  TableRow as BaseTableRow,
  type TableRowProps as BaseTableRowProps,
  type TableBodyProps,
  type TableCaptionProps,
  type TableCellProps,
  type TableFooterProps,
  type TableHeaderProps,
  type TableHeadProps,
} from "nsh/base";
import { withText } from "../lib/text";

export interface TableProps extends BaseTableProps {
  /** 追加的 class。写 `min-w-*` 后，窗口比它窄时表格横向滚动。 */
  class?: string;
}

export interface TableRowProps extends BaseTableRowProps {
  /** 这一行已选中，默认否。 */
  selected?: boolean;
}

/** 表格：行数不多、内容自己写。数据多、要排序或选择时用 `DataTable`。 */
export function Table(props: TableProps) {
  const [own, rest] = split(props, ["class", "children"]);
  return (
    <Scroll horizontal class="w-full" contentClass="min-w-full">
      <BaseTable {...rest} class={`grow text-sm text-foreground ${own.class ?? ""}`}>
        {own.children}
      </BaseTable>
    </Scroll>
  );
}

/** 表头，里面放一行 `TableHead`。 */
export function TableHeader(props: TableHeaderProps) {
  const [own, rest] = split(props, ["class", "children"]);
  return (
    <BaseTableHeader {...rest} class={`border-b border-border ${own.class ?? ""}`}>
      {own.children}
    </BaseTableHeader>
  );
}

/** 数据行。 */
export function TableBody(props: TableBodyProps) {
  return <BaseTableBody {...props} />;
}

/** 表尾：合计。 */
export function TableFooter(props: TableFooterProps) {
  const [own, rest] = split(props, ["class", "children"]);
  return (
    <BaseTableFooter {...rest} class={`border-t border-border bg-muted/50 font-medium ${own.class ?? ""}`}>
      {own.children}
    </BaseTableFooter>
  );
}

/** 一行。最后一行没有下边线。 */
export function TableRow(props: TableRowProps) {
  const [own, rest] = split(props, ["class", "children", "selected"]);
  return (
    <BaseTableRow
      {...rest}
      accessibilityState={{ ...rest.accessibilityState, selected: own.selected }}
      class={`flex-row border-b border-border transition-colors motion-reduce:transition-none last:border-b-0 hover:bg-muted/50 selected:bg-muted ${own.class ?? ""}`}
    >
      {own.children}
    </BaseTableRow>
  );
}

/** 列标题。各列默认等宽；固定宽度写 `w-24 flex-none`，按比例写 `flex-2`，表头和单元格要写一样的。 */
export function TableHead(props: TableHeadProps) {
  const [own, rest] = split(props, ["class", "children"]);
  return (
    <BaseTableHead {...rest} class={`min-h-10 flex-1 justify-center truncate px-2 font-medium ${own.class ?? ""}`}>
      {withText(own.children)}
    </BaseTableHead>
  );
}

/** 单元格。宽度写法同 `TableHead`；数字列写 `text-right`。 */
export function TableCell(props: TableCellProps) {
  const [own, rest] = split(props, ["class", "children"]);
  return (
    <BaseTableCell {...rest} class={`flex-1 justify-center truncate p-2 ${own.class ?? ""}`}>
      {withText(own.children)}
    </BaseTableCell>
  );
}

/** 表格下方的说明。 */
export function TableCaption(props: TableCaptionProps) {
  const [own, rest] = split(props, ["class", "children"]);
  return (
    <BaseTableCaption {...rest} class={`mt-4 text-center text-sm text-muted-foreground ${own.class ?? ""}`}>
      {withText(own.children)}
    </BaseTableCaption>
  );
}
