import { signal, Text, View } from "nsh";
import { Popover } from "nsh/base";
import { Avatar, ButtonGroup, ButtonGroupButton, ButtonGroupSeparator, ButtonGroupText, Icon } from "tyray-nsh-ui";
import { portrait } from "./sample";
import { type GalleryPage, Row, Scene, Section } from "./section";

const mails = [
  {
    from: "周远",
    tone: "#a58b74",
    time: "上午 9:24",
    subject: "周五的发布安排",
    body: "安装包已经传好，周五上午十点开始推送。发布说明还差一段升级提示，你下班前补上就行。",
  },
  {
    from: "林晓",
    tone: "#7d8fa8",
    time: "昨天",
    subject: "新版图标定稿",
    body: "浅色和深色两套都放在共享文件夹里了，尺寸从 16 到 512 都有。有不清楚的地方直接回我。",
  },
  {
    from: "陈默",
    tone: "#7f9a86",
    time: "周一",
    subject: "上海的会议室订好了",
    body: "周三下午两点，三楼的大会议室，能坐十二个人。投影和白板都有，电脑带上转接头。",
  },
];

/** 邮件窗口的工具栏。 */
function MailScene() {
  const index = signal(0);
  const mail = () => mails[index()];
  return (
    <Scene class="max-w-xl">
      <View class="flex-row flex-wrap items-center gap-2 border-b border-border p-3">
        <ButtonGroup accessibilityLabel="处理邮件">
          <ButtonGroupButton variant="outline" iconStart={<Icon name="archive" />}>
            归档
          </ButtonGroupButton>
          <ButtonGroupButton variant="outline" iconStart={<Icon name="clock" />}>
            稍后
          </ButtonGroupButton>
          <ButtonGroupButton variant="outline" size="icon" accessibilityLabel="删除">
            <Icon name="trash-2" />
          </ButtonGroupButton>
        </ButtonGroup>
        <View class="flex-1" />
        <ButtonGroup accessibilityLabel="切换邮件">
          <ButtonGroupText>{`${index() + 1} / ${mails.length}`}</ButtonGroupText>
          <ButtonGroupButton
            variant="outline"
            size="icon"
            accessibilityLabel="上一封"
            disabled={index() === 0}
            onPress={() => index.update((n) => n - 1)}
          >
            <Icon name="chevron-left" />
          </ButtonGroupButton>
          <ButtonGroupButton
            variant="outline"
            size="icon"
            accessibilityLabel="下一封"
            disabled={index() === mails.length - 1}
            onPress={() => index.update((n) => n + 1)}
          >
            <Icon name="chevron-right" />
          </ButtonGroupButton>
        </ButtonGroup>
      </View>
      <View class="gap-4 p-5">
        <View class="flex-row items-center gap-3">
          <Avatar name={mail().from} src={portrait(mail().tone)} />
          <View class="min-w-0 flex-1">
            <Text class="text-sm font-medium text-card-foreground">{mail().from}</Text>
            <Text class="text-xs text-muted-foreground">发给我</Text>
          </View>
          <Text class="text-xs text-muted-foreground">{mail().time}</Text>
        </View>
        <View class="gap-1.5">
          <Text class="text-base font-semibold text-card-foreground">{mail().subject}</Text>
          <Text class="text-sm text-muted-foreground">{mail().body}</Text>
        </View>
      </View>
    </Scene>
  );
}

