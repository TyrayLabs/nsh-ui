import { signal, Text, View } from "nsh";
import { Alert, AlertDescription, AlertTitle, Badge, Button, Icon } from "tyray-nsh-ui";
import { type GalleryPage, Scene, SceneTitle, Section } from "./section";

/** 账单页，扣款失败时在最上面提醒。 */
function BillingScene() {
  const paid = signal(false);
  return (
    <Scene class="max-w-lg gap-5 p-6">
      <SceneTitle title="账单" detail="团队版，每月 1 日扣款">
        <Badge variant={paid() ? "secondary" : "destructive"}>{paid() ? "正常" : "欠费"}</Badge>
      </SceneTitle>
      {paid() ? (
        <Alert icon={<Icon name="circle-check" />}>
          <AlertTitle>十二月的费用已经付清</AlertTitle>
          <AlertDescription>下次扣款是 1 月 1 日。</AlertDescription>
        </Alert>
      ) : (
        <Alert
          variant="destructive"
          icon={<Icon name="circle-alert" />}
          action={
            <Button size="xs" variant="outline" class="self-start" onPress={() => paid.set(true)}>
              重新扣款
            </Button>
          }
        >
          <AlertTitle>十二月的费用没有扣成功</AlertTitle>
          <AlertDescription>12 月 31 日前没有付清，团队会降为免费版。</AlertDescription>
        </Alert>
      )}
      <View class="gap-3 border-t border-border pt-5">
        {[
          ["8 位成员 × ¥39", "¥312.00"],
          ["额外存储 100 GB", "¥20.00"],
        ].map(([name, price]) => (
          <View class="flex-row justify-between">
            <Text class="text-sm text-muted-foreground">{name}</Text>
            <Text class="text-sm text-card-foreground tabular-nums">{price}</Text>
          </View>
        ))}
      </View>
    </Scene>
  );
}

function Alerts() {
  return (
    <View class="gap-8">
      <Section title="种类">
        <Alert testID="alert-default" icon={<Icon name="circle-check" />}>
          <AlertTitle>付款成功</AlertTitle>
          <AlertDescription>我们收到了 299 元，收据已发送到你的邮箱。</AlertDescription>
        </Alert>
        <Alert testID="alert-destructive" variant="destructive" icon={<Icon name="circle-alert" />}>
          <AlertTitle>付款失败</AlertTitle>
          <AlertDescription>银行卡已过期，请更换付款方式后重试。</AlertDescription>
        </Alert>
      </Section>
      <Section title="只有标题或说明">
        <Alert icon={<Icon name="info" />}>
          <AlertTitle>新版本已经下载好，重启后生效</AlertTitle>
        </Alert>
        <Alert>
          <AlertDescription>备份会在今晚 11 点自动开始，请保持电脑开机。</AlertDescription>
        </Alert>
      </Section>
      <Section title="带操作">
        <Alert
          icon={<Icon name="bell" />}
          action={
            <Button size="xs" class="self-start">
              开启
            </Button>
          }
        >
          <AlertTitle>通知已关闭</AlertTitle>
          <AlertDescription>开启后，任务完成时会提醒你。</AlertDescription>
        </Alert>
      </Section>
    </View>
  );
}

export const alertPage: GalleryPage = {
  id: "alert",
  title: "提示条 Alert",
  description: "在页面里提醒用户注意一件事。",
  Showcase: BillingScene,
  Content: Alerts,
};
