import { Text, View } from "nsh";
import { Button, Icon, type IconName } from "tyray-nsh-ui";
import { type GalleryPage, Row, Scene, SceneTitle, Section } from "./section";

const storage: [IconName, string, string, string, string][] = [
  ["image", "照片", "96 GB", "bg-chart-1", "flex-6"],
  ["video", "视频", "48 GB", "bg-chart-2", "flex-3"],
  ["app-window", "应用", "28 GB", "bg-chart-3", "flex-2"],
  ["file-text", "文档", "14 GB", "bg-chart-4", "flex-1"],
];

/** 存储空间：图表色、文字色和按钮色放在一起的样子。 */
function StorageScene() {
  return (
    <Scene class="max-w-md gap-5 p-6">
      <SceneTitle title="存储空间" detail="已用 186 GB，共 256 GB">
        <Button size="sm" variant="outline">
          清理
        </Button>
      </SceneTitle>
      <View class="h-3 flex-row gap-0.5 overflow-hidden rounded-full bg-muted">
        {storage.map(([, , , color, share]) => (
          <View class={`${color} ${share}`} />
        ))}
        <View class="flex-4" />
      </View>
      <View class="gap-3">
        {storage.map(([icon, name, size, color]) => (
          <View class="flex-row items-center gap-3">
            <View class={`size-2 rounded-full ${color}`} />
            <Icon name={icon} class="size-4 tint-muted-foreground" />
            <Text class="flex-1 text-sm text-card-foreground">{name}</Text>
            <Text class="text-sm text-muted-foreground tabular-nums">{size}</Text>
          </View>
        ))}
      </View>
    </Scene>
  );
}

const colors = [
  ["background", "bg-background"],
  ["foreground", "bg-foreground"],
  ["primary", "bg-primary"],
  ["secondary", "bg-secondary"],
  ["muted", "bg-muted"],
  ["muted-foreground", "bg-muted-foreground"],
  ["accent", "bg-accent"],
  ["destructive", "bg-destructive"],
  ["border", "bg-border"],
  ["input", "bg-input"],
  ["ring", "bg-ring"],
  ["card", "bg-card"],
  ["popover", "bg-popover"],
  ["sidebar", "bg-sidebar"],
  ["chart-1", "bg-chart-1"],
  ["chart-2", "bg-chart-2"],
  ["chart-3", "bg-chart-3"],
  ["chart-4", "bg-chart-4"],
  ["chart-5", "bg-chart-5"],
];
const radii = [
  ["sm", "rounded-sm"],
  ["md", "rounded-md"],
  ["lg", "rounded-lg"],
  ["xl", "rounded-xl"],
  ["2xl", "rounded-2xl"],
  ["3xl", "rounded-3xl"],
  ["4xl", "rounded-4xl"],
];
const sizes = [
  ["xs", "text-xs"],
  ["sm", "text-sm"],
  ["base", "text-base"],
  ["lg", "text-lg"],
  ["xl", "text-xl"],
  ["2xl", "text-2xl"],
];

function Theme() {
  return (
    <View class="gap-8">
      <Section title="颜色">
        <Row>
          {colors.map(([name, fill]) => (
            <View class="w-28 gap-1.5">
              <View class={`h-12 rounded-lg border border-border ${fill}`} />
              <Text class="text-xs text-muted-foreground">{name}</Text>
            </View>
          ))}
        </Row>
      </Section>
      <Section title="圆角">
        <Row>
          {radii.map(([name, corner]) => (
            <View class="items-center gap-1.5">
              <View class={`size-16 border border-border bg-muted ${corner}`} />
              <Text class="text-xs text-muted-foreground">{name}</Text>
            </View>
          ))}
        </Row>
      </Section>
      <Section title="字号">
        {sizes.map(([name, size]) => (
          <View class="flex-row items-baseline gap-4">
            <Text class="w-10 text-xs text-muted-foreground">{name}</Text>
            <Text class={`${size} text-foreground`}>原生界面 Native Shell</Text>
          </View>
        ))}
      </Section>
    </View>
  );
}

export const themePage: GalleryPage = {
  id: "theme",
  title: "主题 Theme",
  description: "所有组件共用的颜色、圆角和字号。",
  Showcase: StorageScene,
  Content: Theme,
};
