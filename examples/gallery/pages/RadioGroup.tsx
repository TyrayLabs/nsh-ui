import { signal, Text, View } from "nsh";
import {
  Button,
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
  FieldLegend,
  FieldSet,
  FieldTitle,
  Label,
  RadioGroup,
  RadioGroupItem,
} from "tyray-nsh-ui";
import { type GalleryPage, Scene, SceneTitle, Section } from "./section";

const deliveries: Record<string, { name: string; detail: string; fee: number }> = {
  slow: { name: "标准配送", detail: "12 月 29 日前送到", fee: 0 },
  fast: { name: "次日达", detail: "明天 18:00 前送到", fee: 12 },
  timed: { name: "定时配送", detail: "可以指定两小时的时段", fee: 20 },
};

/** 结算时选配送方式，合计跟着变。 */
function DeliveryScene() {
  const chosen = signal("fast");
  return (
    <Scene class="max-w-md gap-5 p-6">
      <SceneTitle title="配送方式" detail="送到：杭州市西湖区文三路 90 号" />
      <RadioGroup value={chosen()} onChange={({ value }) => chosen.set(value)} accessibilityLabel="选择配送">
        {Object.entries(deliveries).map(([value, { name, detail, fee }]) => (
          <FieldLabel>
            <Field orientation="horizontal">
              <RadioGroupItem value={value} />
              <FieldContent>
                <FieldTitle>{name}</FieldTitle>
                <FieldDescription>{detail}</FieldDescription>
              </FieldContent>
              <Text class="text-sm text-muted-foreground tabular-nums">{fee ? `¥${fee}` : "免费"}</Text>
            </Field>
          </FieldLabel>
        ))}
      </RadioGroup>
      <Button>{`支付 ¥${329 + deliveries[chosen()].fee}`}</Button>
    </Scene>
  );
}

const densities = [
  ["compact", "紧凑"],
  ["default", "默认"],
  ["comfortable", "宽松"],
];

function Radios() {
  const density = signal("default");
  return (
    <View class="gap-8">
      <Section title="基本">
        <RadioGroup
          testID="density"
          accessibilityLabel="行距"
          value={density()}
          onChange={({ value }) => density.set(value)}
          class="items-start"
        >
          {densities.map(([value, label]) => (
            <Label testID={`label-${value}`}>
              <RadioGroupItem value={value} testID={value} />
              {label}
            </Label>
          ))}
        </RadioGroup>
        <Text class="text-sm text-muted-foreground">{`当前行距：${densities.find(([value]) => value === density())?.[1]}`}</Text>
      </Section>
      <Section title="横排">
        <RadioGroup testID="align" axis="horizontal" class="flex-row gap-6" defaultValue="left" accessibilityLabel="对齐">
          {[
            ["left", "左对齐"],
            ["center", "居中"],
            ["right", "右对齐"],
          ].map(([value, label]) => (
            <Label>
              <RadioGroupItem value={value} testID={value} />
              {label}
            </Label>
          ))}
        </RadioGroup>
      </Section>
      <Section title="带说明">
        <RadioGroup defaultValue="standard" accessibilityLabel="配送方式">
          <Field orientation="horizontal">
            <RadioGroupItem value="standard" />
            <FieldContent>
              <FieldLabel>普通配送</FieldLabel>
              <FieldDescription>三到五天送到，免运费。</FieldDescription>
            </FieldContent>
          </Field>
          <Field orientation="horizontal">
            <RadioGroupItem value="express" />
            <FieldContent>
              <FieldLabel>次日达</FieldLabel>
              <FieldDescription>明天 18:00 前送到，运费 12 元。</FieldDescription>
            </FieldContent>
          </Field>
          <Field orientation="horizontal" disabled>
            <RadioGroupItem value="pickup" testID="pickup" />
            <FieldContent>
              <FieldLabel testID="pickup-label">到店自取</FieldLabel>
              <FieldDescription>附近没有门店。</FieldDescription>
            </FieldContent>
          </Field>
        </RadioGroup>
      </Section>
      <Section title="整组禁用">
        <RadioGroup testID="locked" disabled defaultValue="a" class="items-start" accessibilityLabel="数据中心">
          <Label testID="locked-label">
            <RadioGroupItem value="a" testID="locked-a" />
            上海
          </Label>
          <Label>
            <RadioGroupItem value="b" testID="locked-b" />
            成都
          </Label>
        </RadioGroup>
      </Section>
      <Section title="出错">
        <FieldSet>
          <FieldLegend variant="label">通知方式</FieldLegend>
          <Field invalid>
            <RadioGroup testID="notify" class="items-start" accessibilityLabel="通知方式">
              <Label>
                <RadioGroupItem value="mail" testID="mail" />
                邮件
              </Label>
              <Label>
                <RadioGroupItem value="sms" />
                短信
              </Label>
            </RadioGroup>
            <FieldError>请选择一种通知方式。</FieldError>
          </Field>
        </FieldSet>
      </Section>
      <Section title="选项卡片">
        <RadioGroup defaultValue="pro" accessibilityLabel="套餐">
          {[
            ["free", "个人版", "三个项目，适合自己使用。"],
            ["pro", "专业版", "项目不限，支持自动备份。"],
          ].map(([value, title, detail]) => (
            <FieldLabel testID={`card-${value}`}>
              <Field orientation="horizontal">
                <FieldContent>
                  <FieldTitle>{title}</FieldTitle>
                  <FieldDescription>{detail}</FieldDescription>
                </FieldContent>
                <RadioGroupItem value={value} testID={value} />
              </Field>
            </FieldLabel>
          ))}
        </RadioGroup>
      </Section>
    </View>
  );
}

export const radioGroupPage: GalleryPage = {
  id: "radio-group",
  title: "单选 RadioGroup",
  description: "从几个选项里选一个。",
  Showcase: DeliveryScene,
  Content: Radios,
};
