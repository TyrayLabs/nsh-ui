import { signal, Text, View } from "nsh";
import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Button,
  DropdownMenu,
  DropdownMenuItem,
  Icon,
} from "nsh-ui";
import { type GalleryPage, Section } from "./section";

function Breadcrumbs() {
  const visited = signal("还没有跳转。");
  const go = (page: string) => () => visited.set(`跳转到“${page}”。`);
  return (
    <View class="gap-8">
      <Section title="基本">
        <Breadcrumb testID="basic">
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink onPress={go("首页")} testID="home">
                首页
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator testID="separator" />
            <BreadcrumbItem>
              <BreadcrumbLink onPress={go("组件")} testID="components">
                组件
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage testID="current">面包屑</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <Text class="text-sm text-muted-foreground">{visited()}</Text>
      </Section>
      <Section title="自定义分隔">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink onPress={go("设置")}>设置</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator>/</BreadcrumbSeparator>
            <BreadcrumbItem>
              <BreadcrumbLink onPress={go("团队")}>团队</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator>/</BreadcrumbSeparator>
            <BreadcrumbItem>
              <BreadcrumbPage>成员</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </Section>
      <Section title="省略中间几层">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink onPress={go("首页")} accessibilityLabel="首页">
                <Icon name="house" />
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <DropdownMenu
                trigger={
                  <Button variant="ghost" size="icon-xs" testID="more" accessibilityLabel="显示中间几层">
                    <BreadcrumbEllipsis />
                  </Button>
                }
              >
                {["财务", "账单"].map((name) => (
                  <DropdownMenuItem onSelect={go(name)}>{name}</DropdownMenuItem>
                ))}
              </DropdownMenu>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink onPress={go("2026 年")}>2026 年</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>十二月账单</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </Section>
    </View>
  );
}

export const breadcrumbPage: GalleryPage = {
  id: "breadcrumb",
  title: "面包屑 Breadcrumb",
  description: "当前页在哪一层，以及回到上层的链接。",
  Content: Breadcrumbs,
};
