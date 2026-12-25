import { signal, Text, View } from "nsh";
import {
  Avatar,
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPagination,
  CarouselPaginationItem,
  CarouselPrevious,
} from "tyray-nsh-ui";
import { portrait } from "./sample";
import { type GalleryPage, Scene, Section } from "./section";

const reviews: [string, string, string, string][] = [
  ["林晓", "#7d8fa8", "产品设计师", "以前找一份定稿要问三个人，现在搜一下就有。"],
  ["周远", "#a58b74", "前端工程师", "离线也能写，在高铁上改方案再也不用等信号。"],
  ["陈默", "#7f9a86", "项目经理", "开会时大家看的是同一份文档，会短了一半。"],
];

/** 用户评价，左右翻看。 */
function ReviewsScene() {
  return (
    <Scene class="max-w-lg py-8">
      <Carousel accessibilityLabel="用户评价" looping class="mx-14">
        <CarouselContent>
          {reviews.map(([name, tone, job, text], i) => (
            <CarouselItem accessibilityLabel={`第 ${i + 1} 条评价，共 ${reviews.length} 条`}>
              <View class="min-h-40 items-center justify-center gap-5">
                <Text class="text-center text-lg font-medium text-card-foreground">{text}</Text>
                <View class="flex-row items-center gap-3">
                  <Avatar name={name} src={portrait(tone)} />
                  <View>
                    <Text class="text-sm font-medium text-card-foreground">{name}</Text>
                    <Text class="text-xs text-muted-foreground">{job}</Text>
                  </View>
                </View>
              </View>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
        <CarouselPagination>
          {reviews.map((_, i) => (
            <CarouselPaginationItem index={i} />
          ))}
        </CarouselPagination>
      </Carousel>
    </Scene>
  );
}

const places = ["外滩", "西湖", "黄山", "洱海", "敦煌"];

function Slide(props: { name: string; class?: string }) {
  return (
    <View class={`items-center justify-center rounded-xl border border-border bg-card ${props.class ?? ""}`}>
      <Text class="text-2xl font-semibold text-card-foreground">{props.name}</Text>
    </View>
  );
}
const label = (name: string, i: number) => `第 ${i + 1} 张，共 ${places.length} 张：${name}`;

function Carousels() {
  const index = signal(0);
  return (
    <View class="gap-8">
      <Section title="一次一张">
        <Carousel testID="single" accessibilityLabel="目的地" class="mx-12 max-w-xs">
          <CarouselContent>
            {places.map((name, i) => (
              <CarouselItem accessibilityLabel={label(name, i)}>
                <Slide name={name} class="h-48" />
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious testID="single-previous" />
          <CarouselNext testID="single-next" />
        </Carousel>
      </Section>
      <Section title="一次三张，间距小一些">
        <Carousel testID="three" accessibilityLabel="更多目的地" class="mx-12">
          <CarouselContent class="-ml-2">
            {places.map((name, i) => (
              <CarouselItem class="basis-1/3 pl-2" accessibilityLabel={label(name, i)}>
                <Slide name={name} class="h-32" />
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious />
          <CarouselNext />
        </Carousel>
      </Section>
      <Section title="首尾相接，带圆点">
        <Carousel
          testID="loop"
          accessibilityLabel="精选"
          looping
          index={index()}
          onChange={(event) => index.set(event.index)}
          class="mx-12 max-w-sm"
        >
          <CarouselContent>
            {places.map((name, i) => (
              <CarouselItem accessibilityLabel={label(name, i)}>
                <Slide name={name} class="h-40" />
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPagination>
            {places.map((_, i) => (
              <CarouselPaginationItem index={i} testID={`dot-${i}`} />
            ))}
          </CarouselPagination>
        </Carousel>
        <Text class="px-12 text-sm text-muted-foreground">{`第 ${index() + 1} 张，共 ${places.length} 张`}</Text>
      </Section>
      <Section title="竖向">
        <Carousel testID="vertical" orientation="vertical" accessibilityLabel="竖向目的地" class="my-12 w-64">
          <CarouselContent class="h-52">
            {places.map((name, i) => (
              <CarouselItem class="basis-1/2" accessibilityLabel={label(name, i)}>
                <Slide name={name} class="flex-1" />
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious testID="vertical-previous" />
          <CarouselNext testID="vertical-next" />
        </Carousel>
      </Section>
    </View>
  );
}

export const carouselPage: GalleryPage = {
  id: "carousel",
  title: "轮播 Carousel",
  description: "一次看一张或几张，左右滑动或按方向键切换。",
  Showcase: ReviewsScene,
  Content: Carousels,
};
