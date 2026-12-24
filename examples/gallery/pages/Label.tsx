import { signal, Text, View } from "nsh";
import { Checkbox, Field, Icon, Input, Label, Switch } from "nsh-ui";
import { type GalleryPage, Section } from "./section";

function Labels() {
  const agreed = signal(false);
  return (
    <View class="gap-8">
      <Section title="把控件放进标签">
        <View class="items-start">
          <Label testID="terms">
            <Checkbox testID="terms-box" checked={agreed()} onChange={({ checked }) => agreed.set(checked)} />
            我已阅读并同意服务条款
          </Label>
        </View>
        <Text class="text-sm text-muted-foreground">{agreed() ? "已同意。" : "点文字和点方框的效果一样。"}</Text>
      </Section>
      <Section title="和控件放在同一个 Field 里">
        <Field>
          <Label testID="email">邮箱</Label>
          <Input testID="email-input" placeholder="name@example.com" keyboardType="email-address" autoCapitalize="none" />
        </Field>
        <Text class="text-sm text-muted-foreground">点标签，输入框得到焦点。</Text>
      </Section>
      <Section title="带图标">
        <Field orientation="horizontal">
          <Label testID="wifi">
            <Icon name="wifi" />
            自动连接无线网络
          </Label>
          <Switch testID="wifi-switch" defaultChecked />
        </Field>
      </Section>
      <Section title="禁用">
        <View class="items-start">
          <Label testID="disabled">
            <Checkbox testID="disabled-box" disabled defaultChecked />
            接收安全提醒（不能关闭）
          </Label>
        </View>
      </Section>
    </View>
  );
}

export const labelPage: GalleryPage = {
  id: "label",
  title: "标签 Label",
  description: "控件的名字，点它等于点控件。",
  Content: Labels,
};
