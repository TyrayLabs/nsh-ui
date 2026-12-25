import type { JSX, ViewRef } from "nsh";
import { Canvas, effect, Overlay, signal, Text, View, windowSize } from "nsh";
import type { Placement } from "nsh/base";
import { popupMargin } from "../lib/look";
import { withText } from "../lib/text";
import { ownValue } from "../lib/value";
import { Button } from "./button";

export interface UserGuideStep {
  /** 要介绍的控件，写成函数：`() => saveButton`，值来自它的 `ref`。不写时卡片在窗口中间。 */
  target?: () => ViewRef | null | undefined;
  title: string;
  description?: JSX.Element;
  /** 标题上面的图片。 */
  cover?: JSX.Element;
  /** 卡片在控件的哪一边，默认 `bottom`，放不下时换到另一边。 */
  placement?: Placement;
  /** 高亮区比控件大多少，代替整体的设置。 */
  spotlightPadding?: number;
}

export interface UserGuideProps {
  /** 每一步介绍什么。 */
  steps: UserGuideStep[];
  /** 是否显示，由应用控制。 */
  open: boolean;
  /** 做完或跳过了，把 `open` 改成 `false`。 */
  onClose: (event: { reason: "finish" | "skip" }) => void;
  /** 第几步，从 0 开始。不写时组件自己保存，每次打开从头开始。 */
  current?: number;
  /** 换了一步。 */
  onChange?: (event: { current: number }) => void;
  /** 外观，默认 `default`；`primary` 是主色底。 */
  variant?: "default" | "primary";
  /** 用暗色盖住其余部分，默认 `true`。`false` 时页面仍然能操作。 */
  mask?: boolean;
  /** 高亮区比控件大多少，默认 4。 */
  spotlightPadding?: number;
  /** 显示“跳过”，默认 `true`。 */
  skippable?: boolean;
  /** 按钮的文字，默认中文。 */
  labels?: Partial<Record<"previous" | "next" | "finish" | "skip", string>>;
  testID?: string;
}

const chinese = { previous: "上一步", next: "下一步", finish: "完成", skip: "跳过" };

/** 用户引导：一步一步介绍页面上的控件，正在介绍的那个亮着，其余部分变暗。Escape 跳过。 */
export function UserGuide(props: UserGuideProps) {
  return (
    <If when={props.open && props.steps.length > 0}>
      <Guide {...props} />
    </If>
  );
}

interface Hole {
  x: number;
  y: number;
  width: number;
  height: number;
}

