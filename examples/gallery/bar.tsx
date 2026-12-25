// 首页和组件页顶上都有的：名字，和深浅色切换。
import { colorScheme, setColorScheme, Text } from "nsh";
import { Button, type ButtonProps, Icon } from "tyray-nsh-ui";
import { HOME, PageLink } from "./route";

/** 切换深浅色。 */
export function Appearance(props: Pick<ButtonProps, "class">) {
  const dark = () => colorScheme() === "dark";
  return (
    <Button
      variant="ghost"
      size="icon"
      testID="appearance"
      accessibilityLabel={dark() ? "切换到浅色" : "切换到深色"}
      onPress={() => setColorScheme(dark() ? "light" : "dark")}
      class={props.class}
    >
      <Icon name={dark() ? "sun" : "moon"} />
    </Button>
  );
}

/** 左上角的名字，点它回首页。 */
export function Logo() {
  return (
    <PageLink page={HOME} testID="go-home" label="tyray-nsh-ui 首页" class="rounded-md">
      <Text class="text-sm font-semibold text-foreground">tyray-nsh-ui</Text>
    </PageLink>
  );
}
