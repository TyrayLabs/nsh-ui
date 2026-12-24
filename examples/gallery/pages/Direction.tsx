import { signal, View } from "nsh";
import { Button, DirectionProvider, Icon, Item, ItemActions, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "nsh-ui";
import { type GalleryPage, Section } from "./section";

function Directions() {
  const rtl = signal(true);
  return (
    <Section title="从右到左">
      <DirectionProvider direction={rtl() ? "rtl" : "ltr"}>
        <Item variant="outline">
          <ItemMedia variant="icon">
            <Icon name="bell" testID="leading" />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>الإشعارات</ItemTitle>
            <ItemDescription>تلقي تنبيه عند اكتمال المهمة</ItemDescription>
          </ItemContent>
          <ItemActions>
            <Button size="sm" variant="outline" testID="trailing">
              تعديل
            </Button>
          </ItemActions>
        </Item>
      </DirectionProvider>
      <View class="flex-row">
        <Button size="sm" testID="flip" onPress={() => rtl.update((v) => !v)}>
          {rtl() ? "改成从左到右" : "改成从右到左"}
        </Button>
      </View>
    </Section>
  );
}

export const directionPage: GalleryPage = {
  id: "direction",
  title: "排版方向 Direction",
  description: "给阿拉伯语、希伯来语等从右到左的语言用。",
  Content: Directions,
};
