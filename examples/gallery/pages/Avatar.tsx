import { Text, View } from "nsh";
import { Avatar, AvatarBadge, AvatarGroup, Button, Icon } from "tyray-nsh-ui";
import { portrait } from "./sample";
import { type GalleryPage, Row, Scene, SceneTitle, Section } from "./section";

const team: [string, string, string, boolean][] = [
  ["林晓", "#7d8fa8", "产品设计师", true],
  ["周远", "#a58b74", "前端工程师", true],
  ["陈默", "#7f9a86", "项目经理", false],
];

/** 团队成员，在线的人头像上有标记。 */
function TeamScene() {
  return (
    <Scene class="max-w-md">
      <View class="px-6 py-5">
        <SceneTitle title="设计组" detail="3 位成员，2 位在线">
          <AvatarGroup accessibilityLabel="设计组的成员">
            {team.map(([name, tone]) => (
              <Avatar name={name} src={portrait(tone)} />
            ))}
          </AvatarGroup>
        </SceneTitle>
      </View>
      {team.map(([name, tone, job, online]) => (
        <View class="flex-row items-center gap-3 border-t border-border px-6 py-3">
          <Avatar name={name} src={portrait(tone)} accessibilityLabel={online ? `${name}，现在在线` : name}>
            {online ? <AvatarBadge /> : null}
          </Avatar>
          <View class="min-w-0 flex-1">
            <Text class="text-sm font-medium text-card-foreground">{name}</Text>
            <Text class="text-xs text-muted-foreground">{job}</Text>
          </View>
          <Button variant="outline" size="sm">
            发消息
          </Button>
        </View>
      ))}
    </Scene>
  );
}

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
  Showcase: TeamScene,
  Content: Avatars,
};
