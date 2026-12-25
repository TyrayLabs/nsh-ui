import { signal, Text, View } from "nsh";
import { Button, Cascader, type CascaderItem, Field, FieldDescription, FieldError, FieldLabel, Input } from "tyray-nsh-ui";
import { regions } from "./regions";
import { type GalleryPage, Row, Scene, SceneTitle, Section } from "./section";

/** 填收货地址。 */
function AddressScene() {
  return (
    <Scene class="max-w-md gap-5 p-6">
      <SceneTitle title="新增收货地址" detail="快递会送到这里。" />
      <View class="flex-row gap-3">
        <View class="flex-1">
          <Field>
            <FieldLabel>收件人</FieldLabel>
            <Input defaultValue="林晓" />
          </Field>
        </View>
        <View class="flex-1">
          <Field>
            <FieldLabel>手机号</FieldLabel>
            <Input defaultValue="138 0000 8086" />
          </Field>
        </View>
      </View>
      <Field>
        <FieldLabel>所在地区</FieldLabel>
        <Cascader testID="address" items={regions} defaultValue={["浙江", "杭州", "西湖区"]} searchable placeholder="省 / 市 / 区" />
      </Field>
      <Field>
        <FieldLabel>详细地址</FieldLabel>
        <Input defaultValue="文三路 90 号 3 幢 502" />
      </Field>
      <Button>保存地址</Button>
    </Scene>
  );
}

const products: CascaderItem[] = [
  {
    value: "digital",
    title: "数码",
    children: [
      { value: "audio", title: "音频", children: [{ value: "headphone", title: "耳机" }, { value: "speaker", title: "音箱" }] },
      { value: "camera", title: "相机" },
    ],
  },
  { value: "home", title: "家居", children: [{ value: "lamp", title: "灯具" }, { value: "chair", title: "椅子" }] },
];

function Cascaders() {
  const region = signal<string[]>([]);
  return (
    <View class="gap-8">
      <Section title="基本用法">
        <Cascader
          testID="basic"
          class="w-64"
          items={regions}
          value={region()}
          onChange={({ value }) => region.set(value)}
          placeholder="选择地区"
          accessibilityLabel="地区"
        />
        <Text class="text-sm text-muted-foreground">{region().length ? `选了：${region().join("、")}` : "还没有选"}</Text>
      </Section>
      <Section title="搜索">
        <Cascader testID="search" class="w-64" items={regions} searchable placeholder="输入地名或拼音" accessibilityLabel="搜索地区" />
      </Section>
      <Section title="任意一级">
        <Cascader testID="any" class="w-64" items={products} selectAnyLevel placeholder="选择分类" accessibilityLabel="分类" />
      </Section>
      <Section title="移上去就展开">
        <Cascader testID="hover" class="w-64" items={products} expandOnHover placeholder="选择商品" accessibilityLabel="商品" />
      </Section>
      <Section title="能清除，只显示最后一级">
        <Cascader
          testID="clean"
          class="w-64"
          items={regions}
          cleanable
          defaultValue={["江苏", "苏州", "姑苏区"]}
          format={(titles) => titles[titles.length - 1]}
          accessibilityLabel="门店"
        />
      </Section>
      <Section title="大小">
        <Row>
          <Cascader testID="sm" size="sm" class="w-48" items={products} placeholder="小" accessibilityLabel="小尺寸" />
          <Cascader testID="md" class="w-48" items={products} placeholder="默认" accessibilityLabel="默认尺寸" />
        </Row>
      </Section>
      <Section title="禁用">
        <Cascader testID="disabled" class="w-64" items={products} disabled defaultValue={["home", "lamp"]} accessibilityLabel="禁用的分类" />
      </Section>
      <Section title="在表单里">
        <Field invalid>
          <FieldLabel>发货地</FieldLabel>
          <Cascader testID="in-field" items={regions} placeholder="请选择" />
          <FieldDescription>决定运费和到货时间。</FieldDescription>
          <FieldError>请选择发货地。</FieldError>
        </Field>
      </Section>
    </View>
  );
}

export const cascaderPage: GalleryPage = {
  id: "cascader",
  title: "级联选择 Cascader",
  description: "一层套一层的选项，一列一列往下选。",
  Showcase: AddressScene,
  Content: Cascaders,
};
