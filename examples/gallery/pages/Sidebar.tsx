import type { JSX } from "nsh";
import { signal, Text, View } from "nsh";
import {
  Avatar,
  DropdownMenu,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  Icon,
  type IconName,
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarInset,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
  type SidebarVariant,
} from "nsh-ui";
import { portrait } from "./sample";
import { type GalleryPage, Section } from "./section";

const main: [IconName, string, number?][] = [
  ["inbox", "收件箱", 12],
  ["send", "已发送"],
  ["archive", "归档"],
  ["trash", "回收站"],
];
const projects = ["官网改版", "移动应用", "年度报告"];

/** 应用窗口的外框，演示用。 */
function Frame(props: { children: JSX.Element }) {
  return <View class="h-112 overflow-hidden rounded-lg border border-border">{props.children}</View>;
}

function Content(props: { title: string; testID: string; right?: boolean }) {
  return (
    <SidebarInset>
      <View class="flex-row items-center gap-2 border-b border-border p-2">
        <SidebarTrigger testID={props.testID}>
          <Icon name="panel-left" class={props.right ? "-scale-x-100" : ""} />
        </SidebarTrigger>
        <Text class="text-sm font-medium text-foreground">{props.title}</Text>
      </View>
      <View class="flex-1 gap-3 p-4">
        <View class="h-20 rounded-lg bg-muted/50" />
        <View class="flex-1 rounded-lg bg-muted/50" />
      </View>
    </SidebarInset>
  );
}

const teams: [string, string, IconName][] = [
  ["晴川科技", "企业版", "building-2"],
  ["北坡工作室", "团队版", "app-window"],
  ["个人空间", "免费版", "house"],
];
const platform: [string, IconName, string[]][] = [
  ["工作台", "terminal", ["历史记录", "收藏", "偏好"]],
  ["模型", "bot", ["写作", "翻译"]],
  ["文档", "file-text", ["入门", "教程", "更新记录"]],
];

