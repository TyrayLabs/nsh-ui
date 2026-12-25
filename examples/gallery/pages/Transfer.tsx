import { signal, Text, View } from "nsh";
import { Avatar, Button, Field, FieldError, FieldLabel, Transfer, type TransferItem } from "tyray-nsh-ui";
import { type GalleryPage, Scene, SceneTitle, Section } from "./section";

interface Person extends TransferItem {
  team: string;
}
const people: Person[] = [
  ["林晓", "产品", "linxiao"],
  ["陈默", "设计", "chenmo"],
  ["周宁", "前端", "zhouning"],
  ["许言", "后端", "xuyan"],
  ["苏禾", "测试", "suhe"],
  ["何川", "运营", "hechuan"],
  ["顾南", "市场", "gunan"],
  ["唐一", "数据", "tangyi"],
].map(([title, team, keyword]) => ({ value: keyword, title, team, keywords: [keyword, team] }));

/** 给项目分配成员。 */
function MemberScene() {
  const members = signal(["linxiao", "chenmo", "zhouning"]);
  return (
    <Scene class="max-w-2xl gap-5 p-6">
      <SceneTitle title="春季改版的成员" detail={`${members().length} 位成员可以查看和编辑这个项目。`} />
      <Transfer<Person>
        items={people}
        value={members()}
        onChange={({ value }) => members.set(value)}
        titles={["全部同事", "项目成员"]}
        searchable
        searchPlaceholder="姓名、拼音或部门"
        accessibilityLabel="分配成员"
        renderItem={(person) => (
          <View class="flex-row items-center gap-2">
            <Avatar size="sm" name={person.title} />
            <Text class="flex-1 truncate">{person.title}</Text>
            <Text class="text-xs text-muted-foreground">{person.team}</Text>
          </View>
        )}
      />
      <View class="flex-row justify-end gap-2">
        <Button variant="outline">取消分配</Button>
        <Button>保存成员</Button>
      </View>
    </Scene>
  );
}

const columns: TransferItem[] = ["订单号", "下单时间", "买家", "金额", "支付方式", "配送地址", "备注"].map((title, i) => ({
  value: `c${i}`,
  title,
  disabled: title === "支付方式",
}));
const many: TransferItem[] = Array.from({ length: 2000 }, (_, i) => ({ value: `n${i + 1}`, title: `设备 ${String(i + 1).padStart(4, "0")}` }));

function Transfers() {
  const moved = signal("还没有移动");
  return (
    <View class="gap-8">
      <Section title="基本用法">
        <Transfer
          testID="basic"
          items={columns}
          defaultValue={["c0", "c3"]}
          accessibilityLabel="导出哪些列"
          onChange={({ value, direction, moved: list }) =>
            moved.set(`${direction === "right" ? "加入" : "移出"} ${list.length} 项，右边共 ${value.length} 项`)
          }
        />
        <Text class="text-sm text-muted-foreground">{moved()}</Text>
      </Section>
      <Section title="搜索，两千项也不卡">
        <Transfer testID="many" items={many} searchable titles={["空闲", "已分配"]} accessibilityLabel="分配设备" />
      </Section>
      <Section title="单向">
        <Transfer testID="one-way" oneWay items={columns} defaultValue={["c1", "c2"]} titles={["候选", "结果"]} accessibilityLabel="挑选列" />
      </Section>
      <Section title="禁用">
        <Transfer testID="disabled" disabled items={columns} defaultValue={["c1"]} listClass="h-32" accessibilityLabel="禁用的穿梭框" />
      </Section>
      <Section title="在表单里">
        <Field invalid>
          <FieldLabel>抄送范围</FieldLabel>
          <Transfer testID="in-field" items={people} listClass="h-32" />
          <FieldError>请至少选择一位。</FieldError>
        </Field>
      </Section>
    </View>
  );
}

export const transferPage: GalleryPage = {
  id: "transfer",
  title: "穿梭框 Transfer",
  description: "在两栏之间搬动选项，选了哪些一眼看清。",
  Showcase: MemberScene,
  Content: Transfers,
};
