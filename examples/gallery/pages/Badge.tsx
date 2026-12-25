import { signal, Text, View } from "nsh";
import { Badge, type BadgeVariant, Icon, Spinner } from "tyray-nsh-ui";
import { type GalleryPage, Row, Scene, SceneTitle, Section } from "./section";

const releases: { version: string; date: string; state: string; look: BadgeVariant; tags: string[] }[] = [
  { version: "2.4.0", date: "明天发布", state: "测试中", look: "default", tags: ["深色模式", "离线草稿"] },
  { version: "2.3.1", date: "12 月 12 日", state: "当前版本", look: "secondary", tags: ["修复"] },
  { version: "2.3.0", date: "12 月 2 日", state: "已撤回", look: "destructive", tags: ["搜索", "导出"] },
];

/** 版本列表，用徽章标出状态和内容。 */
function ReleasesScene() {
  return (
    <Scene class="max-w-lg">
      <View class="px-6 py-5">
        <SceneTitle title="版本" />
      </View>
      {releases.map(({ version, date, state, look, tags }) => (
        <View class="flex-row items-center gap-4 border-t border-border px-6 py-4">
          <View class="w-24 gap-0.5">
            <Text class="text-sm font-medium text-card-foreground tabular-nums">{version}</Text>
            <Text class="text-xs text-muted-foreground">{date}</Text>
          </View>
          <View class="min-w-0 flex-1 flex-row flex-wrap gap-1.5">
            {tags.map((tag) => (
              <Badge variant="outline">{tag}</Badge>
            ))}
          </View>
          <Badge variant={look}>{state}</Badge>
        </View>
      ))}
    </Scene>
  );
}

const variants: [BadgeVariant, string][] = [
  ["default", "默认"],
  ["secondary", "次要"],
  ["destructive", "危险"],
  ["outline", "描边"],
  ["ghost", "幽灵"],
  ["link", "链接"],
];

function Badges() {
  const presses = signal(0);
  return (
    <View class="gap-8">
      <Section title="种类">
        <Row>
          {variants.map(([variant, label]) => (
            <Badge variant={variant} testID={`badge-${variant}`}>
              {label}
            </Badge>
          ))}
        </Row>
      </Section>
      <Section title="带图标">
        <Row>
          <Badge variant="secondary" iconStart={<Icon name="badge-check" />}>
            已认证
          </Badge>
          <Badge variant="outline" iconEnd={<Icon name="arrow-up-right" />}>
            查看详情
          </Badge>
          <Badge variant="destructive" iconStart={<Spinner />}>
            正在删除
          </Badge>
        </Row>
      </Section>
      <Section title="数量">
        <Row>
          <Badge>8</Badge>
          <Badge variant="destructive">99</Badge>
          <Badge variant="outline">20+</Badge>
        </Row>
      </Section>
      <Section title="能点击">
        <Row>
          {variants.map(([variant, label]) => (
            <Badge variant={variant} testID={`press-${variant}`} onPress={() => presses.update((n) => n + 1)}>
              {label}
            </Badge>
          ))}
        </Row>
        <Text class="text-sm text-muted-foreground">{`点了 ${presses()} 次。`}</Text>
      </Section>
    </View>
  );
}

export const badgePage: GalleryPage = {
  id: "badge",
  title: "徽章 Badge",
  description: "很短的状态、数量或分类。",
  Showcase: ReleasesScene,
  Content: Badges,
};
