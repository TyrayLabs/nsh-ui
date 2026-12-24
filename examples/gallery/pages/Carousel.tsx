import { signal, Text, View } from "nsh";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPagination,
  CarouselPaginationItem,
  CarouselPrevious,
} from "nsh-ui";
import { type GalleryPage, Section } from "./section";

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
  Content: Carousels,
};
