import { signal, Text, View } from "nsh";
import { Button, Field, FieldDescription, FieldError, FieldLabel, InputOTP } from "nsh-ui";
import { type GalleryPage, Row, Section } from "./section";

function Codes() {
  const code = signal("");
  const wrong = signal(false);
  return (
    <View class="gap-8">
      <Section title="短信验证码">
        <Field invalid={wrong()}>
          <FieldLabel testID="code-label">验证码</FieldLabel>
          <InputOTP
            testID="code"
            length={6}
            groups={2}
            value={code()}
            onChange={({ value }) => {
              code.set(value);
              wrong.set(false);
            }}
            onComplete={({ value }) => wrong.set(value !== "202500")}
          />
          <FieldDescription>已发送到 138****0000，10 分钟内有效。</FieldDescription>
          <FieldError>{wrong() ? "验证码不对，请重新输入。" : ""}</FieldError>
        </Field>
        <Row>
          <Button variant="outline" size="sm" testID="clear" onPress={() => code.set("")}>
            清空
          </Button>
          <Text class="text-sm text-muted-foreground">正确的验证码是 202500。</Text>
        </Row>
      </Section>
      <Section title="四位数字">
        <InputOTP testID="four" length={4} accessibilityLabel="取件码，4 位数字" />
      </Section>
      <Section title="字母和数字">
        <InputOTP
          testID="letters"
          length={9}
          groups={3}
          validationType="alphanumeric"
          defaultValue="NSH26"
          accessibilityLabel="激活码，9 位字母或数字"
        />
      </Section>
      <Section title="不显示内容">
        <InputOTP testID="masked" length={6} masked defaultValue="1234" accessibilityLabel="支付密码，6 位数字" />
      </Section>
      <Section title="状态">
        <Row>
          <InputOTP testID="disabled" length={6} groups={2} disabled defaultValue="123" accessibilityLabel="禁用的验证码" />
          <InputOTP testID="invalid" length={6} groups={2} invalid defaultValue="000000" accessibilityLabel="出错的验证码" />
        </Row>
      </Section>
    </View>
  );
}

export const inputOTPPage: GalleryPage = {
  id: "input-otp",
  title: "验证码 InputOTP",
  description: "逐位填写短信或验证器里的验证码。",
  Content: Codes,
};
