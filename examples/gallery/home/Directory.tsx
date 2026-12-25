import { Text, View } from "nsh";
import { groups } from "../pages";
import { type GalleryGroup, pageName } from "../pages/section";
import { PageLink } from "../route";
import { count, page, textLink, Title } from "./shared";

/** 主题那一页不是组件，顶栏有它的链接。 */
const members = (group: GalleryGroup) => group.pages.filter((each) => each.id !== "theme");

/** 全部组件的目录：一组一行。 */
export function Directory() {
  return (
    <View testID="directory" class={`gap-10 pb-20 sm:pb-28 ${page}`}>
      <Title title={`全部 ${count} 个组件`} detail="点名字看种类、大小、状态，以及怎么用。" />
      <View>
        {groups.map((group) => (
          <View class="gap-3 border-t border-border py-6 md:flex-row md:gap-8">
            <View class="flex-row items-baseline gap-2 md:w-48">
              <Text class="text-base font-medium text-foreground">{group.title}</Text>
              <Text class="text-sm text-muted-foreground tabular-nums">{members(group).length}</Text>
            </View>
            <View class="flex-row flex-wrap gap-x-6 gap-y-2.5 md:flex-1">
              {members(group).map((each) => (
                <PageLink page={each.id} testID={`index-${each.id}`} class={`flex-row gap-1.5 ${textLink}`}>
                  <Text class="font-medium text-foreground">{pageName(each).name}</Text>
                  <Text>{pageName(each).chinese}</Text>
                </PageLink>
              ))}
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}
