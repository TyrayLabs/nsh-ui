import { signal, Text, View } from "nsh";
import type { SelectItem } from "nsh/base";
import { NativeSelect } from "nsh-ui";
import { type GalleryPage, Row, Section } from "./section";

const states: SelectItem[] = [
  { value: "todo", title: "待办" },
  { value: "doing", title: "进行中" },
  { value: "done", title: "已完成" },
  { value: "cancelled", title: "已取消", disabled: true },
];
const departments: SelectItem[] = [
  { value: "frontend", title: "前端", group: "研发" },
  { value: "backend", title: "后端", group: "研发" },
  { value: "sales", title: "销售代表", group: "销售" },
  { value: "account", title: "客户经理", group: "销售" },
];

function NativeSelects() {
  const state = signal<string | null>(null);
  return (
    <View class="gap-8">
      <Section title="基本用法">
        <Row>
          <NativeSelect
            testID="state"
            items={states}
            value={state()}
            onChange={({ value }) => state.set(value)}
            placeholder="选择状态"
            accessibilityLabel="状态"
            class="w-40"
          />
          <Text class="text-sm text-muted-foreground">
            {state() ? `当前是${states.find((s) => s.value === state())?.title}` : "还没有选"}
          </Text>
        </Row>
      </Section>
      <Section title="大小">
        <Row>
          <NativeSelect testID="size-sm" size="sm" items={states} defaultValue="todo" accessibilityLabel="小" />
          <NativeSelect testID="size-default" items={states} defaultValue="todo" accessibilityLabel="默认" />
        </Row>
      </Section>
      <Section title="分组">
        <Row>
          <NativeSelect
            testID="groups"
            items={departments}
            placeholder="选择部门"
            accessibilityLabel="部门"
            class="w-40"
          />
        </Row>
      </Section>
      <Section title="禁用和出错">
        <View class="flex-row items-start gap-3">
          <NativeSelect
            testID="disabled"
            disabled
            items={states}
            defaultValue="done"
            accessibilityLabel="禁用"
            class="w-40"
          />
          <View class="w-40 gap-2">
            <NativeSelect testID="invalid" invalid items={states} placeholder="选择状态" accessibilityLabel="出错" />
            <Text class="text-sm text-destructive">请选择状态</Text>
          </View>
        </View>
      </Section>
    </View>
  );
}

export const nativeSelectPage: GalleryPage = {
  id: "native-select",
  title: "系统下拉选择 NativeSelect",
  description: "点开后显示系统自带的菜单。",
  Content: NativeSelects,
};
