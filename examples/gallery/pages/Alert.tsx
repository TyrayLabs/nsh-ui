import { View } from "nsh";
import { Alert, AlertDescription, AlertTitle, Button, Icon } from "nsh-ui";
import { type GalleryPage, Section } from "./section";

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
  Content: Alerts,
};
