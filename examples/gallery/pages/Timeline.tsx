import { signal, Text, View } from "nsh";
import { Badge, Icon, Timeline, type TimelineItem } from "tyray-nsh-ui";
import { type GalleryPage, Scene, SceneTitle, Section } from "./section";

/** 查快递：最新的在最上面。 */
function ParcelScene() {
  const strong = (text: string) => <Text class="text-sm font-medium text-card-foreground">{text}</Text>;
  return (
    <Scene class="max-w-md gap-6 p-6">
      <SceneTitle title="远山快递 YS1402 7731 9056" detail="预计今天 18:00 前送到">
        <Badge variant="secondary">派送中</Badge>
      </SceneTitle>
      <Timeline
        accessibilityLabel="物流进度"
        items={[
          { content: strong("快递员正在派送"), extra: "王师傅，请保持电话畅通", time: "今天 13:42", type: "ongoing" },
          { content: "到达杭州西湖营业点", time: "今天 08:15" },
          { content: "离开杭州转运中心", time: "今天 03:20" },
          { content: "深圳南山营业点已揽收", time: "昨天 19:06" },
          { content: "商家已发货", time: "昨天 16:30", type: "success" },
        ]}
      />
    </Scene>
  );
}

const updates: TimelineItem[] = [
  { content: "创建项目", time: "2026-09-01", extra: "从模板开始" },
  { content: "完成设计稿", time: "2026-09-18", extra: "一共 24 页" },
  { content: "开始内测", time: "2026-10-12", extra: "邀请了 60 位用户" },
  { content: "正式发布", time: "2026-11-05", extra: "同步上架三个平台" },
];
const plain: TimelineItem[] = [
  { content: "提交申请", time: "12 月 20 日 10:35" },
  { content: "部门经理通过", time: "12 月 21 日 09:12" },
  { content: "财务打款", time: "12 月 23 日 15:40" },
];

function Timelines() {
  const opened = signal("");
  return (
    <View class="gap-8">
      <Section title="基本用法">
        <Timeline testID="basic" items={plain} accessibilityLabel="报销进度" />
      </Section>
      <Section title="状态">
        <Timeline
          testID="types"
          items={[
            { content: "等待开始", type: "default" },
            { content: "正在检查代码", type: "ongoing" },
            { content: "构建通过", type: "success" },
            { content: "有 2 个警告", type: "warning" },
            { content: "部署没有成功", type: "error" },
          ]}
        />
      </Section>
      <Section title="自己画节点">
        <Timeline
          testID="dots"
          items={[
            { content: "提交了 3 处修改", time: "10:02", dot: <Icon name="git-commit-horizontal" /> },
            { content: "新建分支 release", time: "10:20", dot: <Icon name="git-branch" /> },
            { content: "上线到正式环境", time: "11:05", dot: <Icon name="send" class="tint-chart-2" /> },
          ]}
        />
      </Section>
      <Section title="线在中间">
        <Timeline testID="center" mode="center" items={updates} />
      </Section>
      <Section title="左右交替">
        <Timeline testID="alternate" mode="alternate" items={updates} />
      </Section>
      <Section title="线在右边">
        <Timeline testID="right" mode="right" items={updates} />
      </Section>
      <Section title="能点击">
        <Timeline
          testID="press"
          items={["第一次部署", "第二次部署"].map((name, i) => ({
            content: name,
            time: `12 月 ${i + 10} 日`,
            onPress: () => opened.set(name),
          }))}
        />
        <Text class="text-sm text-muted-foreground">{opened() ? `打开了：${opened()}` : "点一条看看"}</Text>
      </Section>
    </View>
  );
}

export const timelinePage: GalleryPage = {
  id: "timeline",
  title: "时间线 Timeline",
  description: "按先后排列发生过的事。",
  Showcase: ParcelScene,
  Content: Timelines,
};
