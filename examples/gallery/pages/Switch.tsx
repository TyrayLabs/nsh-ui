import { signal, Text, View } from "nsh";
import { Field, FieldContent, FieldDescription, FieldError, FieldGroup, FieldLabel, FieldTitle, Label, Switch } from "nsh-ui";
import { type GalleryPage, Row, Section } from "./section";

function Switches() {
  const airplane = signal(false);
  return (
    <View class="gap-8">
      <Section title="基本">
        <View class="items-start">
          <Label testID="airplane-label">
            <Switch testID="airplane" checked={airplane()} onChange={({ checked }) => airplane.set(checked)} />
            飞行模式
          </Label>
        </View>
        <Text class="text-sm text-muted-foreground">{airplane() ? "无线网络和蓝牙已关闭。" : "网络正常。"}</Text>
      </Section>
      <Section title="大小">
        <Row>
          <Switch size="sm" testID="size-sm" defaultChecked accessibilityLabel="小" />
          <Switch testID="size-default" defaultChecked accessibilityLabel="默认" />
        </Row>
      </Section>
      <Section title="状态">
        <Row>
          <Switch testID="off" accessibilityLabel="关" />
          <Switch testID="on" defaultChecked accessibilityLabel="开" />
          <Switch testID="disabled" disabled accessibilityLabel="关，禁用" />
          <Switch testID="disabled-on" disabled defaultChecked accessibilityLabel="开，禁用" />
          <Switch testID="invalid" invalid accessibilityLabel="关，出错" />
        </Row>
      </Section>
      <Section title="带说明">
        <FieldGroup>
          <Field orientation="horizontal">
            <FieldContent>
              <FieldLabel>跨设备共享专注状态</FieldLabel>
              <FieldDescription>在一台设备上打开专注，其他设备也会安静下来。</FieldDescription>
            </FieldContent>
            <Switch testID="focus" />
          </Field>
          <Field orientation="horizontal" invalid>
            <FieldContent>
              <FieldLabel>允许定位</FieldLabel>
              <FieldError>打开后才能查找附近的门店。</FieldError>
            </FieldContent>
            <Switch />
          </Field>
        </FieldGroup>
      </Section>
      <Section title="选项卡片">
        <FieldLabel testID="card">
          <Field orientation="horizontal">
            <FieldContent>
              <FieldTitle>省电模式</FieldTitle>
              <FieldDescription>降低屏幕亮度，暂停后台同步。</FieldDescription>
            </FieldContent>
            <Switch testID="card-switch" defaultChecked />
          </Field>
        </FieldLabel>
      </Section>
    </View>
  );
}

export const switchPage: GalleryPage = {
  id: "switch",
  title: "开关 Switch",
  description: "打开或关闭一项设置，立即生效。",
  Content: Switches,
};
