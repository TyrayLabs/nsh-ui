// 首屏：一个真的应用窗口。换应用、换颜色、换圆角、换成网页或手机的宽度，里面都跟着变。
import { colorScheme, Image, reduceMotion, signal, Text, untracked, View, type ViewRef, windowSize } from "nsh";
import { Radio, RadioGroup as BaseRadioGroup } from "nsh/base";
import { Icon, type IconName, ToggleGroup, ToggleGroupItem } from "tyray-nsh-ui";
import { corner, corners, palette, palettes, restyle } from "../palette";
import { apps } from "./apps";
import { page } from "./shared";

type Frame = "window" | "web" | "phone";
const frames: [Frame, string, IconName][] = [
  ["window", "桌面窗口", "app-window"],
  ["web", "网页", "globe"],
  ["phone", "手机", "smartphone"],
];

/** 窗口后面的桌面壁纸：从右上角一圈圈散开，用当前的主色。黑白主题时用青色，不然一片灰。 */
function wallpaper() {
  const dark = colorScheme() === "dark";
  const color = palettes[palette()][dark ? "dark" : "light"]?.primary ?? (dark ? "#2dd4bf" : "#0d9488");
  const rings = Array.from({ length: 9 }, (_, i) => `<circle cx="1180" cy="60" r="${190 + i * 175}" fill="${color}" fill-opacity="${dark ? 0.045 : 0.05}"/>`).join("");
  return `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 800" preserveAspectRatio="xMidYMid slice">${rings}</svg>`)}`;
}

function Bar(props: { frame: Frame; app: (typeof apps)[number] }) {
  return (
    <View accessibilityElementsHidden>
      <If when={props.frame === "window"}>
        <View class="h-10 flex-row items-center gap-2 border-b border-border bg-muted/60 pl-3">
          <Icon name={props.app.icon} class="tint-foreground" />
          <Text class="flex-1 text-sm text-foreground">{props.app.name}</Text>
          {(["minus", "square", "x"] as const).map((name) => (
            <View class="h-10 w-11 items-center justify-center">
              <Icon name={name} class={name === "square" ? "size-3 tint-muted-foreground" : "size-3.5 tint-muted-foreground"} />
            </View>
          ))}
        </View>
      </If>
      <If when={props.frame === "web"}>
        <View class="h-12 flex-row items-center gap-3 border-b border-border bg-muted/60 px-3">
          <Icon name="arrow-left" class="tint-muted-foreground" />
          <Icon name="arrow-right" class="tint-muted-foreground" />
          <Icon name="rotate-cw" class="size-3.5 tint-muted-foreground" />
          <View class="h-7 flex-1 flex-row items-center gap-2 rounded-full bg-background px-3">
            <Icon name="lock" class="size-3 tint-muted-foreground" />
            <Text class="truncate text-xs text-muted-foreground">{`app.example.com/${props.app.id}`}</Text>
          </View>
        </View>
      </If>
      <If when={props.frame === "phone"}>
        <View class="h-10 items-center justify-center">
          <View class="h-5 w-20 rounded-full bg-foreground" />
        </View>
      </If>
    </View>
  );
}

export function Stage() {
  const at = signal(0);
  const frame = signal<Frame>("window");
  const app = () => apps[at()];
  /** 屏幕本来就窄时，没有别的宽度可以换。 */
  const roomy = () => windowSize().width >= 900;
  const shown = () => (roomy() ? frame() : "window");
  let box: ViewRef | undefined;
  const reshape = (next: Frame) => {
    if (!untracked(reduceMotion)) box?.animateLayout({ type: "spring", springDamping: 0.9, duration: 450 });
    frame.set(next);
  };
  const swatch = (id: string) => {
    const { light, dark } = palettes[id];
    const tone = colorScheme() === "dark" ? dark : light;
    return tone ? { backgroundColor: tone.primary } : undefined;
  };
  return (
    <View testID="stage-band" class="overflow-hidden border-y border-border bg-muted">
      <Image src={wallpaper()} class="pointer-events-none absolute inset-0 size-full object-cover" />
      <View class={`gap-4 py-6 sm:py-8 ${page}`}>
        <View class="flex-row flex-wrap items-center gap-x-6 gap-y-3">
          <ToggleGroup
            testID="apps"
            spacing={1}
            accessibilityLabel="看哪个应用"
            value={[app().id]}
            onChange={({ value }) => value[0] && at.set(apps.findIndex((each) => each.id === value[0]))}
            class="rounded-lg bg-background p-1"
          >
            {apps.map((each) => (
              <ToggleGroupItem value={each.id} testID={`show-${each.id}`} size="sm">
                {each.name}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          <View class="flex-1 max-lg:hidden" />
          <BaseRadioGroup accessibilityLabel="主色" axis="horizontal" class="h-9 flex-row items-center gap-1 rounded-lg bg-background px-1.5">
            {Object.entries(palettes).map(([id, { name }]) => (
              <Radio
                testID={`palette-${id}`}
                checked={palette() === id}
                onChange={() => restyle({ palette: id })}
                accessibilityLabel={name}
                class="group size-7 items-center justify-center rounded-full border-2 border-transparent outline-none transition-colors motion-reduce:transition-none checked:border-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <View class="size-4.5 rounded-full bg-foreground" style={swatch(id)} />
              </Radio>
            ))}
          </BaseRadioGroup>
          <ToggleGroup
            spacing={1}
            accessibilityLabel="圆角"
            value={[corner()]}
            onChange={({ value }) => value[0] && restyle({ corner: value[0] })}
            class="rounded-lg bg-background p-1"
          >
            {Object.entries(corners).map(([id, { name }]) => (
              <ToggleGroupItem value={id} testID={`corner-${id}`} size="sm">
                {name}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          <If when={roomy()}>
            <ToggleGroup
              spacing={1}
              accessibilityLabel="放在哪里"
              value={[frame()]}
              onChange={({ value }) => value[0] && reshape(value[0] as Frame)}
              class="rounded-lg bg-background p-1"
            >
              {frames.map(([id, name, icon]) => (
                <ToggleGroupItem value={id} testID={`frame-${id}`} size="sm" accessibilityLabel={name}>
                  <Icon name={icon} />
                  {name}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </If>
        </View>
        <View
          ref={(node) => (box = node)}
          testID="stage"
          class={`mx-auto w-full overflow-hidden bg-background shadow-2xl ring-1 ring-foreground/15 ${
            shown() === "phone" ? "h-170 max-w-98 rounded-4xl border-8 border-foreground" : "h-150 rounded-xl"
          }`}
        >
          <Bar frame={shown()} app={app()} />
          <Each of={[app()]} key={(each) => each.id}>
            {(each) => {
              const { App } = untracked(each);
              return <App />;
            }}
          </Each>
        </View>
      </View>
    </View>
  );
}
