import { View } from "nsh";
import { Avatar, AvatarBadge, AvatarGroup, Icon } from "nsh-ui";
import { portrait } from "./sample";
import { type GalleryPage, Row, Section } from "./section";

const people: [string, string][] = [
  ["林晓", "#7d8fa8"],
  ["周远", "#a58b74"],
  ["陈默", "#7f9a86"],
];
const sizes = ["sm", "default", "lg"] as const;

function Avatars() {
  return (
    <View class="gap-8">
      <Section title="大小">
        <Row>
          {sizes.map((size) => (
            <Avatar size={size} name="林晓" src={portrait("#7d8fa8")} testID={`avatar-${size}`} />
          ))}
        </Row>
      </Section>
      <Section title="没有图片">
        <Row>
          {sizes.map((size) => (
            <Avatar size={size} name="林晓" />
          ))}
          <Avatar name="Ada Lovelace" testID="initials" />
          <Avatar accessibilityLabel="未登录" fallback={<Icon name="user" class="tint-muted-foreground" />} />
        </Row>
      </Section>
      <Section title="右下角标记">
        <Row>
          {sizes.map((size) => (
            <Avatar size={size} name="周远" src={portrait("#a58b74")} accessibilityLabel="周远，在线">
              <AvatarBadge />
            </Avatar>
          ))}
          <Avatar size="lg" name="陈默" src={portrait("#7f9a86")} accessibilityLabel="陈默，已认证">
            <AvatarBadge>
              <Icon name="check" />
            </AvatarBadge>
          </Avatar>
        </Row>
      </Section>
      <Section title="一组">
        {sizes.map((size) => (
          <AvatarGroup
            size={size}
            limit={3}
            total={8}
            overflow="+5"
            overflowAccessibilityLabel="还有 5 人"
            accessibilityLabel="8 位成员"
            testID={`group-${size}`}
          >
            {people.map(([name, tone]) => (
              <Avatar name={name} src={portrait(tone)} />
            ))}
          </AvatarGroup>
        ))}
      </Section>
    </View>
  );
}

export const avatarPage: GalleryPage = {
  id: "avatar",
  title: "头像 Avatar",
  description: "代表一个人，没有图片时显示名字的首字。",
  Content: Avatars,
};