/** 官网首屏的侧边栏：切换团队、可展开的菜单、项目操作和用户菜单。 */
function Workspace() {
  const team = signal(teams[0]);
  const page = signal("历史记录");
  const work = signal(["品牌手册", "春季活动", "客户回访"]);
  const mark = (icon: IconName) => (
    <View class="size-8 items-center justify-center rounded-lg bg-primary">
      <Icon name={icon} class="tint-primary-foreground" />
    </View>
  );
  return (
    <Frame>
      <SidebarProvider>
        <Sidebar collapsible="icon" testID="workspace">
          <SidebarHeader>
            <SidebarMenu>
              <SidebarMenuItem>
                <DropdownMenu
                  popupClass="w-56"
                  trigger={
                    <SidebarMenuButton
                      size="lg"
                      testID="team"
                      tooltip={team()[0]}
                      iconStart={mark(team()[2])}
                      iconEnd={<Icon name="chevrons-up-down" />}
                    >
                      <Text class="truncate font-medium">{team()[0]}</Text>
                      <Text class="truncate text-xs">{team()[1]}</Text>
                    </SidebarMenuButton>
                  }
                >
                  <DropdownMenuLabel>团队</DropdownMenuLabel>
                  {teams.map((item, i) => (
                    <DropdownMenuItem onSelect={() => team.set(item)}>
                      <Icon name={item[2]} />
                      {item[0]}
                      <DropdownMenuShortcut>{`${i + 1}`}</DropdownMenuShortcut>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenu>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>平台</SidebarGroupLabel>
              <SidebarMenu>
                {platform.map(([name, icon, children], i) => (
                  <SidebarMenuItem>
                    <SidebarMenuSub
                      defaultOpen={i < 2}
                      trigger={<SidebarMenuButton iconStart={<Icon name={icon} />}>{name}</SidebarMenuButton>}
                    >
                      {children.map((child) => (
                        <SidebarMenuSubItem>
                          <SidebarMenuSubButton isActive={page() === child} onPress={() => page.set(child)}>
                            {child}
                          </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                      ))}
                    </SidebarMenuSub>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroup>
            <SidebarGroup>
              <SidebarGroupLabel>项目</SidebarGroupLabel>
              <SidebarGroupAction
                testID="add-project"
                accessibilityLabel="新建项目"
                onPress={() => work.update((all) => [...all, `新项目 ${all.length + 1}`])}
              >
                <Icon name="plus" />
              </SidebarGroupAction>
              <SidebarGroupContent>
                <SidebarMenu>
                  <Each of={work()}>
                    {(name) => (
                      <SidebarMenuItem>
                        <SidebarMenuButton
                          testID={`project-${name()}`}
                          iconStart={<Icon name="folder" />}
                          isActive={page() === name()}
                          onPress={() => page.set(name())}
                        >
                          {name()}
                        </SidebarMenuButton>
                        <DropdownMenu
                          popupClass="w-40"
                          trigger={
                            <SidebarMenuAction showOnHover accessibilityLabel={`${name()}的更多操作`}>
                              <Icon name="ellipsis" />
                            </SidebarMenuAction>
                          }
                        >
                          <DropdownMenuItem onSelect={() => page.set(name())}>
                            <Icon name="folder-open" />
                            打开
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            variant="destructive"
                            onSelect={() => work.update((all) => all.filter((n) => n !== name()))}
                          >
                            <Icon name="trash" />
                            删除
                          </DropdownMenuItem>
                        </DropdownMenu>
                      </SidebarMenuItem>
                    )}
                  </Each>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
          <SidebarFooter>
            <DropdownMenu
              popupClass="w-56"
              placement="top"
              trigger={
                <SidebarMenuButton
                  size="lg"
                  testID="account"
                  tooltip="林晓"
                  iconStart={<Avatar name="林晓" src={portrait("#7d8fa8")} accessibilityLabel="" />}
                  iconEnd={<Icon name="chevrons-up-down" />}
                >
                  <Text class="truncate font-medium">林晓</Text>
                  <Text class="truncate text-xs">lin@example.com</Text>
                </SidebarMenuButton>
              }
            >
              <DropdownMenuGroup>
                <DropdownMenuItem>
                  <Icon name="badge-check" />
                  账号
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Icon name="bell" />
                  通知
                </DropdownMenuItem>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                <Icon name="log-out" />
                退出登录
              </DropdownMenuItem>
            </DropdownMenu>
          </SidebarFooter>
          <SidebarRail />
        </Sidebar>
        <Content title={page()} testID="toggle-workspace" />
      </SidebarProvider>
    </Frame>
  );
}

const notes: [IconName, string][] = [
  ["calendar", "今天"],
  ["star", "星标"],
  ["tag", "标签"],
  ["bookmark", "书签"],
];

/** 悬浮和内嵌两种外观，带搜索框和描边按钮。 */
function Look(props: { variant: SidebarVariant }) {
  const query = signal("");
  const page = signal("今天");
  return (
    <Frame>
      <SidebarProvider shortcut={null} testID={`frame-${props.variant}`}>
        <Sidebar variant={props.variant} testID={`look-${props.variant}`}>
          <SidebarHeader>
            <SidebarMenuButton variant="outline" iconStart={<Icon name="pencil" />}>
              写笔记
            </SidebarMenuButton>
            <SidebarInput
              testID={`search-${props.variant}`}
              accessibilityLabel="搜索菜单"
              placeholder="搜索"
              value={query()}
              onChange={({ value }) => query.set(value)}
            />
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarMenu>
                <Each of={notes.filter(([, name]) => name.includes(query()))} key={([icon]) => icon}>
                  {(item) => (
                    <SidebarMenuItem>
                      <SidebarMenuButton
                        iconStart={<Icon name={item()[0]} />}
                        isActive={page() === item()[1]}
                        onPress={() => page.set(item()[1])}
                      >
                        {item()[1]}
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  )}
                </Each>
              </SidebarMenu>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>
        <Content title={page()} testID={`toggle-${props.variant}`} />
      </SidebarProvider>
    </Frame>
  );
}

/** 菜单还在加载。 */
function Loading() {
  return (
    <View class="h-56 overflow-hidden rounded-lg border border-border">
      <SidebarProvider shortcut={null}>
        <Sidebar collapsible="none">
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>项目</SidebarGroupLabel>
              <SidebarMenu testID="skeletons">
                {[0, 1, 2, 3].map(() => (
                  <SidebarMenuItem>
                    <SidebarMenuSkeleton showIcon />
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>
        <SidebarInset />
      </SidebarProvider>
    </View>
  );
}

function Mail() {
  const page = signal("收件箱");
  return (
    <Frame>
      <SidebarProvider shortcut={null}>
        <Sidebar collapsible="icon" testID="sidebar">
          <SidebarHeader>
            <SidebarMenuButton
              size="lg"
              tooltip="晴川科技"
              iconStart={
                <View class="size-8 items-center justify-center rounded-lg bg-sidebar-primary">
                  <Icon name="mail" class="tint-sidebar-primary-foreground" />
                </View>
              }
              iconEnd={<Icon name="chevrons-up-down" />}
            >
              <Text class="truncate font-medium">晴川科技</Text>
              <Text class="truncate text-xs">企业版</Text>
            </SidebarMenuButton>
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel testID="group-label">邮件</SidebarGroupLabel>
              <SidebarMenu>
                {main.map(([icon, name, badge]) => (
                  <SidebarMenuItem>
                    <SidebarMenuButton
                      testID={`page-of-${icon}`}
                      iconStart={<Icon name={icon} />}
                      badge={badge}
                      isActive={page() === name}
                      onPress={() => page.set(name)}
                    >
                      {name}
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroup>
            <SidebarGroup>
              <SidebarGroupLabel>工作</SidebarGroupLabel>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuSub
                    defaultOpen
                    testID="projects"
                    trigger={
                      <SidebarMenuButton testID="projects-trigger" iconStart={<Icon name="folder" />}>
                        项目
                      </SidebarMenuButton>
                    }
                  >
                    {projects.map((name) => (
                      <SidebarMenuSubItem>
                        <SidebarMenuSubButton isActive={page() === name} onPress={() => page.set(name)}>
                          {name}
                        </SidebarMenuSubButton>
                      </SidebarMenuSubItem>
                    ))}
                  </SidebarMenuSub>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton disabled iconStart={<Icon name="calendar" />}>
                    日历
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroup>
          </SidebarContent>
          <SidebarSeparator />
          <SidebarFooter>
            <SidebarMenuButton iconStart={<Icon name="settings" />}>设置</SidebarMenuButton>
          </SidebarFooter>
        </Sidebar>
        <Content title={page()} testID="toggle-sidebar" />
      </SidebarProvider>
    </Frame>
  );
}

function Outline() {
  const chapter = signal("概述");
  return (
    <Frame>
      <SidebarProvider shortcut={null}>
        <Content title={`产品手册：${chapter()}`} testID="toggle-outline" right />
        <Sidebar side="right" accessibilityLabel="目录" testID="outline">
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>目录</SidebarGroupLabel>
              <SidebarMenu>
                {["概述", "快速上手", "常见问题", "更新记录"].map((name) => (
                  <SidebarMenuItem>
                    <SidebarMenuButton size="sm" isActive={chapter() === name} onPress={() => chapter.set(name)}>
                      {name}
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>
      </SidebarProvider>
    </Frame>
  );
}

function Sidebars() {
  return (
    <View class="gap-8">
      <Section title="切换团队、展开菜单、用户菜单（Ctrl+B 收起）">
        <Workspace />
      </Section>
      <Section title="悬浮">
        <Look variant="floating" />
      </Section>
      <Section title="内嵌">
        <Look variant="inset" />
      </Section>
      <Section title="加载中">
        <Loading />
      </Section>
      <Section title="带数字和分隔线">
        <Mail />
      </Section>
      <Section title="在右边，收起后整个收走">
        <Outline />
      </Section>
    </View>
  );
}

export const sidebarPage: GalleryPage = {
  id: "sidebar",
  title: "侧边栏 Sidebar",
  description: "应用的主要导航，可以收起。",
  Content: Sidebars,
};
