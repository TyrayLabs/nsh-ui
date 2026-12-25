import { signal, Text, View } from "nsh";
import type { SelectItem } from "nsh/base";
import { Button, Select, Separator } from "tyray-nsh-ui";
import { type GalleryPage, Row, Scene, SceneTitle, Section } from "./section";

/** 语言和地区设置。 */
function RegionScene() {
  const rows: [string, string, SelectItem[]][] = [
    [
      "界面语言",
      "zh",
      [
        { value: "zh", title: "简体中文" },
        { value: "en", title: "English" },
        { value: "ja", title: "日本語" },
      ],
    ],
    ["时区", "北京时间", zones],
    [
      "每周从哪天开始",
      "mon",
      [
        { value: "mon", title: "星期一" },
        { value: "sun", title: "星期日" },
      ],
    ],
  ];
  return (
    <Scene class="max-w-md gap-5 p-6">
      <SceneTitle title="语言和地区" detail="影响日期、时间和界面文字。" />
      <Separator />
      {rows.map(([name, value, items]) => (
        <View class="flex-row items-center gap-4">
          <Text class="flex-1 text-sm font-medium text-card-foreground">{name}</Text>
          <Select items={items} defaultValue={value} accessibilityLabel={name} class="w-44" />
        </View>
      ))}
      <View class="flex-row justify-end">
        <Button>保存</Button>
      </View>
    </Scene>
  );
}

const fruits: SelectItem[] = [
  { value: "apple", title: "苹果" },
  { value: "banana", title: "香蕉" },
  { value: "blueberry", title: "蓝莓" },
  { value: "grapes", title: "葡萄（缺货）", disabled: true },
  { value: "pineapple", title: "菠萝" },
];
const groceries: SelectItem[] = [
  { value: "apple", title: "苹果", group: "水果" },
  { value: "banana", title: "香蕉", group: "水果" },
  { value: "blueberry", title: "蓝莓", group: "水果" },
  { value: "carrot", title: "胡萝卜", group: "蔬菜" },
  { value: "broccoli", title: "西兰花", group: "蔬菜" },
  { value: "spinach", title: "菠菜", group: "蔬菜" },
];
const zone = (group: string, names: string[]) => names.map((title) => ({ value: title, title, group }));
const zones: SelectItem[] = [
  ...zone("亚洲", ["北京时间", "日本标准时间", "韩国标准时间", "印度标准时间", "印尼中部时间", "莫斯科时间"]),
  ...zone("欧洲和非洲", ["格林尼治时间", "欧洲中部时间", "欧洲东部时间", "中非时间", "东非时间"]),
  ...zone("北美洲", ["美国东部时间", "美国中部时间", "美国山地时间", "美国太平洋时间", "阿拉斯加时间", "夏威夷时间"]),
  ...zone("大洋洲", ["澳大利亚西部时间", "澳大利亚中部时间", "澳大利亚东部时间", "新西兰时间", "斐济时间"]),
];
const plans: Record<string, string> = { free: "1 个项目，社区支持", pro: "不限项目，邮件支持", team: "多人协作，专人支持" };

function Selects() {
  const fruit = signal<string | null>(null);
  return (
    <View class="gap-8">
      <Section title="基本用法">
        <Row>
          <Select
            testID="fruit"
            items={fruits}
            value={fruit()}
            onChange={({ value }) => fruit.set(value)}
            placeholder="选择水果"
            accessibilityLabel="水果"
            class="w-48"
          />
          <Text class="text-sm text-muted-foreground">
            {fruit() ? `选中了${fruits.find((f) => f.value === fruit())?.title}` : "还没有选"}
          </Text>
        </Row>
      </Section>
      <Section title="大小">
        <Row>
          <Select testID="size-sm" size="sm" items={fruits} defaultValue="apple" accessibilityLabel="小" class="w-32" />
          <Select testID="size-default" items={fruits} defaultValue="apple" accessibilityLabel="默认" class="w-32" />
        </Row>
      </Section>
      <Section title="分组">
        <Row>
          <Select testID="groups" items={groceries} placeholder="选择食材" accessibilityLabel="食材" class="w-48" />
        </Row>
      </Section>
      <Section title="长列表和搜索">
        <Row>
          <Select testID="long" items={zones} placeholder="选择时区" accessibilityLabel="时区" class="w-56" />
          <Select
            testID="search"
            items={zones}
            searchable
            searchTestID="search-field"
            searchPlaceholder="搜索时区"
            empty="没有这个时区"
            placeholder="选择时区"
            accessibilityLabel="可搜索的时区"
            class="w-56"
          />
        </Row>
      </Section>
      <Section title="可清除">
        <Row>
          <Select
            testID="clear"
            items={fruits}
            defaultValue="banana"
            cleanable
            placeholder="选择水果"
            accessibilityLabel="可清除的水果"
            class="w-48"
          />
        </Row>
      </Section>
      <Section title="自定义选项">
        <Row>
          <Select
            testID="custom"
            items={[
              { value: "free", title: "免费版" },
              { value: "pro", title: "专业版" },
              { value: "team", title: "团队版" },
            ]}
            defaultValue="pro"
            accessibilityLabel="套餐"
            class="w-60"
            renderItem={(item) => (
              <View>
                <Text class="text-sm font-medium text-foreground">{item.title}</Text>
                <Text class="text-xs text-muted-foreground">{plans[item.value]}</Text>
              </View>
            )}
          />
        </Row>
      </Section>
      <Section title="底部面板">
        <Row>
          <Select
            testID="sheet"
            presentation="sheet"
            items={groceries}
            placeholder="选择食材"
            accessibilityLabel="面板里的食材"
            class="w-48"
          />
          <Text class="text-sm text-muted-foreground">手机和平板上默认是这种形式。</Text>
        </Row>
      </Section>
      <Section title="禁用和出错">
        <View class="flex-row items-start gap-3">
          <Select testID="disabled" disabled items={fruits} defaultValue="apple" accessibilityLabel="禁用" class="w-48" />
          <View class="w-48 gap-2">
            <Select testID="invalid" invalid items={fruits} placeholder="选择水果" accessibilityLabel="出错" />
            <Text class="text-sm text-destructive">请选择一种水果</Text>
          </View>
        </View>
      </Section>
    </View>
  );
}

export const selectPage: GalleryPage = {
  id: "select",
  title: "下拉选择 Select",
  description: "从列表里选一个值。",
  Showcase: RegionScene,
  Content: Selects,
};
