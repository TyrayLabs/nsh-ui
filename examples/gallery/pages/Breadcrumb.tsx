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
} from "tyray-nsh-ui";
import { type GalleryPage, Scene, Section } from "./section";

const tree: Record<string, string[]> = {
  "": ["设计", "合同", "照片"],
  设计: ["2026 新版", "图标", "品牌手册"],
  "设计/2026 新版": ["首页.fig", "登录页.fig", "配色说明.pdf"],
};

/** 文件管理：点文件夹进去，点面包屑回到上层。 */
function FilesScene() {
  const path = signal(["设计", "2026 新版"]);
  const inside = () => tree[path().join("/")] ?? [];
  return (
    <Scene class="max-w-lg">
      <View class="border-b border-border px-5 py-3.5">
        <Breadcrumb accessibilityLabel="文件位置">
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink onPress={() => path.set([])}>我的文件</BreadcrumbLink>
            </BreadcrumbItem>
            <Each of={path()}>
              {(name, i) => (
                <>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    {i() === path().length - 1 ? (
                      <BreadcrumbPage>{name()}</BreadcrumbPage>
                    ) : (
                      <BreadcrumbLink onPress={() => path.update((all) => all.slice(0, i() + 1))}>{name()}</BreadcrumbLink>
                    )}
                  </BreadcrumbItem>
                </>
              )}
            </Each>
          </BreadcrumbList>
        </Breadcrumb>
      </View>
      <View class="min-h-36 gap-0.5 p-2">
        <Each of={inside()}>
          {(name) => (
            <Button
              variant="ghost"
              class="justify-start px-3"
              iconStart={<Icon name={name().includes(".") ? "file" : "folder"} />}
              onPress={() => {
                if (!name().includes(".")) path.update((all) => [...all, name()]);
              }}
            >
              {name()}
            </Button>
          )}
        </Each>
        <If when={inside().length === 0}>
          <Text class="px-3 py-2 text-sm text-muted-foreground">这个文件夹是空的</Text>
        </If>
      </View>
    </Scene>
  );
}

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
  Showcase: FilesScene,
  Content: Breadcrumbs,
};
