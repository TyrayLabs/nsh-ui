import { Image, Text, View } from "nsh";
import { AspectRatio } from "nsh-ui";
import { landscape } from "./sample";
import { type GalleryPage, Section } from "./section";

const ratios: [string, number][] = [
  ["16 : 9", 16 / 9],
  ["1 : 1", 1],
  ["9 : 16", 9 / 16],
];

function Ratios() {
  return (
    <Section title="比例">
      <View class="flex-row items-start gap-6">
        {ratios.map(([name, ratio]) => (
          <View class="w-44 gap-2">
            <AspectRatio ratio={ratio} testID={`ratio-${name}`} class="overflow-hidden rounded-lg bg-muted">
              <Image src={landscape} accessibilityLabel="山和落日" class="size-full object-cover" />
            </AspectRatio>
            <Text class="text-center text-xs text-muted-foreground">{name}</Text>
          </View>
        ))}
      </View>
    </Section>
  );
}

export const aspectRatioPage: GalleryPage = {
  id: "aspect-ratio",
  title: "宽高比 AspectRatio",
  description: "让图片或视频保持固定比例。",
  Content: Ratios,
};
