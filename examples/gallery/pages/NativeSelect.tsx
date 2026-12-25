import { signal, Text, View } from "nsh";
import type { SelectItem } from "nsh/base";
import { Avatar, Badge, NativeSelect } from "tyray-nsh-ui";
import { portrait } from "./sample";
import { type GalleryPage, Row, Scene, SceneTitle, Section } from "./section";

/** 任务详情，状态和部门直接在里面改。 */
function TaskScene() {
  const row = (name: string) => <Text class="w-20 text-sm text-muted-foreground">{name}</Text>;
  return (
    <Scene class="max-w-md gap-5 p-6">
      <SceneTitle title="登录页在小屏幕上错位" detail="周二下午由陈默提交">
        <Badge variant="outline">NSH-128</Badge>
      </SceneTitle>
      <View class="gap-3 border-t border-border pt-5">
        <View class="min-h-8 flex-row items-center">
          {row("负责人")}
          <View class="flex-row items-center gap-2">
            <Avatar size="sm" name="林晓" src={portrait("#7d8fa8")} />
            <Text class="text-sm text-card-foreground">林晓</Text>
          </View>
        </View>
        <View class="min-h-8 flex-row items-center">
          {row("状态")}
          <NativeSelect items={states} defaultValue="doing" accessibilityLabel="任务状态" class="w-40" />
        </View>
        <View class="min-h-8 flex-row items-center">
          {row("部门")}
          <NativeSelect items={departments} defaultValue="frontend" accessibilityLabel="所属部门" class="w-40" />
        </View>
      </View>
    </Scene>
  );
}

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
  Showcase: TaskScene,
  Content: NativeSelects,
};
