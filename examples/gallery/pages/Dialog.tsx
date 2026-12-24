import { signal, Text, View } from "nsh";
import { Button, Dialog, DialogBody, DialogClose, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "nsh-ui";
import { DemoField } from "./demo-field";
import { type GalleryPage, Row, Section } from "./section";

const terms = [
  "本协议说明你使用本服务时双方的权利和义务。注册账号即表示你已阅读并同意全部条款。",
  "你需要提供真实、准确的资料，并在资料变化时及时更新。账号只能由你本人使用，不能转让或出借。",
  "我们只收集提供服务所必需的信息，不会出售你的个人数据。你可以随时在设置里导出或删除自己的数据。",
  "你上传的内容归你所有。为了显示和备份，我们需要保存这些内容的副本，删除后会在 30 天内清除。",
  "请不要上传违法内容，不要干扰服务运行，也不要绕过访问限制。违反时我们可能暂停你的账号。",
  "付费套餐按月或按年收取。取消后，已付费的时间内仍可继续使用，到期后自动降为免费版。",
  "我们会尽力保证服务稳定，计划内的维护会提前三天通知。因不可抗力造成的中断不承担赔偿责任。",
  "条款有重要变化时，我们会通过邮件和站内消息提前通知你。继续使用表示接受新的条款。",
];

function Terms() {
  return <>{terms.map((text, i) => <Text class="text-sm leading-normal text-popover-foreground">{`${i + 1}. ${text}`}</Text>)}</>;
}

function Dialogs() {
  const open = signal(false);
  const reason = signal("还没有打开过");
  return (
    <View class="gap-8">
      <Section title="表单">
        <Row>
          <Dialog
            backdropTestID="backdrop"
            trigger={
              <Button variant="outline" testID="open-form">
                编辑资料
              </Button>
            }
          >
            <DialogHeader>
              <DialogTitle>编辑资料</DialogTitle>
              <DialogDescription>修改你的个人资料，完成后点保存。</DialogDescription>
            </DialogHeader>
            <DemoField label="姓名" value="陈小雨" testID="name" />
            <DemoField label="用户名" value="xiaoyu" />
            <DialogFooter>
              <DialogClose testID="cancel">取消</DialogClose>
              <DialogClose variant="default" testID="save">
                保存
              </DialogClose>
            </DialogFooter>
          </Dialog>
        </Row>
      </Section>
      <Section title="内容过长">
        <Row>
          <Dialog
            trigger={
              <Button variant="outline" testID="open-long">
                标题和按钮不动
              </Button>
            }
            testID="long"
          >
            <DialogHeader>
              <DialogTitle>服务条款</DialogTitle>
              <DialogDescription>请阅读后再继续。</DialogDescription>
            </DialogHeader>
            <DialogBody class="max-h-80" testID="body">
              <Terms />
            </DialogBody>
            <DialogFooter>
              <DialogClose>稍后再看</DialogClose>
              <DialogClose variant="default">同意</DialogClose>
            </DialogFooter>
          </Dialog>
          <Dialog trigger={<Button variant="outline">只有标题不动</Button>}>
            <DialogHeader>
              <DialogTitle>服务条款</DialogTitle>
            </DialogHeader>
            <DialogBody>
              <Terms />
            </DialogBody>
          </Dialog>
        </Row>
      </Section>
      <Section title="关闭按钮">
        <Row>
          <Dialog
            showCloseButton={false}
            trigger={
              <Button variant="outline" testID="open-plain">
                不显示右上角按钮
              </Button>
            }
          >
            <DialogHeader>
              <DialogTitle>已复制链接</DialogTitle>
              <DialogDescription>把它发给同事，对方打开后就能看到这份文档。点外面或按 Esc 关闭。</DialogDescription>
            </DialogHeader>
          </Dialog>
        </Row>
      </Section>
      <Section title="由应用控制">
        <Row>
          <Button variant="outline" testID="open-controlled" onPress={() => open.set(true)}>
            打开
          </Button>
          <Text class="text-sm text-muted-foreground">{reason()}</Text>
        </Row>
        <Dialog
          open={open()}
          onOpenChange={(e) => {
            open.set(e.open);
            reason.set(`上次关闭的原因：${e.reason}`);
          }}
          class="sm:max-w-md"
        >
          <DialogHeader>
            <DialogTitle>导出完成</DialogTitle>
            <DialogDescription>“三月报表.xlsx”已保存到下载文件夹。这个对话框更宽一档。</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose>好</DialogClose>
          </DialogFooter>
        </Dialog>
      </Section>
    </View>
  );
}

export const dialogPage: GalleryPage = {
  id: "dialog",
  title: "对话框 Dialog",
  description: "盖在页面上的窗口，处理完才能回到页面。",
  Content: Dialogs,
};
