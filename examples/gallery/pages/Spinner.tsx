import { Text, View } from "nsh";
import { Badge, Button, Icon, Spinner } from "tyray-nsh-ui";
import { type GalleryPage, Row, Scene, SceneTitle, Section } from "./section";

/** 部署过程，正在做的一步前面转圈。 */
function DeployScene() {
  const steps: [string, "done" | "now" | "wait", string][] = [
    ["安装依赖", "done", "12 秒"],
    ["构建", "done", "38 秒"],
    ["上传到服务器", "now", ""],
    ["检查网站", "wait", ""],
  ];
  return (
    <Scene class="max-w-md">
      <View class="px-6 py-5">
        <SceneTitle title="正在部署官网" detail="大约还要 1 分钟">
          <Button variant="outline" size="sm">
            取消部署
          </Button>
        </SceneTitle>
      </View>
      <View class="gap-4 border-t border-border px-6 py-5">
        {steps.map(([name, state, time]) => (
          <View class="flex-row items-center gap-3">
            {state === "now" ? (
              <Spinner label="正在上传" />
            ) : (
              <Icon name={state === "done" ? "circle-check" : "circle-dashed"} class="size-4 tint-muted-foreground" />
            )}
            <Text class={`flex-1 text-sm ${state === "wait" ? "text-muted-foreground" : "text-card-foreground"}`}>{name}</Text>
            <Text class="text-xs text-muted-foreground tabular-nums">{time}</Text>
          </View>
        ))}
      </View>
    </Scene>
  );
}

function Spinners() {
  return (
    <View class="gap-8">
      <Section title="大小">
        <Row>
          <Spinner class="size-3" testID="spinner-sm" />
          <Spinner testID="spinner" />
          <Spinner class="size-6" />
          <Spinner class="size-8" />
        </Row>
      </Section>
      <Section title="颜色">
        <Row>
          <Spinner class="tint-muted-foreground" />
          <Spinner class="tint-destructive" />
        </Row>
      </Section>
      <Section title="和文字放在一起">
        <View class="flex-row items-center gap-2">
          <Spinner label="正在同步" testID="spinner-label" />
          <Text class="text-sm text-foreground">正在同步 3 个文件</Text>
        </View>
      </Section>
      <Section title="在按钮和徽章里">
        <Row>
          <Button loading testID="in-button">正在保存</Button>
          <Button variant="outline" loading>
            生成中
          </Button>
          <Badge variant="secondary" testID="in-badge" iconStart={<Spinner />}>
            处理中
          </Badge>
        </Row>
      </Section>
    </View>
  );
}

export const spinnerPage: GalleryPage = {
  id: "spinner",
  title: "加载图标 Spinner",
  description: "表示正在进行，不知道还要多久。",
  Showcase: DeployScene,
  Content: Spinners,
};
