import { signal, Text, View } from "nsh";
import { Button, Checkbox, Field, Icon, Input, Label, Separator, Switch } from "tyray-nsh-ui";
import { type GalleryPage, Scene, SceneTitle, Section } from "./section";

/** 打印选项。 */
function PrintScene() {
  const options: [string, boolean][] = [
    ["双面打印", true],
    ["打印页码", true],
    ["只打印选中的内容", false],
  ];
  return (
    <Scene class="max-w-sm gap-5 p-6">
      <SceneTitle title="打印" detail="季度总结.pdf，共 12 页" />
      <Field>
        <Label>份数</Label>
        <Input defaultValue="2" keyboardType="number-pad" />
      </Field>
      <Separator />
      <View class="items-start gap-3">
        {options.map(([name, on]) => (
          <Label>
            <Checkbox defaultChecked={on} />
            {name}
          </Label>
        ))}
      </View>
      <Button>开始打印</Button>
    </Scene>
  );
}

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
  Showcase: PrintScene,
  Content: Labels,
};
