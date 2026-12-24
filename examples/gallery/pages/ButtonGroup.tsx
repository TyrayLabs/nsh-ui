import { signal, Text, View } from "nsh";
import { Popover } from "nsh/base";
import { ButtonGroup, ButtonGroupButton, ButtonGroupSeparator, ButtonGroupText, Icon } from "nsh-ui";
import { type GalleryPage, Row, Section } from "./section";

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
  Content: ButtonGroups,
};
