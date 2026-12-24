// 展示页共用的排版。
import type { JSX } from "nsh";
import { Text, View } from "nsh";

/** 展示程序的一页：一个组件，或主题的一部分。 */
export interface GalleryPage {
  id: string;
  title: string;
  description: string;
  Content: () => JSX.Element;
}

/** 一段示例：标题，加一个带边框的展示区。 */
export function Section(props: { title: string; children: JSX.Element }) {
  return (
    <View class="gap-3">
      <Text role="header" class="text-lg font-semibold text-foreground">
        {props.title}
      </Text>
      <View class="gap-4 rounded-xl border border-border p-6">{props.children}</View>
    </View>
  );
}

/** 一行示例，放不下时换行。 */
export function Row(props: { children: JSX.Element }) {
  return <View class="flex-row flex-wrap items-center gap-3">{props.children}</View>;
}

/** 侧边栏里的一组页面。 */
export interface GalleryGroup {
  title: string;
  pages: GalleryPage[];
}
