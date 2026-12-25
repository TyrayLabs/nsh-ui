import { signal, Text, View } from "nsh";
import { Button, Field, FieldLabel, Icon, Input, Tabs, TabsContent, TabsList, TabsTrigger } from "tyray-nsh-ui";
import { type GalleryPage, Scene, SceneTitle, Section } from "./section";

/** 账号设置，两个标签页各有一张表单。 */
function AccountScene() {
  return (
    <Scene class="max-w-md gap-5 p-6">
      <SceneTitle title="账号设置" detail="修改后，其他设备也会更新。" />
      <Tabs defaultValue="info" class="gap-5">
        <TabsList class="w-full" accessibilityLabel="账号设置分类">
          <TabsTrigger value="info">基本资料</TabsTrigger>
          <TabsTrigger value="safety">安全</TabsTrigger>
        </TabsList>
        <TabsContent value="info">
          <View class="gap-4">
            <Field>
              <FieldLabel>昵称</FieldLabel>
              <Input defaultValue="林小满" />
            </Field>
            <Field>
              <FieldLabel>所在城市</FieldLabel>
              <Input defaultValue="杭州" />
            </Field>
            <Button>保存资料</Button>
          </View>
        </TabsContent>
        <TabsContent value="safety">
          <View class="gap-4">
            <Field>
              <FieldLabel>当前密码</FieldLabel>
              <Input masked />
            </Field>
            <Field>
              <FieldLabel>新密码</FieldLabel>
              <Input masked placeholder="至少 8 位" />
            </Field>
            <Button>更新密码</Button>
          </View>
        </TabsContent>
      </Tabs>
    </Scene>
  );
}

const project: [string, string, string][] = [
  ["overview", "概览", "本周完成 12 个任务，还有 3 个进行中。"],
  ["analytics", "分析", "页面浏览量比上个月增加了 8%。"],
  ["reports", "报告", "有 5 份报告可以下载。"],
];
const account: [string, string, string][] = [
  ["profile", "个人资料", "修改头像、昵称和简介。"],
  ["password", "密码", "上次修改密码是在三个月前。"],
  ["notifications", "通知", "选择要接收哪些邮件和提醒。"],
];

function Tabbed() {
  const section = signal("overview");
  return (
    <View class="gap-8">
      <Section title="默认">
        <Tabs defaultValue="overview">
          <TabsList accessibilityLabel="项目" testID="list">
            {project.map(([value, label]) => (
              <TabsTrigger value={value} testID={`tab-${value}`}>
                {label}
              </TabsTrigger>
            ))}
          </TabsList>
          {project.map(([value, , text]) => (
            <TabsContent value={value} testID={`content-${value}`}>
              {text}
            </TabsContent>
          ))}
        </Tabs>
      </Section>
      <Section title="线条">
        <Tabs value={section()} onChange={(e) => section.set(e.value)}>
          <TabsList variant="line" accessibilityLabel="项目">
            {project.map(([value, label]) => (
              <TabsTrigger value={value} testID={`line-${value}`}>
                {label}
              </TabsTrigger>
            ))}
          </TabsList>
          {project.map(([value, , text]) => (
            <TabsContent value={value}>{text}</TabsContent>
          ))}
        </Tabs>
        <Text class="text-sm text-muted-foreground">{`由应用控制，当前是“${project.find(([v]) => v === section())?.[1]}”。`}</Text>
      </Section>
      <Section title="竖向">
        <View class="flex-row gap-8">
          {(["default", "line"] as const).map((variant) => (
            <Tabs orientation="vertical" defaultValue="profile" class="flex-1 gap-4">
              <TabsList variant={variant} accessibilityLabel="账号设置">
                {account.map(([value, label]) => (
                  <TabsTrigger value={value} testID={`${variant}-${value}`}>
                    {label}
                  </TabsTrigger>
                ))}
              </TabsList>
              {account.map(([value, , text]) => (
                <TabsContent value={value}>{text}</TabsContent>
              ))}
            </Tabs>
          ))}
        </View>
      </Section>
      <Section title="图标和占满一行">
        <Tabs defaultValue="preview">
          <TabsList class="w-full" accessibilityLabel="查看方式">
            <TabsTrigger value="preview" iconStart={<Icon name="app-window" />}>
              预览
            </TabsTrigger>
            <TabsTrigger value="code" iconStart={<Icon name="code" />}>
              代码
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </Section>
      <Section title="禁用">
        <Tabs defaultValue="home">
          <TabsList accessibilityLabel="商店">
            <TabsTrigger value="home">首页</TabsTrigger>
            <TabsTrigger value="billing" disabled testID="tab-disabled">
              账单
            </TabsTrigger>
            <TabsTrigger value="members">成员</TabsTrigger>
          </TabsList>
        </Tabs>
      </Section>
    </View>
  );
}

export const tabsPage: GalleryPage = {
  id: "tabs",
  title: "标签页 Tabs",
  description: "在同一个地方的几块内容之间切换。",
  Showcase: AccountScene,
  Content: Tabbed,
};
