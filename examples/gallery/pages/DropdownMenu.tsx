import { signal, Text, View } from "nsh";
import {
  Button,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  Icon,
  type IconName,
} from "tyray-nsh-ui";
import { type GalleryPage, Row, Scene, SceneTitle, Section } from "./section";

const documents: [IconName, string, string][] = [
  ["file-text", "产品路线图", "林晓，今天 10:20"],
  ["table", "十二月预算", "周远，昨天"],
  ["image", "首页配图", "陈默，12 月 21 日"],
];

/** 文档列表，每一行都有自己的菜单。 */
function DocumentsScene() {
  const starred = signal(["产品路线图"]);
  const star = (name: string) =>
    starred.update((all) => (all.includes(name) ? all.filter((item) => item !== name) : [...all, name]));
  return (
    <Scene class="max-w-md">
      <View class="px-5 py-4">
        <SceneTitle title="最近的文档">
          <DropdownMenu
            align="end"
            popupClass="w-40"
            trigger={
              <Button size="sm" iconEnd={<Icon name="chevron-down" />}>
                新建
              </Button>
            }
          >
            <DropdownMenuItem>
              <Icon name="file-text" />
              文字文档
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Icon name="table" />
              数据表
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <Icon name="upload" />
              上传文件
            </DropdownMenuItem>
          </DropdownMenu>
        </SceneTitle>
      </View>
      {documents.map(([icon, name, detail]) => (
        <View class="flex-row items-center gap-3 border-t border-border py-3 pr-3 pl-5">
          <Icon name={icon} class="size-4 tint-muted-foreground" />
          <View class="min-w-0 flex-1">
            <Text class="text-sm font-medium text-card-foreground">{name}</Text>
            <Text class="text-xs text-muted-foreground">{detail}</Text>
          </View>
          <If when={starred().includes(name)}>
            <Icon name="star" class="size-4 tint-muted-foreground" />
          </If>
          <DropdownMenu
            align="end"
            popupClass="w-40"
            trigger={
              <Button variant="ghost" size="icon-sm" accessibilityLabel={`对${name}的操作`}>
                <Icon name="ellipsis" />
              </Button>
            }
          >
            <DropdownMenuItem>
              <Icon name="pencil" />
              改名字
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => star(name)}>
              <Icon name="star" />
              {starred().includes(name) ? "取消星标" : "加星标"}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive">
              <Icon name="trash" />
              移到回收站
            </DropdownMenuItem>
          </DropdownMenu>
        </View>
      ))}
    </Scene>
  );
}

function DropdownMenus() {
  const chosen = signal("还没有选择");
  const statusBar = signal(true);
  const activity = signal(false);
  const position = signal("bottom");
  const pick = (name: string) => () => chosen.set(`选了：${name}`);
  return (
    <View class="gap-8">
      <Section title="默认">
        <Row>
          <DropdownMenu
            popupClass="w-56"
            testID="account"
            trigger={
              <Button variant="outline" testID="open-account">
                打开
              </Button>
            }
          >
            <DropdownMenuGroup>
              <DropdownMenuLabel>我的账号</DropdownMenuLabel>
              <DropdownMenuItem testID="item-profile" onSelect={pick("个人资料")}>
                个人资料
                <DropdownMenuShortcut>Ctrl+Shift+P</DropdownMenuShortcut>
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={pick("账单")}>
                账单
                <DropdownMenuShortcut>Ctrl+B</DropdownMenuShortcut>
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={pick("设置")}>
                设置
                <DropdownMenuShortcut>Ctrl+S</DropdownMenuShortcut>
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={pick("团队")}>团队</DropdownMenuItem>
            <DropdownMenuSub trigger="邀请成员" testID="sub">
              <DropdownMenuItem testID="item-mail" onSelect={pick("邮件")}>
                邮件
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={pick("短信")}>短信</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={pick("更多方式")}>更多方式</DropdownMenuItem>
            </DropdownMenuSub>
            <DropdownMenuSeparator />
            <DropdownMenuItem disabled testID="item-api">
              接口
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={pick("退出登录")}>退出登录</DropdownMenuItem>
          </DropdownMenu>
          <Text class="text-sm text-muted-foreground">{chosen()}</Text>
        </Row>
      </Section>
      <Section title="图标和危险操作">
        <Row>
          <DropdownMenu
            popupClass="w-40"
            trigger={
              <Button variant="outline" size="icon" testID="open-icons" accessibilityLabel="更多操作">
                <Icon name="ellipsis" />
              </Button>
            }
          >
            <DropdownMenuItem onSelect={pick("编辑")}>
              <Icon name="pencil" />
              编辑
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={pick("分享")}>
              <Icon name="share" />
              分享
            </DropdownMenuItem>
            <DropdownMenuItem inset onSelect={pick("重命名")}>
              重命名
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" testID="item-delete" onSelect={pick("删除")}>
              <Icon name="trash" />
              删除
            </DropdownMenuItem>
          </DropdownMenu>
        </Row>
      </Section>
      <Section title="勾选和单选">
        <Row>
          <DropdownMenu
            popupClass="w-40"
            trigger={
              <Button variant="outline" testID="open-checks">
                显示
              </Button>
            }
          >
            <DropdownMenuLabel>外观</DropdownMenuLabel>
            <DropdownMenuCheckboxItem testID="item-status" checked={statusBar()} onChange={(e) => statusBar.set(e.checked)}>
              状态栏
            </DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem testID="item-activity" checked={activity()} onChange={(e) => activity.set(e.checked)}>
              活动栏
            </DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem disabled checked={false}>
              浮动面板
            </DropdownMenuCheckboxItem>
          </DropdownMenu>
          <DropdownMenu
            popupClass="w-40"
            trigger={
              <Button variant="outline" testID="open-radio">
                面板位置
              </Button>
            }
          >
            <DropdownMenuLabel>面板位置</DropdownMenuLabel>
            <DropdownMenuRadioGroup value={position()} onChange={(e) => position.set(e.value)}>
              <DropdownMenuRadioItem value="top" testID="item-top">
                <Icon name="arrow-up" />
                上
              </DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="bottom" testID="item-bottom">
                <Icon name="arrow-down" />
                下
              </DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="right" disabled>
                <Icon name="arrow-right" />
                右
              </DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
          </DropdownMenu>
        </Row>
      </Section>
      <Section title="手机上的样子">
        <Row>
          <DropdownMenu
            presentation="sheet"
            trigger={
              <Button variant="outline" testID="open-sheet">
                底部面板
              </Button>
            }
          >
            <DropdownMenuItem onSelect={pick("复制链接")}>
              <Icon name="link" />
              复制链接
            </DropdownMenuItem>
            <DropdownMenuSub
              testID="sheet-sub"
              trigger={
                <>
                  <Icon name="folder" />
                  <Text>移动到</Text>
                </>
              }
            >
              <DropdownMenuItem onSelect={pick("工作")}>工作</DropdownMenuItem>
              <DropdownMenuItem onSelect={pick("生活")}>生活</DropdownMenuItem>
            </DropdownMenuSub>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" onSelect={pick("删除")}>
              <Icon name="trash" />
              删除
            </DropdownMenuItem>
          </DropdownMenu>
        </Row>
      </Section>
    </View>
  );
}

export const dropdownMenuPage: GalleryPage = {
  id: "dropdown-menu",
  title: "下拉菜单 DropdownMenu",
  description: "按下按钮后，列出可以执行的操作。",
  Showcase: DocumentsScene,
  Content: DropdownMenus,
};
