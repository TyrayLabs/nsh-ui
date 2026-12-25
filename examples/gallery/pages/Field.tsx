import { signal, Text, View } from "nsh";
import {
  Button,
  Checkbox,
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  FieldTitle,
  Input,
  RadioGroup,
  RadioGroupItem,
  Slider,
  Switch,
  Textarea,
} from "tyray-nsh-ui";
import { type GalleryPage, Scene, SceneTitle, Section } from "./section";

/** 付款表单。 */
function PaymentScene() {
  return (
    <Scene class="max-w-md gap-6 p-6">
      <SceneTitle title="付款方式" detail="付款信息会加密传输。" />
      <FieldGroup>
        <Field>
          <FieldLabel>持卡人姓名</FieldLabel>
          <Input placeholder="与卡面一致" />
        </Field>
        <Field>
          <FieldLabel>银行卡号</FieldLabel>
          <Input placeholder="0000 0000 0000 0000" keyboardType="number-pad" />
          <FieldDescription>支持储蓄卡和信用卡。</FieldDescription>
        </Field>
        <View class="flex-row gap-4">
          <Field class="flex-1">
            <FieldLabel>有效期</FieldLabel>
            <Input placeholder="月 / 年" keyboardType="number-pad" />
          </Field>
          <Field class="flex-1">
            <FieldLabel>安全码</FieldLabel>
            <Input placeholder="背面 3 位" keyboardType="number-pad" />
          </Field>
        </View>
        <FieldSeparator />
        <Field orientation="horizontal">
          <Checkbox defaultChecked />
          <FieldLabel class="font-normal">账单地址与收货地址相同</FieldLabel>
        </Field>
        <Button>支付 268 元</Button>
      </FieldGroup>
    </Scene>
  );
}

const plans = [
  ["monthly", "按月付费", "每月 28 元，随时取消。"],
  ["yearly", "按年付费", "每年 268 元，平均每月 22 元。"],
];

function Fields() {
  const username = signal("lin");
  const errors = signal<{ message: string }[]>([]);
  const budget = signal<[number, number]>([200, 800]);
  const check = () => {
    const found = [];
    if (username().length < 4) found.push({ message: "用户名至少 4 个字符" });
    if (!/\d/.test(username())) found.push({ message: "用户名至少包含一个数字" });
    errors.set(found);
  };
  return (
    <View class="gap-8">
      <Section title="一组字段">
        <FieldGroup>
          <FieldSet testID="address">
            <FieldLegend>收货地址</FieldLegend>
            <FieldDescription>用于寄送实体礼品和发票。</FieldDescription>
            <FieldGroup>
              <Field>
                <FieldLabel>收货人</FieldLabel>
                <Input testID="receiver" placeholder="林小满" />
              </Field>
              <Field>
                <FieldLabel testID="detail-label">详细地址</FieldLabel>
                <Input testID="detail" placeholder="街道、门牌号" />
                <FieldDescription>写到门牌号，方便快递员找到。</FieldDescription>
              </Field>
              <Field>
                <FieldLabel>备注</FieldLabel>
                <Textarea placeholder="选填" />
              </Field>
            </FieldGroup>
          </FieldSet>
          <FieldSeparator />
          <Field orientation="horizontal">
            <Checkbox defaultChecked />
            <FieldLabel class="font-normal">设为默认地址</FieldLabel>
          </Field>
          <FieldSeparator>或者</FieldSeparator>
          <Field orientation="horizontal">
            <Button>保存地址</Button>
            <Button variant="outline">取消</Button>
          </Field>
        </FieldGroup>
      </Section>
      <Section title="出错">
        <Field invalid={errors().length > 0} testID="username-field">
          <FieldLabel testID="username-label">用户名</FieldLabel>
          <Input
            testID="username"
            autoCapitalize="none"
            value={username()}
            onChange={({ value }) => username.set(value)}
          />
          <FieldDescription>别人会用它找到你。</FieldDescription>
          <FieldError testID="username-error" errors={errors()} />
        </Field>
        <View class="items-start">
          <Button variant="outline" testID="check" onPress={check}>
            检查
          </Button>
        </View>
      </Section>
      <Section title="禁用">
        <Field disabled>
          <FieldLabel testID="disabled-label">登录邮箱</FieldLabel>
          <Input testID="disabled" defaultValue="lin@example.com" />
          <FieldDescription>如需更换，请联系管理员。</FieldDescription>
        </Field>
      </Section>
      <Section title="横排">
        <FieldGroup>
          <Field orientation="horizontal">
            <Checkbox testID="sync" defaultChecked />
            <FieldContent>
              <FieldLabel testID="sync-label">同步桌面和文档</FieldLabel>
              <FieldDescription>两个文件夹会保存到云端，在其他设备上也能打开。文件较多时，第一次同步需要一些时间。</FieldDescription>
            </FieldContent>
          </Field>
          <Field orientation="horizontal">
            <FieldContent>
              <FieldLabel>两步验证</FieldLabel>
              <FieldDescription>登录时除了密码，还要输入手机验证码。</FieldDescription>
            </FieldContent>
            <Switch />
          </Field>
          <Field orientation="responsive" testID="responsive">
            <FieldContent>
              <FieldLabel>显示名称（空间不够时换到上面）</FieldLabel>
              <FieldDescription>评论和消息里显示的名字。</FieldDescription>
            </FieldContent>
            <Input testID="responsive-input" class="@md/field-group:flex-1" placeholder="小满" />
          </Field>
        </FieldGroup>
      </Section>
      <Section title="选项卡片">
        <FieldSet>
          <FieldLegend variant="label">付费方式</FieldLegend>
          <RadioGroup defaultValue="monthly" accessibilityLabel="付费方式">
            {plans.map(([value, title, detail]) => (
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
        </FieldSet>
      </Section>
      <Section title="滑块">
        <Field>
          <FieldTitle>预算</FieldTitle>
          <FieldDescription>{`${budget()[0]} 元到 ${budget()[1]} 元`}</FieldDescription>
          <Slider
            testID="budget"
            class="mt-2"
            value={budget()}
            onChange={({ value }) => budget.set(value as [number, number])}
            max={1000}
            step={10}
            startAccessibilityLabel="最低预算"
            accessibilityLabel="最高预算"
          />
        </Field>
        <Text class="text-sm text-muted-foreground">标题用 FieldTitle，点它没有反应。</Text>
      </Section>
    </View>
  );
}

export const fieldPage: GalleryPage = {
  id: "field",
  title: "字段 Field",
  description: "把标签、控件、说明和出错文字放在一起。",
  Showcase: PaymentScene,
  Content: Fields,
};