function Guide(props: UserGuideProps) {
  const [wanted, setCurrent] = ownValue(() => props.current, 0);
  const current = () => Math.min(Math.max(0, wanted()), props.steps.length - 1);
  const step = () => props.steps[current()];
  const target = () => step().target?.() ?? null;
  const hole = signal<Hole | null>(null);
  const padding = () => step().spotlightPadding ?? props.spotlightPadding ?? 4;
  const masked = () => props.mask !== false;

  // 先把控件滚进视野，再量它的位置。换一步、窗口变大小时重新量。
  let turn = 0;
  effect(() => {
    windowSize();
    const view = target();
    const mine = ++turn;
    if (!view) return hole.set(null);
    view.reveal({ vertical: "nearest", animated: false });
    view.measure().then((at) => {
      if (mine !== turn) return;
      hole.set(at && { ...at.pagePosition, ...at.bounds.size });
    });
  });

  const go = (next: number) => {
    setCurrent(next);
    props.onChange?.({ current: next });
  };
  const skip = () => props.onClose({ reason: "skip" });
  const last = () => current() === props.steps.length - 1;
  const card = () => (
    <GuideCard
      testID={props.testID}
      step={step()}
      progress={props.steps.length > 1 ? `${current() + 1} / ${props.steps.length}` : undefined}
      primary={props.variant === "primary"}
      labels={{ ...chinese, ...props.labels }}
      onSkip={props.skippable !== false && !last() ? skip : undefined}
      onPrevious={current() > 0 ? () => go(current() - 1) : undefined}
      onNext={() => (last() ? props.onClose({ reason: "finish" }) : go(current() + 1))}
      last={last()}
    />
  );
  return (
    <>
      <If when={masked()}>
        <Overlay class="inset-0">
          {/* 盖住整个窗口，引导期间页面不接收点击。 */}
          <View focusable={false} accessibilityElementsHidden onPress={() => {}} class="absolute inset-0">
            <Canvas
              class="absolute inset-0"
              draw={(cx, { width, height }) => {
                const at = hole();
                cx.fillStyle = "black";
                cx.globalAlpha = 0.5;
                cx.beginPath();
                cx.rect(0, 0, width, height);
                if (at) {
                  const more = padding();
                  cx.roundRect(at.x - more, at.y - more, at.width + more * 2, at.height + more * 2, 8 + more);
                }
                cx.fill("evenodd");
              }}
            />
          </View>
        </Overlay>
      </If>
      <If
        when={target()}
        else={
          <Overlay
            onCancel={skip}
            class="inset-0 items-center justify-center p-4 pointer-events-box-none"
          >
            {card()}
          </Overlay>
        }
      >
        <Overlay
          anchor={target()}
          placement={step().placement ?? "bottom"}
          offset={padding() + 8}
          margin={popupMargin}
          onCancel={skip}
        >
          {card()}
        </Overlay>
      </If>
    </>
  );
}

function GuideCard(props: {
  step: UserGuideStep;
  progress?: string;
  primary: boolean;
  labels: typeof chinese;
  last: boolean;
  onSkip?: () => void;
  onPrevious?: () => void;
  onNext: () => void;
  testID?: string;
}) {
  let panel: ViewRef | undefined;
  // 焦点进到卡片里，读屏软件念出这一步，Tab 直接到按钮。
  effect(() => {
    void props.step;
    panel?.focus();
  });
  const quiet = () => (props.primary ? "text-primary-foreground/70" : "text-muted-foreground");
  const plain = () => (props.primary ? "text-primary-foreground hover:bg-primary-foreground/15 dark:hover:bg-primary-foreground/15" : "");
  return (
    <View
      ref={panel}
      testID={props.testID}
      focusable
      role="dialog"
      accessibilityLabel={props.step.title}
      accessibilityLiveRegion="polite"
      class={`overflow-hidden rounded-xl text-sm shadow-lg ring-1 outline-none ${props.step.cover ? "w-96" : "w-72"} max-w-full ${
        props.primary ? "bg-primary text-primary-foreground ring-primary" : "bg-popover text-popover-foreground ring-foreground/10"
      }`}
    >
      {() => props.step.cover}
      <View class="gap-3 p-4">
        <View class="gap-1">
          <Text role="header" class="text-sm font-medium">
            {props.step.title}
          </Text>
          <If when={props.step.description}>
            <View class={`text-sm ${quiet()}`}>{withText(() => props.step.description)}</View>
          </If>
        </View>
        <View class="flex-row items-center gap-2">
          <Text class={`flex-1 text-xs tabular-nums ${quiet()}`}>{props.progress ?? ""}</Text>
          <If when={props.onSkip}>
            <Button variant="ghost" size="sm" class={plain()} onPress={() => props.onSkip?.()}>
              {props.labels.skip}
            </Button>
          </If>
          <If when={props.onPrevious}>
            <Button variant={props.primary ? "ghost" : "outline"} size="sm" class={plain()} onPress={() => props.onPrevious?.()}>
              {props.labels.previous}
            </Button>
          </If>
          <Button variant={props.primary ? "secondary" : "default"} size="sm" onPress={props.onNext}>
            {props.last ? props.labels.finish : props.labels.next}
          </Button>
        </View>
      </View>
    </View>
  );
}
