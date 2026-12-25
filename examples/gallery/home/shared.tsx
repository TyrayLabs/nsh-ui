// 首页几段共用的排版和链接。
import { Text, View } from "nsh";
import { pages } from "../pages";

export const github = "https://github.com/TyrayLabs/tyray-nsh-ui";
export const command = "nsh add github:TyrayLabs/tyray-nsh-ui";
/** 第一页是主题，不算组件。 */
export const count = pages.length - 1;
export const first = pages[1].id;

/** 每一段的宽度和左右边距，各段的左边对齐。 */
export const page = "mx-auto w-full max-w-7xl px-4 sm:px-8";
export const textLink =
  "rounded-md text-sm text-muted-foreground outline-none transition-colors motion-reduce:transition-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50";

export function Title(props: { title: string; detail: string }) {
  return (
    <View class="max-w-2xl gap-3">
      <Text role="header" class="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
        {props.title}
      </Text>
      <Text class="text-base/relaxed text-muted-foreground">{props.detail}</Text>
    </View>
  );
}
