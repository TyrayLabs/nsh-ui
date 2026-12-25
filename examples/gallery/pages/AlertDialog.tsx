import { signal, Text, View } from "nsh";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  Button,
  Icon,
} from "tyray-nsh-ui";
import { type GalleryPage, Row, Scene, SceneTitle, Section } from "./section";

/** 项目设置里的危险操作，删除前要确认。 */
function DangerScene() {
  const gone = signal(false);
  return (
    <Scene class="max-w-lg">
      <View class="p-6">
        <SceneTitle title="官网改版" detail={gone() ? "项目已删除" : "3 位成员，最后修改于昨天"}>
          {gone() ? (
            <Button variant="outline" size="sm" onPress={() => gone.set(false)}>
              恢复示例
            </Button>
          ) : null}
        </SceneTitle>
      </View>
      <View class="flex-row items-center gap-4 border-t border-border px-6 py-4">
        <View class="min-w-0 flex-1 gap-1">
          <Text class="text-sm font-medium text-card-foreground">归档项目</Text>
          <Text class="text-sm text-muted-foreground">不再出现在列表里，随时可以恢复。</Text>
        </View>
        <Button variant="outline" disabled={gone()}>
          归档
        </Button>
      </View>
      <View class="flex-row items-center gap-4 border-t border-border px-6 py-4">
        <View class="min-w-0 flex-1 gap-1">
          <Text class="text-sm font-medium text-card-foreground">删除项目</Text>
          <Text class="text-sm text-muted-foreground">文件和评论会一起删除，不能恢复。</Text>
        </View>
        <AlertDialog
          trigger={
            <Button variant="destructive" disabled={gone()}>
              删除项目
            </Button>
          }
        >
          <AlertDialogHeader>
            <AlertDialogTitle>删除“官网改版”？</AlertDialogTitle>
            <AlertDialogDescription>42 个文件和所有评论会永久删除，3 位成员都将无法访问。</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>保留项目</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onPress={() => gone.set(true)}>
              永久删除
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialog>
      </View>
    </Scene>
  );
}

function AlertDialogs() {
  const deleted = signal(0);
  const open = signal(false);
  const publishing = signal(false);
  return (
    <View class="gap-8">
      <Section title="默认">
        <Row>
          <AlertDialog
            backdropTestID="backdrop"
            trigger={
              <Button variant="outline" testID="open-basic">
                退出编辑
              </Button>
            }
          >
            <AlertDialogHeader>
              <AlertDialogTitle>放弃未保存的修改？</AlertDialogTitle>
              <AlertDialogDescription>离开后，这次的修改不会保留，也无法找回。</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel testID="cancel">继续编辑</AlertDialogCancel>
              <AlertDialogAction>放弃修改</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialog>
          <AlertDialog trigger={<Button variant="outline">带图标</Button>}>
            <AlertDialogHeader>
              <AlertDialogMedia>
                <Icon name="circle-fading-plus" />
              </AlertDialogMedia>
              <AlertDialogTitle>分享这个项目？</AlertDialogTitle>
              <AlertDialogDescription>知道链接的人都能查看和编辑这个项目。</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>取消</AlertDialogCancel>
              <AlertDialogAction>分享</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialog>
        </Row>
      </Section>
      <Section title="小">
        <Row>
          <AlertDialog size="sm" trigger={<Button variant="outline">小</Button>}>
            <AlertDialogHeader>
              <AlertDialogTitle>允许连接配件？</AlertDialogTitle>
              <AlertDialogDescription>允许这个 USB 配件连接到你的电脑吗？</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>不允许</AlertDialogCancel>
              <AlertDialogAction>允许</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialog>
          <AlertDialog
            size="sm"
            trigger={
              <Button variant="outline" testID="open-small">
                小，带图标
              </Button>
            }
          >
            <AlertDialogHeader>
              <AlertDialogMedia>
                <Icon name="bluetooth" />
              </AlertDialogMedia>
              <AlertDialogTitle>允许连接配件？</AlertDialogTitle>
              <AlertDialogDescription>允许这个蓝牙耳机连接到你的电脑吗？</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>不允许</AlertDialogCancel>
              <AlertDialogAction>允许</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialog>
        </Row>
      </Section>
      <Section title="危险操作">
        <Row>
          <AlertDialog
            size="sm"
            trigger={
              <Button variant="destructive" testID="open-delete">
                删除对话
              </Button>
            }
          >
            <AlertDialogHeader>
              <AlertDialogMedia class="bg-destructive/10 dark:bg-destructive/20">
                <Icon name="trash-2" class="tint-destructive" />
              </AlertDialogMedia>
              <AlertDialogTitle>删除这个对话？</AlertDialogTitle>
              <AlertDialogDescription>对话和里面的附件会永久删除，无法恢复。</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>取消</AlertDialogCancel>
              <AlertDialogAction variant="destructive" testID="confirm-delete" onPress={() => deleted.update((n) => n + 1)}>
                删除
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialog>
          <Text class="text-sm text-muted-foreground">{`已删除 ${deleted()} 个对话`}</Text>
        </Row>
      </Section>
      <Section title="等操作完成再关闭">
        <Row>
          <Button variant="outline" testID="open-publish" onPress={() => open.set(true)}>
            发布
          </Button>
        </Row>
        <AlertDialog open={open()} onOpenChange={(e) => open.set(e.open)}>
          <AlertDialogHeader>
            <AlertDialogTitle>发布这篇文章？</AlertDialogTitle>
            <AlertDialogDescription>发布后，所有订阅者都会收到通知。</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={publishing()}>取消</AlertDialogCancel>
            <AlertDialogAction
              testID="publish"
              closeOnPress={false}
              loading={publishing()}
              onPress={() => {
                publishing.set(true);
                setTimeout(() => {
                  publishing.set(false);
                  open.set(false);
                }, 1500);
              }}
            >
              {publishing() ? "正在发布" : "发布"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialog>
      </Section>
    </View>
  );
}

export const alertDialogPage: GalleryPage = {
  id: "alert-dialog",
  title: "确认对话框 AlertDialog",
  description: "重要操作前请用户确认，点外面不会关闭。",
  Showcase: DangerScene,
  Content: AlertDialogs,
};
