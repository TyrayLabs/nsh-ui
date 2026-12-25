import { signal, Text, View } from "nsh";
import { Button, Field, FieldDescription, FieldError, FieldGroup, FieldLabel, Input } from "tyray-nsh-ui";
import { type GalleryPage, Scene, Section } from "./section";

/** 注册表单。 */
function SignUpScene() {
  const email = signal("lin@company.com");
  const password = signal("12345678");
  const ready = () => /^\S+@\S+\.\S+$/.test(email()) && password().length >= 8;
  return (
    <Scene class="max-w-sm gap-6 p-6">
      <View class="gap-1">
        <Text class="text-lg font-semibold text-card-foreground">创建账号</Text>
        <Text class="text-sm text-muted-foreground">用工作邮箱注册，同事能更快找到你。</Text>
      </View>
      <FieldGroup>
        <Field>
          <FieldLabel>工作邮箱</FieldLabel>
          <Input
            placeholder="name@company.com"
            keyboardType="email-address"
            autoCapitalize="none"
            value={email()}
            onChange={({ value }) => email.set(value)}
          />
        </Field>
        <Field>
          <FieldLabel>设置密码</FieldLabel>
          <Input
            masked
            autoComplete="new-password"
            placeholder="至少 8 位"
            value={password()}
            onChange={({ value }) => password.set(value)}
          />
        </Field>
        <Button disabled={!ready()}>注册</Button>
      </FieldGroup>
    </Scene>
  );
}

function Inputs() {
  const name = signal("");
  const email = signal("lin@example");
  const wrong = () => !/^\S+@\S+\.\S+$/.test(email());
  return (
    <View class="gap-8">
      <Section title="基本">
        <Input testID="basic" accessibilityLabel="昵称" placeholder="输入昵称" value={name()} onChange={({ value }) => name.set(value)} />
        <Text class="text-sm text-muted-foreground">{name() ? `你好，${name()}` : "还没有输入"}</Text>
      </Section>
      <Section title="状态">
        <FieldGroup>
          <Field>
            <FieldLabel>已填写</FieldLabel>
            <Input testID="filled" defaultValue="林小满" />
          </Field>
          <Field disabled>
            <FieldLabel>禁用</FieldLabel>
            <Input testID="disabled" defaultValue="lin@example.com" />
            <FieldDescription>邮箱已绑定，不能修改。</FieldDescription>
          </Field>
          <Field>
            <FieldLabel>只读</FieldLabel>
            <Input testID="readonly" readonly defaultValue="NS-2025-0817" />
            <FieldDescription>可以选中和复制，不能修改。</FieldDescription>
          </Field>
          <Field invalid={wrong()}>
            <FieldLabel>出错</FieldLabel>
            <Input
              testID="invalid"
              keyboardType="email-address"
              autoCapitalize="none"
              value={email()}
              onChange={({ value }) => email.set(value)}
            />
            <FieldError>{wrong() ? "邮箱格式不对，例如 name@example.com" : ""}</FieldError>
          </Field>
        </FieldGroup>
      </Section>
      <Section title="不同内容">
        <FieldGroup>
          <Field>
            <FieldLabel>密码</FieldLabel>
            <Input testID="password" masked autoComplete="current-password" placeholder="至少 8 位" />
          </Field>
          <Field>
            <FieldLabel>手机号</FieldLabel>
            <Input keyboardType="phone-pad" autoComplete="tel" placeholder="138 0000 0000" />
          </Field>
          <Field>
            <FieldLabel>
              公司名称
              <Text class="text-destructive">*</Text>
            </FieldLabel>
            <Input testID="required" placeholder="必填" />
          </Field>
        </FieldGroup>
      </Section>
      <Section title="和按钮排成一行">
        <Field orientation="horizontal">
          <Input testID="search" accessibilityLabel="搜索" placeholder="搜索订单" returnKeyType="search" />
          <Button>搜索</Button>
        </Field>
      </Section>
      <Section title="并排两个">
        <View class="flex-row gap-4">
          <Field class="flex-1">
            <FieldLabel>姓</FieldLabel>
            <Input testID="last-name" placeholder="林" />
          </Field>
          <Field class="flex-1">
            <FieldLabel>名</FieldLabel>
            <Input testID="first-name" placeholder="小满" />
          </Field>
        </View>
      </Section>
    </View>
  );
}

export const inputPage: GalleryPage = {
  id: "input",
  title: "输入框 Input",
  description: "填写一行文字。",
  Showcase: SignUpScene,
  Content: Inputs,
};
