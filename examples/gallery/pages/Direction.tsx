import { signal, Text, View } from "nsh";
import {
  Button,
  DirectionProvider,
  Icon,
  type IconName,
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
  Switch,
} from "tyray-nsh-ui";
import { type GalleryPage, Scene, Section } from "./section";

/** 阿拉伯语的设置页，整个界面从右往左排。 */
function ArabicScene() {
  const rows: [IconName, string, boolean][] = [
    ["bell", "الإشعارات", true],
    ["moon", "الوضع الداكن", false],
    ["map-pin", "الموقع", true],
  ];
  return (
    <View class="w-full max-w-sm">
      <DirectionProvider direction="rtl">
        <Scene>
          <Text class="px-5 py-4 text-start text-base font-semibold text-card-foreground">الإعدادات</Text>
          {rows.map(([icon, name, on]) => (
            <View class="flex-row items-center gap-3 border-t border-border px-5 py-3.5">
              <Icon name={icon} class="size-4 tint-muted-foreground" />
              <Text class="flex-1 text-start text-sm text-card-foreground">{name}</Text>
              <Switch defaultChecked={on} accessibilityLabel={name} />
            </View>
          ))}
          <View class="border-t border-border p-5">
            <Button>حفظ</Button>
          </View>
        </Scene>
      </DirectionProvider>
    </View>
  );
}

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
  Showcase: ArabicScene,
  Content: Directions,
};
