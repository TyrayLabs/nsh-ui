import { signal, Text, View } from "nsh";
import type { SelectItem } from "nsh/base";
import { Button, Combobox, Icon } from "tyray-nsh-ui";
import { type GalleryPage, Row, Scene, SceneTitle, Section } from "./section";

/** 查火车票：出发和到达城市。 */
function TripScene() {
  const from = signal(["beijing"]);
  const to = signal(["hangzhou"]);
  const swap = () => {
    const start = from();
    from.set(to());
    to.set(start);
  };
  return (
    <Scene class="max-w-xl gap-5 p-6">
      <SceneTitle title="查火车票" detail="输入城市名或拼音。" />
      <View class="flex-row items-end gap-2">
        <View class="flex-1 gap-2">
          <Text class="text-sm font-medium text-card-foreground">出发</Text>
          <Combobox
            items={cities}
            value={from()}
            onChange={({ value }) => from.set(value)}
            prefix={<Icon name="map-pin" class="size-4 tint-muted-foreground" />}
            accessibilityLabel="从哪里出发"
          />
        </View>
        <Button variant="ghost" size="icon" accessibilityLabel="交换出发和到达" onPress={swap}>
          <Icon name="refresh-cw" />
        </Button>
        <View class="flex-1 gap-2">
          <Text class="text-sm font-medium text-card-foreground">到达</Text>
          <Combobox
            items={cities}
            value={to()}
            onChange={({ value }) => to.set(value)}
            prefix={<Icon name="map-pin" class="size-4 tint-muted-foreground" />}
            accessibilityLabel="到哪里去"
          />
        </View>
      </View>
      <Button disabled={!from()[0] || !to()[0]}>查询车次</Button>
    </Scene>
  );
}

const frameworks: SelectItem[] = [
  { value: "next", title: "Next.js" },
  { value: "svelte", title: "SvelteKit" },
  { value: "nuxt", title: "Nuxt" },
  { value: "remix", title: "Remix", disabled: true },
  { value: "astro", title: "Astro" },
];
const cities: SelectItem[] = [
  { value: "beijing", title: "北京", group: "华北", keywords: ["beijing"] },
  { value: "tianjin", title: "天津", group: "华北", keywords: ["tianjin"] },
  { value: "shanghai", title: "上海", group: "华东", keywords: ["shanghai"] },
  { value: "hangzhou", title: "杭州", group: "华东", keywords: ["hangzhou"] },
  { value: "nanjing", title: "南京", group: "华东", keywords: ["nanjing"] },
  { value: "guangzhou", title: "广州", group: "华南", keywords: ["guangzhou"] },
  { value: "shenzhen", title: "深圳", group: "华南", keywords: ["shenzhen"] },
];
const members: Record<string, string> = { lin: "产品经理", chen: "设计师", zhou: "前端工程师" };

function Comboboxes() {
  const framework = signal<string[]>([]);
  return (
    <View class="gap-8">
      <Section title="基本用法">
        <Row>
          <Combobox
            testID="basic"
            inputTestID="basic-input"
            items={frameworks}
            value={framework()}
            onChange={({ value }) => framework.set(value)}
            placeholder="选择框架"
            accessibilityLabel="框架"
            class="w-56"
          />
          <Text class="text-sm text-muted-foreground">{framework()[0] ? `值是 ${framework()[0]}` : "还没有选"}</Text>
        </Row>
      </Section>
      <Section title="多选">
        <Row>
          <Combobox
            testID="multiple"
            inputTestID="multiple-input"
            multiple
            items={cities}
            defaultValue={["beijing", "hangzhou"]}
            placeholder="添加城市"
            accessibilityLabel="城市"
            class="w-80"
          />
        </Row>
      </Section>
      <Section title="分组和关键词">
        <Row>
          <Combobox
            testID="groups"
            inputTestID="groups-input"
            items={cities}
            placeholder="城市名或拼音"
            empty="没有这个城市"
            accessibilityLabel="出发城市"
            class="w-56"
          />
        </Row>
      </Section>
      <Section title="可清除">
        <Row>
          <Combobox
            testID="clear"
            items={frameworks}
            defaultValue={["astro"]}
            cleanable
            placeholder="选择框架"
            accessibilityLabel="可清除的框架"
            class="w-56"
          />
        </Row>
      </Section>
      <Section title="图标、自定义选项和底部操作">
        <Row>
          <Combobox
            testID="custom"
            inputTestID="custom-input"
            items={[
              { value: "lin", title: "林晓" },
              { value: "chen", title: "陈默" },
              { value: "zhou", title: "周宁" },
            ]}
            prefix={<Icon name="user" class="size-4 tint-muted-foreground" />}
            placeholder="指派给"
            accessibilityLabel="负责人"
            class="w-60"
            renderItem={(item) => (
              <View>
                <Text class="text-sm font-medium text-foreground">{item.title}</Text>
                <Text class="text-xs text-muted-foreground">{members[item.value]}</Text>
              </View>
            )}
            footer={
              <Button variant="ghost" size="sm" iconStart={<Icon name="plus" />}>
                邀请成员
              </Button>
            }
          />
        </Row>
      </Section>
      <Section title="底部面板">
        <Row>
          <Combobox
            testID="sheet"
            inputTestID="sheet-input"
            presentation="sheet"
            items={cities}
            placeholder="选择城市"
            accessibilityLabel="面板里的城市"
            class="w-56"
          />
          <Text class="text-sm text-muted-foreground">手机和平板上默认是这种形式。</Text>
        </Row>
      </Section>
      <Section title="禁用和出错">
        <View class="flex-row items-start gap-3">
          <Combobox
            testID="disabled"
            disabled
            multiple
            items={frameworks}
            defaultValue={["next"]}
            accessibilityLabel="禁用"
            class="w-56"
          />
          <View class="w-56 gap-2">
            <Combobox testID="invalid" invalid items={frameworks} placeholder="选择框架" accessibilityLabel="出错" />
            <Text class="text-sm text-destructive">请选择一个框架</Text>
          </View>
        </View>
      </Section>
    </View>
  );
}

export const comboboxPage: GalleryPage = {
  id: "combobox",
  title: "可筛选选择 Combobox",
  description: "打字筛选列表，选一个或多个值。",
  Showcase: TripScene,
  Content: Comboboxes,
};
