import { signal, Text, View } from "nsh";
import { Button, QRCode, type QRCodeStatus, Separator } from "tyray-nsh-ui";
import { type GalleryPage, Row, Scene, Section } from "./section";

/** 应用自己的图标，画成 SVG。 */
const logo = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><rect width="48" height="48" rx="12" fill="#171717"/><path d="M15 33V15l18 18V15" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
)}`;

/** 用手机扫码登录。 */
function LoginScene() {
  const status = signal<QRCodeStatus>("active");
  const steps = ["打开手机上的应用", "点右上角的扫一扫", "对准二维码，在手机上确认"];
  return (
    <Scene class="max-w-xl flex-row items-center gap-8 p-8">
      <QRCode
        value="https://example.com/login?ticket=9f27c1a4"
        size={184}
        icon={logo}
        status={status()}
        accessibilityLabel="登录二维码"
        onRefresh={() => status.set("active")}
      />
      <View class="min-w-0 flex-1 gap-4">
        <Text class="text-lg font-semibold text-card-foreground">扫码登录</Text>
        <View class="gap-2.5">
          {steps.map((step, i) => (
            <View class="flex-row items-center gap-2.5">
              <View class="size-5 items-center justify-center rounded-full bg-muted">
                <Text class="text-xs font-medium text-muted-foreground">{i + 1}</Text>
              </View>
              <Text class="min-w-0 flex-1 text-sm text-muted-foreground">{step}</Text>
            </View>
          ))}
        </View>
        <Separator />
        <Button variant="link" class="self-start px-0" onPress={() => status.set(status() === "active" ? "scanned" : "active")}>
          {status() === "active" ? "模拟手机扫码" : "换一个账号"}
        </Button>
      </View>
    </Scene>
  );
}

function QRCodes() {
  const expired = signal(true);
  return (
    <View class="gap-8">
      <Section title="基本用法">
        <QRCode testID="basic" value="https://nsh.dev" />
      </Section>
      <Section title="带图标">
        <Row>
          <QRCode testID="with-icon" value="https://github.com/TyrayLabs/tyray-nsh-ui" icon={logo} />
        </Row>
        <Text class="text-sm text-muted-foreground">放了图标会自动用最高的纠错等级，中间被挡住也能扫。</Text>
      </Section>
      <Section title="大小">
        <Row>
          <QRCode testID="small" value="https://nsh.dev" size={112} />
          <QRCode value="https://nsh.dev" size={160} />
          <QRCode value="https://nsh.dev" size={208} />
        </Row>
      </Section>
      <Section title="纠错等级">
        <Row>
          {(["L", "M", "Q", "H"] as const).map((level) => (
            <View class="items-center gap-2">
              <QRCode value="https://ui.shadcn.com/docs/components/base/accordion" level={level} size={136} />
              <Text class="text-xs text-muted-foreground">{level}</Text>
            </View>
          ))}
        </Row>
      </Section>
      <Section title="状态">
        <Row>
          <QRCode
            testID="expired"
            value="https://nsh.dev"
            status={expired() ? "expired" : "active"}
            onRefresh={() => expired.set(false)}
          />
          <QRCode testID="loading" value="https://nsh.dev" status="loading" />
          <QRCode testID="scanned" value="https://nsh.dev" status="scanned" />
        </Row>
      </Section>
      <Section title="没有边框">
        <QRCode value="https://nsh.dev" bordered={false} />
      </Section>
      <Section title="内容太长">
        <QRCode testID="too-long" value={"长".repeat(1000)} />
      </Section>
    </View>
  );
}

export const qrCodePage: GalleryPage = {
  id: "qr-code",
  title: "二维码 QRCode",
  description: "把文字或网址变成能扫的码。",
  Showcase: LoginScene,
  Content: QRCodes,
};
