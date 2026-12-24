import { Image, Text, View } from "nsh";
import { Badge, Button, Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle, Icon } from "nsh-ui";
import { landscape } from "./sample";
import { type GalleryPage, Section } from "./section";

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
  Content: Cards,
};
