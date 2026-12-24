import { signal, Text, View } from "nsh";
import {
  Icon,
  type IconName,
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "nsh-ui";
import { type GalleryPage, Section } from "./section";

const start: [string, string][] = [
  ["介绍", "这套组件是什么，适合做什么样的应用。"],
  ["安装", "把组件库加进项目，配置主题。"],
  ["排版", "标题、段落和列表的样式。"],
];
const components: [string, string][] = [
  ["对话框", "打断用户，显示重要内容并等待回应。"],
  ["悬停卡片", "鼠标停在链接上时，先看一眼内容。"],
  ["进度条", "显示一个任务完成了多少。"],
  ["滚动区域", "内容放不下时可以滚动。"],
  ["标签页", "一次显示几块内容中的一块。"],
  ["提示", "鼠标停在控件上时出现的小标签。"],
];
const tasks: [IconName, string][] = [
  ["circle-alert", "待整理"],
  ["circle-dashed", "准备做"],
  ["circle-check", "已完成"],
];

function Entry(props: { title: string; description: string; onPress: () => void }) {
  return (
    <NavigationMenuLink onPress={props.onPress}>
      <View class="min-w-0 flex-1 gap-1">
        <Text class="text-sm font-medium">{props.title}</Text>
        <Text class="line-clamp-2 text-sm text-muted-foreground">{props.description}</Text>
      </View>
    </NavigationMenuLink>
  );
}

function NavigationMenus() {
  const visited = signal("还没有打开页面。");
  const go = (page: string) => () => visited.set(`打开了“${page}”。`);
  return (
    <View class="gap-8">
      <Section title="基本">
        <NavigationMenu testID="menu">
          <NavigationMenuList>
            <NavigationMenuItem
              class="w-96"
              trigger={<NavigationMenuTrigger testID="start">开始使用</NavigationMenuTrigger>}
            >
              {start.map(([title, description]) => (
                <Entry title={title} description={description} onPress={go(title)} />
              ))}
            </NavigationMenuItem>
            <NavigationMenuItem
              trigger={<NavigationMenuTrigger testID="components">组件</NavigationMenuTrigger>}
              class="w-lg flex-row flex-wrap"
            >
              {components.map(([title, description]) => (
                <View class="w-1/2">
                  <Entry title={title} description={description} onPress={go(title)} />
                </View>
              ))}
            </NavigationMenuItem>
            <NavigationMenuItem class="w-48" trigger={<NavigationMenuTrigger>任务</NavigationMenuTrigger>}>
              {tasks.map(([icon, title]) => (
                <NavigationMenuLink onPress={go(title)}>
                  <Icon name={icon} />
                  <Text>{title}</Text>
                </NavigationMenuLink>
              ))}
            </NavigationMenuItem>
            <NavigationMenuItem>
              <NavigationMenuLink testID="docs" onPress={go("文档")}>
                文档
              </NavigationMenuLink>
            </NavigationMenuItem>
          </NavigationMenuList>
        </NavigationMenu>
        <Text class="text-sm text-muted-foreground">{visited()}</Text>
      </Section>
      <Section title="当前页和禁用">
        <NavigationMenu accessibilityLabel="网站">
          <NavigationMenuList>
            <NavigationMenuItem>
              <NavigationMenuLink current testID="current">
                首页
              </NavigationMenuLink>
            </NavigationMenuItem>
            <NavigationMenuItem>
              <NavigationMenuLink>价格</NavigationMenuLink>
            </NavigationMenuItem>
            <NavigationMenuItem
              trigger={
                <NavigationMenuTrigger disabled testID="disabled">
                  更多
                </NavigationMenuTrigger>
              }
            />
          </NavigationMenuList>
        </NavigationMenu>
      </Section>
    </View>
  );
}

export const navigationMenuPage: GalleryPage = {
  id: "navigation-menu",
  title: "导航菜单 NavigationMenu",
  description: "一排链接，其中一些按下后弹出面板。",
  Content: NavigationMenus,
};
