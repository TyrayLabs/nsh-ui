import { signal, Text, View } from "nsh";
import { Badge, Button, type ButtonSize, type ButtonVariant, Icon, Spinner } from "tyray-nsh-ui";
import { type GalleryPage, Row, Scene, Section } from "./section";

/** 发布新版本。 */
function ReleaseScene() {
  const state = signal<"ready" | "sending" | "done">("ready");
  const publish = () => {
    state.set("sending");
    setTimeout(() => state.set("done"), 1500);
  };
  return (
    <Scene class="max-w-md">
      <View class="gap-4 p-6">
        <View class="flex-row items-center gap-2">
          <Text class="text-lg font-semibold text-card-foreground">版本 2.4.0</Text>
          <Badge variant="secondary">{state() === "done" ? "已发布" : "待发布"}</Badge>
        </View>
        <Text class="text-sm text-muted-foreground">
          新增深色模式和离线草稿，修复了 14 个问题。发布后，用户会在下次启动时收到更新。
        </Text>
        <View class="items-start">
          <Button variant="link" class="px-0" iconEnd={<Icon name="arrow-up-right" />}>
            查看更新内容
          </Button>
        </View>
      </View>
      <View class="flex-row items-center gap-2 border-t border-border bg-muted/50 px-6 py-4">
        <Button variant="ghost" size="icon" accessibilityLabel="更多操作">
          <Icon name="ellipsis" />
        </Button>
        <View class="flex-1" />
        <Button variant="outline">存为草稿</Button>
        <Button
          loading={state() === "sending"}
          disabled={state() === "done"}
          onPress={publish}
          iconStart={state() === "ready" ? <Icon name="send" /> : undefined}
        >
          {{ ready: "立即发布", sending: "正在发布", done: "已发布" }[state()]}
        </Button>
      </View>
    </Scene>
  );
}

const variants: [ButtonVariant, string][] = [
  ["default", "默认"],
  ["outline", "描边"],
  ["secondary", "次要"],
  ["ghost", "幽灵"],
  ["destructive", "危险"],
  ["link", "链接"],
];
const sizes: [ButtonSize, ButtonSize, string][] = [
  ["xs", "icon-xs", "超小"],
  ["sm", "icon-sm", "小"],
  ["default", "icon", "默认"],
  ["lg", "icon-lg", "大"],
];

function Buttons() {
  const presses = signal(0);
  const saving = signal(false);
  const open = signal(false);
  return (
    <View class="gap-8">
      <Section title="种类">
        <Row>
          {variants.map(([variant, label]) => (
            <Button variant={variant} testID={`variant-${variant}`} onPress={() => presses.update((n) => n + 1)}>
              {label}
            </Button>
          ))}
        </Row>
        <Text class="text-sm text-muted-foreground">{`按了 ${presses()} 次。按 Tab 可以看键盘焦点。`}</Text>
      </Section>
      <Section title="大小">
        <Row>
          {sizes.map(([size, icon, label]) => (
            <View class="flex-row items-center gap-2 pr-3">
              <Button size={size} variant="outline" testID={`size-${size}`}>
                {label}
              </Button>
              <Button size={icon} variant="outline" testID={`size-${icon}`} accessibilityLabel={`打开（${label}）`}>
                <Icon name="arrow-up-right" />
              </Button>
            </View>
          ))}
        </Row>
      </Section>
      <Section title="带图标">
        <Row>
          <Button iconStart={<Icon name="plus" />}>新建</Button>
          <Button variant="outline" iconStart={<Icon name="git-branch" />}>
            新建分支
          </Button>
          <Button variant="secondary" iconEnd={<Icon name="arrow-right" />}>
            下一步
          </Button>
          <Button variant="destructive" iconStart={<Icon name="trash" />}>
            删除
          </Button>
        </Row>
      </Section>
      <Section title="圆形">
        <Row>
          <Button class="rounded-full">开始使用</Button>
          <Button variant="outline" size="icon" class="rounded-full" accessibilityLabel="回到顶部">
            <Icon name="arrow-up" />
          </Button>
        </Row>
      </Section>
      <Section title="加载中">
        <Row>
          <Button testID="save" loading={saving()} onPress={() => saving.set(true)}>
            {saving() ? "正在保存" : "保存"}
          </Button>
          <Button variant="outline" loading>
            生成中
          </Button>
          <Button variant="secondary" disabled iconEnd={<Spinner />}>
            下载中
          </Button>
          <Button variant="link" testID="reset" disabled={!saving()} onPress={() => saving.set(false)}>
            重置
          </Button>
        </Row>
      </Section>
      <Section title="各种类的状态">
        <View class="flex-row items-center">
          {["", "默认", "禁用", "加载中", "展开", "出错"].map((state) => (
            <Text class="flex-1 text-xs text-muted-foreground">{state}</Text>
          ))}
        </View>
        {variants.map(([variant, label]) => (
          <View class="flex-row items-center">
            <Text class="flex-1 text-xs text-muted-foreground">{label}</Text>
            <View class="flex-1 items-start">
              <Button variant={variant}>按钮</Button>
            </View>
            <View class="flex-1 items-start">
              <Button variant={variant} disabled testID={`disabled-${variant}`}>
                按钮
              </Button>
            </View>
            <View class="flex-1 items-start">
              <Button variant={variant} loading>
                按钮
              </Button>
            </View>
            <View class="flex-1 items-start">
              <Button variant={variant} expanded hasPopup>
                按钮
              </Button>
            </View>
            <View class="flex-1 items-start">
              <Button variant={variant} accessibilityState={{ invalid: true }} testID={`invalid-${variant}`}>
                按钮
              </Button>
            </View>
          </View>
        ))}
      </Section>
      <Section title="展开和收起">
        <Row>
          <Button
            variant="outline"
            testID="expand"
            expanded={open()}
            onPress={() => open.update((v) => !v)}
            iconEnd={<Icon name={open() ? "chevron-up" : "chevron-down"} />}
          >
            {open() ? "收起" : "展开"}
          </Button>
        </Row>
      </Section>
    </View>
  );
}

export const buttonPage: GalleryPage = {
  id: "button",
  title: "按钮 Button",
  description: "点击后执行一个操作。",
  Showcase: ReleaseScene,
  Content: Buttons,
};
