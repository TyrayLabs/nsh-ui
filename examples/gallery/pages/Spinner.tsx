import { Text, View } from "nsh";
import { Badge, Button, Spinner } from "nsh-ui";
import { type GalleryPage, Row, Section } from "./section";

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
  Content: Spinners,
};
