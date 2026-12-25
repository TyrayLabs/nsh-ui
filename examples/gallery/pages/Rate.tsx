import { signal, Text, View } from "nsh";
import { Avatar, Button, Field, FieldDescription, FieldError, FieldLabel, Progress, Rate, Separator, Textarea } from "tyray-nsh-ui";
import { type GalleryPage, Row, Scene, Section } from "./section";

const spread = [
  [5, 72],
  [4, 18],
  [3, 6],
  [2, 3],
  [1, 1],
];

/** 商品的评价：平均分、分布，和自己写一条。 */
function ReviewScene() {
  const mine = signal(0);
  return (
    <Scene class="max-w-xl gap-6 p-6">
      <View class="flex-row items-center gap-8">
        <View class="items-center gap-2">
          <Text class="text-4xl font-semibold text-card-foreground tabular-nums">4.6</Text>
          <Rate readonly value={4.6} size="sm" accessibilityLabel="平均分" />
          <Text class="text-xs text-muted-foreground">1,284 条评价</Text>
        </View>
        <View class="min-w-0 flex-1 gap-1.5">
          {spread.map(([stars, percent]) => (
            <View class="flex-row items-center gap-3">
              <Text class="w-8 text-xs text-muted-foreground tabular-nums">{`${stars} 星`}</Text>
              <View class="flex-1">
                <Progress value={percent} accessibilityLabel={`${stars} 星占比`} />
              </View>
              <Text class="w-8 text-right text-xs text-muted-foreground tabular-nums">{`${percent}%`}</Text>
            </View>
          ))}
        </View>
      </View>
      <Separator />
      <View class="gap-3">
        <View class="flex-row items-center gap-3">
          <Avatar name="林晓" />
          <View class="flex-1 gap-1">
            <Text class="text-sm font-medium text-card-foreground">这副耳机用得怎么样？</Text>
            <Rate value={mine()} onChange={({ value }) => mine.set(value)} accessibilityLabel="给耳机打分" />
          </View>
        </View>
        <Textarea accessibilityLabel="评价内容" placeholder="说说音质、佩戴和续航" />
        <Button class="self-end" disabled={mine() === 0}>
          发布评价
        </Button>
      </View>
    </Scene>
  );
}

const words = ["很差", "较差", "一般", "不错", "很好"];

function Rates() {
  const service = signal(3);
  return (
    <View class="gap-8">
      <Section title="基本用法">
        <Rate testID="basic" defaultValue={2} accessibilityLabel="口味" />
      </Section>
      <Section title="半颗">
        <Rate testID="half" half defaultValue={2.5} accessibilityLabel="环境" />
      </Section>
      <Section title="带说明">
        <Row>
          <Rate
            testID="service"
            tooltips={words}
            value={service()}
            onChange={({ value }) => service.set(value)}
            accessibilityLabel="服务"
          />
          <Text testID="service-word" class="text-sm text-muted-foreground">
            {service() ? words[service() - 1] : "还没评分"}
          </Text>
        </Row>
      </Section>
      <Section title="大小">
        <View class="gap-3">
          <Rate testID="sm" size="sm" defaultValue={3} accessibilityLabel="小" />
          <Rate testID="md" defaultValue={3} accessibilityLabel="默认" />
          <Rate testID="lg" size="lg" defaultValue={3} accessibilityLabel="大" />
        </View>
      </Section>
      <Section title="不能清空">
        <Rate testID="keep" clearable={false} defaultValue={3} accessibilityLabel="必选" />
      </Section>
      <Section title="图标、数量和颜色">
        <View class="gap-3">
          <Rate icon="heart" defaultValue={4} fillClass="tint-destructive" accessibilityLabel="喜欢程度" />
          <Rate count={10} size="sm" defaultValue={7} fillClass="tint-chart-1" accessibilityLabel="推荐意愿" />
        </View>
      </Section>
      <Section title="只显示">
        <Row>
          <Rate testID="readonly" readonly value={4.3} accessibilityLabel="店铺评分" />
          <Text class="text-sm text-muted-foreground">4.3 分，第五颗只亮三成</Text>
        </Row>
      </Section>
      <Section title="禁用">
        <Rate testID="disabled" disabled defaultValue={2} accessibilityLabel="已关闭" />
      </Section>
      <Section title="在表单里">
        <Field invalid>
          <FieldLabel>物流速度</FieldLabel>
          <Rate testID="in-field" />
          <FieldDescription>从下单到收货的整体感受。</FieldDescription>
          <FieldError>请给物流打个分。</FieldError>
        </Field>
      </Section>
    </View>
  );
}

export const ratePage: GalleryPage = {
  id: "rate",
  title: "评分 Rate",
  description: "点几颗星就是几分，也能显示平均分。",
  Showcase: ReviewScene,
  Content: Rates,
};
