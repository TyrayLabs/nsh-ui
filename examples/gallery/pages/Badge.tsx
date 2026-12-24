import { signal, Text, View } from "nsh";
import { Badge, type BadgeVariant, Icon, Spinner } from "nsh-ui";
import { type GalleryPage, Row, Section } from "./section";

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
  Content: Badges,
};
