import { signal, Text, View } from "nsh";
import {
  Icon,
  Menubar,
  MenubarCheckboxItem,
  MenubarItem,
  MenubarMenu,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSeparator,
  MenubarShortcut,
  MenubarSub,
} from "tyray-nsh-ui";
import { type GalleryPage, Scene, Section } from "./section";

/** 写作软件的窗口，菜单栏在最上面。 */
function WriterScene() {
  const large = signal(false);
  const count = signal(true);
  return (
    <Scene class="max-w-xl">
      <View class="flex-row items-center border-b border-border p-1.5">
        <Menubar accessibilityLabel="写作软件菜单" class="border-transparent">
          <MenubarMenu trigger="文档">
            <MenubarItem>
              <Icon name="file-plus" />
              新建
              <MenubarShortcut>Ctrl+N</MenubarShortcut>
            </MenubarItem>
            <MenubarItem>
              <Icon name="folder-open" />
              打开…
              <MenubarShortcut>Ctrl+O</MenubarShortcut>
            </MenubarItem>
            <MenubarSeparator />
            <MenubarSub trigger="导出为">
              <MenubarItem>PDF</MenubarItem>
              <MenubarItem>Word</MenubarItem>
              <MenubarItem>网页</MenubarItem>
            </MenubarSub>
          </MenubarMenu>
          <MenubarMenu trigger="查看" popupClass="w-44">
            <MenubarCheckboxItem checked={large()} onChange={(e) => large.set(e.checked)}>
              大号文字
            </MenubarCheckboxItem>
            <MenubarCheckboxItem checked={count()} onChange={(e) => count.set(e.checked)}>
              显示字数
            </MenubarCheckboxItem>
          </MenubarMenu>
          <MenubarMenu trigger="窗口">
            <MenubarItem>最小化</MenubarItem>
            <MenubarItem>最大化</MenubarItem>
          </MenubarMenu>
        </Menubar>
      </View>
      <View class="min-h-44 gap-3 px-10 py-8">
        <Text class={`${large() ? "text-2xl" : "text-xl"} font-semibold text-card-foreground`}>出发之前</Text>
        <Text class={`${large() ? "text-lg" : "text-sm"} text-muted-foreground`}>
          行李收了三遍，最后还是多带了一件外套。山上的风比预报里大，向导说，宁可背着，也别到时候后悔。
        </Text>
      </View>
      <View class="min-h-8 flex-row items-center border-t border-border bg-muted/50 px-4">
        <Text class="text-xs text-muted-foreground">{count() ? "40 字，已保存" : "已保存"}</Text>
      </View>
    </Scene>
  );
}

function Menubars() {
  const chosen = signal("还没有选择");
  const bookmarks = signal(false);
  const urls = signal(true);
  const person = signal("lin");
  const pick = (name: string) => () => chosen.set(`选了：${name}`);
  return (
    <View class="gap-8">
      <Section title="默认">
        <Menubar testID="bar">
          <MenubarMenu trigger="文件" testID="menu-file">
            <MenubarItem testID="item-new" onSelect={pick("新标签页")}>
              新标签页
              <MenubarShortcut>Ctrl+T</MenubarShortcut>
            </MenubarItem>
            <MenubarItem onSelect={pick("新窗口")}>
              新窗口
              <MenubarShortcut>Ctrl+N</MenubarShortcut>
            </MenubarItem>
            <MenubarItem disabled>新的无痕窗口</MenubarItem>
            <MenubarSeparator />
            <MenubarSub trigger="分享">
              <MenubarItem onSelect={pick("邮件链接")}>邮件链接</MenubarItem>
              <MenubarItem onSelect={pick("信息")}>信息</MenubarItem>
              <MenubarItem onSelect={pick("便笺")}>便笺</MenubarItem>
            </MenubarSub>
            <MenubarSeparator />
            <MenubarItem onSelect={pick("打印")}>
              打印…
              <MenubarShortcut>Ctrl+P</MenubarShortcut>
            </MenubarItem>
          </MenubarMenu>
          <MenubarMenu trigger="编辑" testID="menu-edit">
            <MenubarItem testID="item-undo" onSelect={pick("撤销")}>
              <Icon name="rotate-ccw" />
              撤销
              <MenubarShortcut>Ctrl+Z</MenubarShortcut>
            </MenubarItem>
            <MenubarItem onSelect={pick("重做")}>
              <Icon name="rotate-cw" />
              重做
              <MenubarShortcut>Ctrl+Y</MenubarShortcut>
            </MenubarItem>
            <MenubarSeparator />
            <MenubarItem variant="destructive" onSelect={pick("清空")}>
              <Icon name="trash" />
              清空
            </MenubarItem>
          </MenubarMenu>
          <MenubarMenu trigger="显示" testID="menu-view" popupClass="w-44">
            <MenubarCheckboxItem checked={bookmarks()} onChange={(e) => bookmarks.set(e.checked)}>
              显示书签栏
            </MenubarCheckboxItem>
            <MenubarCheckboxItem checked={urls()} onChange={(e) => urls.set(e.checked)}>
              显示完整网址
            </MenubarCheckboxItem>
            <MenubarSeparator />
            <MenubarItem onSelect={pick("全屏")}>切换全屏</MenubarItem>
          </MenubarMenu>
          <MenubarMenu trigger="账号" testID="menu-account">
            <MenubarRadioGroup value={person()} onChange={(e) => person.set(e.value)}>
              <MenubarRadioItem value="lin">林一</MenubarRadioItem>
              <MenubarRadioItem value="zhou">周舟</MenubarRadioItem>
            </MenubarRadioGroup>
            <MenubarSeparator />
            <MenubarItem onSelect={pick("添加账号")}>添加账号…</MenubarItem>
          </MenubarMenu>
          <MenubarMenu trigger="帮助" disabled testID="menu-help">
            <MenubarItem>关于</MenubarItem>
          </MenubarMenu>
        </Menubar>
        <Text class="text-sm text-muted-foreground">{chosen()}</Text>
      </Section>
    </View>
  );
}

export const menubarPage: GalleryPage = {
  id: "menubar",
  title: "菜单栏 Menubar",
  description: "一行菜单，常见于桌面程序的顶部。",
  Showcase: WriterScene,
  Content: Menubars,
};