function ButtonGroups() {
  const count = signal(1);
  return (
    <View class="gap-8">
      <Section title="基本">
        <Row>
          <ButtonGroup accessibilityLabel="邮件操作" testID="mail">
            <ButtonGroupButton variant="outline" testID="mail-first">
              归档
            </ButtonGroupButton>
            <ButtonGroupButton variant="outline" testID="mail-middle">
              举报
            </ButtonGroupButton>
            <ButtonGroupButton variant="outline" testID="mail-last">
              稍后提醒
            </ButtonGroupButton>
          </ButtonGroup>
          <ButtonGroup>
            <ButtonGroupButton variant="outline">只有一个</ButtonGroupButton>
          </ButtonGroup>
        </Row>
      </Section>
      <Section title="大小">
        <Row>
          <ButtonGroup>
            <ButtonGroupButton variant="outline" size="sm">
              日
            </ButtonGroupButton>
            <ButtonGroupButton variant="outline" size="sm">
              周
            </ButtonGroupButton>
            <ButtonGroupButton variant="outline" size="icon-sm" accessibilityLabel="选择日期">
              <Icon name="calendar" />
            </ButtonGroupButton>
          </ButtonGroup>
          <ButtonGroup>
            <ButtonGroupButton variant="outline">日</ButtonGroupButton>
            <ButtonGroupButton variant="outline">周</ButtonGroupButton>
            <ButtonGroupButton variant="outline" size="icon" accessibilityLabel="选择日期">
              <Icon name="calendar" />
            </ButtonGroupButton>
          </ButtonGroup>
          <ButtonGroup>
            <ButtonGroupButton variant="outline" size="lg">
              日
            </ButtonGroupButton>
            <ButtonGroupButton variant="outline" size="lg">
              周
            </ButtonGroupButton>
            <ButtonGroupButton variant="outline" size="icon-lg" accessibilityLabel="选择日期">
              <Icon name="calendar" />
            </ButtonGroupButton>
          </ButtonGroup>
        </Row>
      </Section>
      <Section title="分隔线">
        <Row>
          <ButtonGroup>
            <ButtonGroupButton variant="secondary">复制</ButtonGroupButton>
            <ButtonGroupSeparator testID="separator" />
            <ButtonGroupButton variant="secondary">粘贴</ButtonGroupButton>
          </ButtonGroup>
          <ButtonGroup>
            <ButtonGroupButton variant="secondary">发布</ButtonGroupButton>
            <ButtonGroupSeparator />
            <Popover
              align="end"
              offset={4}
              margin={8}
              popupClass="rounded-lg bg-popover p-2.5 shadow-md ring-1 ring-foreground/10"
              trigger={
                <ButtonGroupButton
                  variant="secondary"
                  size="icon"
                  testID="publish-more"
                  accessibilityLabel="更多发布方式"
                >
                  <Icon name="chevron-down" />
                </ButtonGroupButton>
              }
            >
              <Text class="text-sm text-popover-foreground">也可以定时发布，或先存成草稿。</Text>
            </Popover>
          </ButtonGroup>
        </Row>
      </Section>
      <Section title="带文字">
        <Row>
          <ButtonGroup accessibilityLabel="数量">
            <ButtonGroupButton
              variant="outline"
              size="icon"
              testID="less"
              accessibilityLabel="减少"
              disabled={count() === 0}
              onPress={() => count.update((n) => n - 1)}
            >
              <Icon name="minus" />
            </ButtonGroupButton>
            <ButtonGroupText testID="count">{`${count()} 件`}</ButtonGroupText>
            <ButtonGroupButton
              variant="outline"
              size="icon"
              testID="more"
              accessibilityLabel="增加"
              onPress={() => count.update((n) => n + 1)}
            >
              <Icon name="plus" />
            </ButtonGroupButton>
          </ButtonGroup>
          <ButtonGroup>
            <ButtonGroupText>
              <Icon name="git-branch" />
              main
            </ButtonGroupText>
            <ButtonGroupButton variant="outline" size="icon" accessibilityLabel="复制分支名">
              <Icon name="copy" />
            </ButtonGroupButton>
          </ButtonGroup>
        </Row>
      </Section>
      <Section title="几组放在一起">
        <ButtonGroup class="gap-2">
          <ButtonGroup>
            <ButtonGroupButton variant="outline">1</ButtonGroupButton>
            <ButtonGroupButton variant="outline">2</ButtonGroupButton>
            <ButtonGroupButton variant="outline">3</ButtonGroupButton>
          </ButtonGroup>
          <ButtonGroup>
            <ButtonGroupButton variant="outline" size="icon" accessibilityLabel="上一页">
              <Icon name="arrow-left" />
            </ButtonGroupButton>
            <ButtonGroupButton variant="outline" size="icon" accessibilityLabel="下一页">
              <Icon name="arrow-right" />
            </ButtonGroupButton>
          </ButtonGroup>
        </ButtonGroup>
      </Section>
      <Section title="竖向">
        <Row>
          <ButtonGroup orientation="vertical" accessibilityLabel="缩放">
            <ButtonGroupButton variant="outline" size="icon" testID="zoom-in" accessibilityLabel="放大">
              <Icon name="plus" />
            </ButtonGroupButton>
            <ButtonGroupButton variant="outline" size="icon" testID="zoom-out" accessibilityLabel="缩小">
              <Icon name="minus" />
            </ButtonGroupButton>
          </ButtonGroup>
          <ButtonGroup orientation="vertical">
            <ButtonGroupButton variant="secondary">上移</ButtonGroupButton>
            <ButtonGroupSeparator orientation="horizontal" />
            <ButtonGroupButton variant="secondary">下移</ButtonGroupButton>
          </ButtonGroup>
        </Row>
      </Section>
    </View>
  );
}

export const buttonGroupPage: GalleryPage = {
  id: "button-group",
  title: "按钮组 ButtonGroup",
  description: "把相关的按钮拼成一整条。",
  Showcase: MailScene,
  Content: ButtonGroups,
};
