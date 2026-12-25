import { type JSX, signal, Text, View } from "nsh";
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  Icon,
  type IconName,
} from "tyray-nsh-ui";
import { type GalleryPage, Scene, Section } from "./section";

const files: [IconName, string][] = [
  ["folder", "合同"],
  ["folder", "照片"],
  ["file-text", "会议记录.docx"],
  ["table", "报价单.xlsx"],
];

/** 文件夹窗口，在文件上按右键出现菜单。 */
function FolderScene() {
  const last = signal("在文件上按右键，手机上长按");
  return (
    <Scene class="max-w-lg">
      <View class="flex-row items-center gap-2 border-b border-border px-5 py-3">
        <Icon name="folder-open" class="size-4 tint-muted-foreground" />
        <Text class="text-sm font-medium text-card-foreground">工作资料</Text>
      </View>
      <View class="flex-row flex-wrap gap-2 p-4">
        {files.map(([icon, name]) => (
          <ContextMenu
            popupClass="w-44"
            trigger={
              <View
                focusable
                accessibilityLabel={name}
                class="w-28 items-center gap-2 rounded-lg border border-transparent p-3 outline-none hover:bg-muted focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <Icon name={icon} class="size-8 tint-muted-foreground" />
                <Text class="truncate text-xs text-card-foreground">{name}</Text>
              </View>
            }
          >
            <ContextMenuItem onSelect={() => last.set(`打开了${name}`)}>
              <Icon name="folder-open" />
              打开
              <ContextMenuShortcut>Enter</ContextMenuShortcut>
            </ContextMenuItem>
            <ContextMenuItem onSelect={() => last.set(`复制了${name}`)}>
              <Icon name="copy" />
              复制
              <ContextMenuShortcut>Ctrl+C</ContextMenuShortcut>
            </ContextMenuItem>
            <ContextMenuSeparator />
            <ContextMenuItem variant="destructive" onSelect={() => last.set(`把${name}移到了回收站`)}>
              <Icon name="trash" />
              移到回收站
            </ContextMenuItem>
          </ContextMenu>
        ))}
      </View>
      <Text class="border-t border-border px-5 py-2.5 text-xs text-muted-foreground">{last()}</Text>
    </Scene>
  );
}

/** 响应右键的虚线区域。 */
function Area(props: { testID: string; children: JSX.Element }) {
  return (
    <View
      testID={props.testID}
      focusable
      accessibilityLabel={String(props.children)}
      class="h-36 items-center justify-center rounded-xl border border-dashed border-border outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <Text class="text-sm text-muted-foreground">{props.children}</Text>
    </View>
  );
}

function ContextMenus() {
  const chosen = signal("还没有选择");
  const bookmarks = signal(true);
  const urls = signal(false);
  const person = signal("lin");
  const pick = (name: string) => () => chosen.set(`选了：${name}`);
  return (
    <View class="gap-8">
      <Section title="默认">
        <ContextMenu popupClass="w-48" trigger={<Area testID="area">在这里按右键</Area>}>
          <ContextMenuItem testID="item-back" onSelect={pick("后退")}>
            后退
            <ContextMenuShortcut>Alt+←</ContextMenuShortcut>
          </ContextMenuItem>
          <ContextMenuItem disabled testID="item-forward">
            前进
            <ContextMenuShortcut>Alt+→</ContextMenuShortcut>
          </ContextMenuItem>
          <ContextMenuItem onSelect={pick("重新加载")}>
            重新加载
            <ContextMenuShortcut>Ctrl+R</ContextMenuShortcut>
          </ContextMenuItem>
          <ContextMenuSub trigger="更多工具" testID="sub">
            <ContextMenuItem onSelect={pick("保存网页")}>保存网页</ContextMenuItem>
            <ContextMenuItem onSelect={pick("创建快捷方式")}>创建快捷方式</ContextMenuItem>
            <ContextMenuSeparator />
            <ContextMenuItem onSelect={pick("开发者工具")}>开发者工具</ContextMenuItem>
          </ContextMenuSub>
          <ContextMenuSeparator />
          <ContextMenuCheckboxItem testID="item-bookmarks" checked={bookmarks()} onChange={(e) => bookmarks.set(e.checked)}>
            显示书签栏
          </ContextMenuCheckboxItem>
          <ContextMenuCheckboxItem checked={urls()} onChange={(e) => urls.set(e.checked)}>
            显示完整网址
          </ContextMenuCheckboxItem>
          <ContextMenuSeparator />
          <ContextMenuLabel>切换账号</ContextMenuLabel>
          <ContextMenuRadioGroup value={person()} onChange={(e) => person.set(e.value)}>
            <ContextMenuRadioItem value="lin">林一</ContextMenuRadioItem>
            <ContextMenuRadioItem value="zhou">周舟</ContextMenuRadioItem>
          </ContextMenuRadioGroup>
        </ContextMenu>
        <Text class="text-sm text-muted-foreground">{chosen()}</Text>
      </Section>
      <Section title="图标和危险操作">
        <ContextMenu popupClass="w-40" trigger={<Area testID="area-icons">在文件上按右键</Area>}>
          <ContextMenuItem onSelect={pick("复制")}>
            <Icon name="copy" />
            复制
          </ContextMenuItem>
          <ContextMenuItem onSelect={pick("剪切")}>
            <Icon name="scissors" />
            剪切
          </ContextMenuItem>
          <ContextMenuItem onSelect={pick("粘贴")}>
            <Icon name="clipboard-paste" />
            粘贴
          </ContextMenuItem>
          <ContextMenuSeparator />
          <ContextMenuItem variant="destructive" onSelect={pick("删除")}>
            <Icon name="trash" />
            删除
          </ContextMenuItem>
        </ContextMenu>
      </Section>
      <Section title="禁用">
        <ContextMenu disabled trigger={<Area testID="area-disabled">这里的右键菜单已禁用</Area>}>
          <ContextMenuItem>复制</ContextMenuItem>
        </ContextMenu>
      </Section>
    </View>
  );
}

export const contextMenuPage: GalleryPage = {
  id: "context-menu",
  title: "右键菜单 ContextMenu",
  description: "在内容上按右键或长按，列出可以对它做的操作。",
  Showcase: FolderScene,
  Content: ContextMenus,
};
