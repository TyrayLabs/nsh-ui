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
} from "nsh-ui";
import { type GalleryPage, Section } from "./section";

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
  Content: Menubars,
};
