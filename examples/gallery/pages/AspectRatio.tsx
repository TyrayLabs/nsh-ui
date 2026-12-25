import { Image, Text, View } from "nsh";
import { AspectRatio, Button } from "tyray-nsh-ui";
import { landscape } from "./sample";
import { type GalleryPage, Scene, SceneTitle, Section } from "./section";

/** 相册封面，不管窗口多宽，图片的比例都不变。 */
function AlbumScene() {
  return (
    <Scene class="max-w-xl gap-5 p-6">
      <SceneTitle title="北坡的秋天" detail="48 张照片，10 月 19 日">
        <Button variant="outline" size="sm">
          分享相册
        </Button>
      </SceneTitle>
      <AspectRatio ratio={21 / 9} class="overflow-hidden rounded-lg bg-muted">
        <Image src={landscape} accessibilityLabel="相册封面，山和落日" class="size-full object-cover" />
      </AspectRatio>
      <View class="flex-row gap-3">
        {["观景台", "山脊", "湖边"].map((name) => (
          <View class="flex-1 gap-2">
            <AspectRatio ratio={4 / 3} class="overflow-hidden rounded-lg bg-muted">
              <Image src={landscape} accessibilityLabel={name} class="size-full object-cover" />
            </AspectRatio>
            <Text class="text-xs text-muted-foreground">{name}</Text>
          </View>
        ))}
      </View>
    </Scene>
  );
}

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
  Showcase: AlbumScene,
  Content: Ratios,
};
