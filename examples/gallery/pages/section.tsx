// 展示页共用的排版。
import type { JSX } from "nsh";
import { Text, View } from "nsh";

/** 展示程序的一页：一个组件，或主题的一部分。 */
export interface GalleryPage {
  id: string;
  title: string;
  description: string;
  /** 页面最上面的大展示区：把组件放进一个真实的界面里。 */
  Showcase: () => JSX.Element;
  Content: () => JSX.Element;
}

/** 把“按钮组 ButtonGroup”拆成组件名和中文名。只有中文时，中文就是名字。 */
export function pageName(page: GalleryPage) {
  const at = page.title.lastIndexOf(" ");
  return at < 0 ? { name: page.title, chinese: "" } : { name: page.title.slice(at + 1), chinese: page.title.slice(0, at) };
}

/** 一段示例：左边是名称，右边是内容，段与段之间一条细线。窗口窄时名称在上面。 */
export function Section(props: { title: string; children: JSX.Element }) {
  return (
    <View class="gap-4 border-t border-border pt-8 lg:flex-row lg:gap-8">
      <Text role="header" class="text-sm font-medium text-foreground lg:w-32 lg:pt-1.5">
        {props.title}
      </Text>
      <View class="min-w-0 gap-4 lg:flex-1">{props.children}</View>
    </View>
  );
}

/** 大展示区：浅灰底，内容居中。 */
export function Stage(props: { children: JSX.Element }) {
  return (
    <View testID="stage" class="min-h-80 items-center justify-center rounded-2xl bg-muted/60 px-3 py-8 sm:px-6 sm:py-12 dark:bg-muted/30">
      {props.children}
    </View>
  );
}

/** 展示区里的一块界面，像从真实的应用里截下来的一角。 */
export function Scene(props: { class?: string; children: JSX.Element }) {
  return (
    <View class={`w-full overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10 ${props.class ?? ""}`}>
      {props.children}
    </View>
  );
}

/** 场景里的标题和一句说明，右边可以放按钮。 */
export function SceneTitle(props: { title: string; detail?: string; children?: JSX.Element }) {
  return (
    <View class="flex-row items-center gap-3">
      <View class="min-w-0 flex-1 gap-1">
        <Text class="text-base font-semibold text-card-foreground">{props.title}</Text>
        <If when={props.detail}>
          <Text class="text-sm text-muted-foreground">{props.detail}</Text>
        </If>
      </View>
      {props.children}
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
