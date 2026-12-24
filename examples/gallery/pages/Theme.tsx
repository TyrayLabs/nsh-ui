import { Text, View } from "nsh";
import { type GalleryPage, Row, Section } from "./section";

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
  title: "主题",
  description: "所有组件共用的颜色、圆角和字号。",
  Content: Theme,
};
