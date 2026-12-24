import { Overlay, platform, safeAreaInsets, signal, Text, View } from "nsh";
import { Toast, type ToastEntry, ToastManager, ToastStack } from "nsh/base";
import type { IconName } from "../icons";
import { Button } from "./button";
import { Icon } from "./icon";
import { Spinner } from "./spinner";

export type ToastType = "default" | "success" | "info" | "warning" | "error" | "loading";

export interface ToastOptions {
  /** 标识。用已有的标识再次调用，会更新那条提示。不写时自动生成。 */
  id?: string;
  /** 种类，决定前面的图标，默认 `default`（没有图标）。 */
  type?: ToastType;
  /** 标题。 */
  title?: string;
  /** 说明。 */
  description?: string;
  /** 右边的操作按钮，按下后提示关闭。 */
  action?: { label: string; onPress: () => void };
  /** 显示多少毫秒，默认 5000；`null` 表示不自动消失，`loading` 默认就是这样。 */
  timeout?: number | null;
}

const icons: Record<Exclude<ToastType, "default" | "loading">, IconName> = {
  success: "circle-check",
  info: "info",
  warning: "triangle-alert",
  error: "octagon-x",
};

const manager = new ToastManager();
/** 每条提示的内容。管理器只能存 JSON，存不了按钮的函数。 */
const contents = new Map<string, ToastOptions>();
const shown = signal<ToastEntry[]>([]);
const expanded = signal(false);
/** 同时看得见的条数。 */
const visible = 3;
let timer: ReturnType<typeof setInterval> | undefined;
let count = 0;

const sync = () => shown.set(manager.visible(visible));

/** 有提示时才计时，指针停在上面时暂停。 */
function tick() {
  const step = manager.advance(expanded());
  for (const { id } of step.removed) contents.delete(id);
  if (step.changed) sync();
  if (manager.isEmpty()) {
    clearInterval(timer);
    timer = undefined;
  }
}

/** 显示一条提示，返回它的标识。应用根部要放一个 `<Toaster />`。 */
export function toast(options: ToastOptions): string {
  const id = options.id ?? `toast-${++count}`;
  contents.set(id, options);
  manager.push(id, null, { timeout: options.timeout === undefined ? (options.type === "loading" ? null : 5000) : options.timeout });
  sync();
  timer ??= setInterval(tick, 50);
  return id;
}

/** 关闭一条提示；不写标识时关闭全部。 */
toast.close = (id?: string) => {
  if (id === undefined) manager.dismissAll();
  else manager.dismiss(id);
  sync();
};

/** 跟随一个异步任务：先显示加载中，结束后换成成功或失败。返回原来的任务。 */
toast.promise = <T,>(
  task: Promise<T>,
  text: { loading: string; success: string | ((value: T) => string); error: string | ((error: unknown) => string) },
): Promise<T> => {
  const id = toast({ type: "loading", title: text.loading });
  task.then(
    (value) => toast({ id, type: "success", title: typeof text.success === "function" ? text.success(value) : text.success }),
    (error) => toast({ id, type: "error", title: typeof text.error === "function" ? text.error(error) : text.error }),
  );
  return task;
};

function ToastIcon(props: { type?: ToastType }) {
  const name = () => (props.type && props.type !== "default" && props.type !== "loading" ? icons[props.type] : undefined);
  return (
    <If when={props.type === "loading"} else={<If when={name()}>{(n) => <Icon name={n()} class={props.type === "error" ? "tint-destructive" : ""} />}</If>}>
      <Spinner />
    </If>
  );
}

export type ToasterPlacement = "topLeft" | "topCenter" | "topRight" | "bottomLeft" | "bottomCenter" | "bottomRight";

export interface ToasterProps {
  /** 出现的位置，桌面默认 `bottomRight`，手机和平板默认 `bottomCenter`。 */
  placement?: ToasterPlacement;
}

/** 提示出现的地方。放在应用根部，整个应用只放一个。 */
export function Toaster(props: ToasterProps) {
  const insets = safeAreaInsets();
  const placement = () => props.placement ?? (platform.desktop ? "bottomRight" : "bottomCenter");
  const top = () => placement().startsWith("top");
  const across = () => (placement().endsWith("Left") ? "sm:right-auto" : placement().endsWith("Right") ? "sm:left-auto" : "mx-auto");
  const hidden = () => (top() ? "opacity-0 -translate-y-4" : "opacity-0 translate-y-4");
  const close = (id: string) => toast.close(id);
  return (
    <If when={shown().length > 0}>
      <Overlay class={`inset-x-4 sm:w-full sm:max-w-sm ${across()}`} style={top() ? { top: insets().top + 16 } : { bottom: insets().bottom + 16 }}>
        <ToastStack
          placement={placement()}
          onExpandedChange={(e) => expanded.set(e.expanded)}
          onCancel={() => {
            const newest = shown().filter((t) => t.status !== "ending").at(-1);
            if (newest) close(newest.id);
          }}
        >
          <Each of={shown()} key={(t) => t.id}>
            {(entry) => {
              const id = entry().id;
              const content = () => (entry(), contents.get(id)) ?? {};
              return (
                <Toast
                  testID={id}
                  role={content().type === "error" || content().type === "warning" ? "alert" : "status"}
                  transitionStatus={entry().status}
                  accessibilityLabel={[content().title, content().description].filter(Boolean).join("，")}
                  swipeDirection={platform.desktop ? "right" : top() ? "up" : "down"}
                  onDismissRequest={() => close(id)}
                  class="flex-row items-center gap-3 rounded-2xl border border-border bg-popover p-4 shadow-lg transition-all motion-reduce:transition-none duration-200 ease-out select-none"
                  startingClass={hidden()}
                  endingClass={hidden()}
                  swipingClass="transition-none"
                >
                  <ToastIcon type={content().type} />
                  <View class="min-w-0 flex-1 gap-1">
                    <If when={content().title}>
                      <Text class="text-sm font-medium text-popover-foreground">{content().title}</Text>
                    </If>
                    <If when={content().description}>
                      <Text class="text-sm text-muted-foreground">{content().description}</Text>
                    </If>
                  </View>
                  <If when={content().action}>
                    {(action) => (
                      <Button
                        variant="outline"
                        size="sm"
                        onPress={() => {
                          action().onPress();
                          close(id);
                        }}
                      >
                        {action().label}
                      </Button>
                    )}
                  </If>
                  <Button variant="ghost" size="icon-sm" accessibilityLabel="关闭提示" onPress={() => close(id)}>
                    <Icon name="x" class="tint-muted-foreground" />
                  </Button>
                </Toast>
              );
            }}
          </Each>
        </ToastStack>
      </Overlay>
    </If>
  );
}
