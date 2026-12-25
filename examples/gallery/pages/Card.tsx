import { Image, Text, View } from "nsh";
import {
  Avatar,
  AvatarGroup,
  Badge,
  Button,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Icon,
  Progress,
} from "tyray-nsh-ui";
import { landscape, portrait } from "./sample";
import { type GalleryPage, Section } from "./section";

const works: { name: string; detail: string; done: number; people: [string, string][] }[] = [
  {
    name: "官网改版",
    detail: "首页和定价页，1 月 12 日上线。",
    done: 72,
    people: [
      ["林晓", "#7d8fa8"],
      ["周远", "#a58b74"],
      ["陈默", "#7f9a86"],
    ],
  },
  {
    name: "帮助中心",
    detail: "重写 40 篇常见问题。",
    done: 35,
    people: [
      ["陈默", "#7f9a86"],
      ["林晓", "#7d8fa8"],
    ],
  },
];

/** 项目卡片：标题、进度和成员。 */
function ProjectCards() {
  return (
    <View class="w-full max-w-2xl flex-row flex-wrap items-stretch gap-4">
      {works.map(({ name, detail, done, people }) => (
        <Card class="min-w-64 flex-1">
          <CardHeader>
            <CardTitle>{name}</CardTitle>
            <CardDescription>{detail}</CardDescription>
            <CardAction>
              <Button variant="ghost" size="icon-sm" accessibilityLabel={`${name}的操作`}>
                <Icon name="ellipsis" />
              </Button>
            </CardAction>
          </CardHeader>
          <CardContent>
            <View class="gap-2">
              <View class="flex-row justify-between">
                <Text class="text-xs text-muted-foreground">完成度</Text>
                <Text class="text-xs text-card-foreground tabular-nums">{`${done}%`}</Text>
              </View>
              <Progress value={done} accessibilityLabel={`${name}的完成度`} />
            </View>
          </CardContent>
          <CardFooter class="justify-between">
            <AvatarGroup size="sm" accessibilityLabel={`${name}的成员`}>
              {people.map(([person, tone]) => (
                <Avatar name={person} src={portrait(tone)} />
              ))}
            </AvatarGroup>
            <Button variant="outline" size="sm">
              打开
            </Button>
          </CardFooter>
        </Card>
      ))}
    </View>
  );
}

function Cards() {
  return (
    <View class="gap-8">
      <Section title="大小">
        <View class="flex-row items-start gap-6">
          <Card class="flex-1" testID="card-default">
            <CardHeader>
              <CardTitle>团队版</CardTitle>
              <CardDescription>适合 5 人以上的小组。</CardDescription>
              <CardAction>
                <Badge variant="secondary">推荐</Badge>
              </CardAction>
            </CardHeader>
            <CardContent>每人每月 39 元，按年付再减两个月。</CardContent>
            <CardFooter testID="card-footer">
              <Button class="flex-1">选择团队版</Button>
            </CardFooter>
          </Card>
          <Card class="flex-1" size="sm" testID="card-sm">
            <CardHeader>
              <CardTitle>个人版</CardTitle>
              <CardDescription>一个人用就够了。</CardDescription>
            </CardHeader>
            <CardContent>免费，最多保存 3 个项目。</CardContent>
            <CardFooter>
              <Button size="sm" variant="outline" class="flex-1">
                选择个人版
              </Button>
            </CardFooter>
          </Card>
        </View>
      </Section>
      <Section title="带图片">
        <Card class="w-80">
          <Image src={landscape} accessibilityLabel="山和落日" class="-mt-4 aspect-video w-full object-cover" />
          <CardHeader>
            <CardTitle>周末徒步</CardTitle>
            <CardDescription>周六早上 8 点集合，全程 12 公里。</CardDescription>
            <CardAction>
              <Button variant="ghost" size="icon-sm" accessibilityLabel="收藏">
                <Icon name="bookmark" />
              </Button>
            </CardAction>
          </CardHeader>
          <CardFooter class="justify-between">
            <Text class="text-sm text-muted-foreground">还剩 4 个名额</Text>
            <Button size="sm">报名</Button>
          </CardFooter>
        </Card>
      </Section>
    </View>
  );
}

export const cardPage: GalleryPage = {
  id: "card",
  title: "卡片 Card",
  description: "把相关的内容和操作放在一起。",
  Showcase: ProjectCards,
  Content: Cards,
};
