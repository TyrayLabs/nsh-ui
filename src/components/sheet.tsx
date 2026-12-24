import { type JSX, Scroll, split, View } from "nsh";
import { Sheet as BaseSheet, type SheetProps as BaseSheetProps } from "nsh/base";
import { backdrop } from "../lib/look";
import { ModalClose, ModalCorner, type ModalProps, ModalProvider, modalState, ModalText, type ModalTextProps, ModalTrigger } from "../lib/modal";

export type SheetSide = "top" | "right" | "bottom" | "left";

export interface SheetProps extends Omit<BaseSheetProps, "open" | "defaultOpen" | "onOpenChange" | "side">, ModalProps {
  /** 从哪一边出来，默认 `right`。 */
  side?: SheetSide;
  /** 显示右上角的关闭按钮，默认 `true`。 */
  showCloseButton?: boolean;
}

/** 贴着屏幕边的那几侧要避开刘海和底部横条。 */
const sides: Record<SheetSide, string> = {
  top: "border-b pt-[env(safe-area-inset-top)]",
  bottom: "border-t pb-[env(safe-area-inset-bottom)]",
  left: "w-3/4 border-r pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] sm:max-w-sm",
  right: "w-3/4 border-l pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] sm:max-w-sm",
};

/** 侧边面板：从屏幕一边滑出，盖在页面上。读屏名字取自 `SheetTitle`。 */
export function Sheet(props: SheetProps) {
  const [own, rest] = split(props, [
    "trigger",
    "open",
    "defaultOpen",
    "onOpenChange",
    "side",
    "showCloseButton",
    "popupClass",
    "backdropClass",
    "children",
  ]);
  const { open, change, parts } = modalState(own);
  const side = () => own.side ?? "right";
  return (
    <>
      <ModalTrigger trigger={own.trigger} onPress={() => change(true, "triggerPress")} />
      <BaseSheet
        accessibilityLabel={parts.title()}
        accessibilityDescription={parts.description()}
        {...rest}
        side={side()}
        open={open()}
        onOpenChange={(e) => change(e.open, e.reason)}
        backdropClass={`${backdrop} ${own.backdropClass ?? ""}`}
        popupClass={`gap-4 border-border bg-popover text-sm text-popover-foreground shadow-lg outline-none ${sides[side()]} ${own.popupClass ?? ""}`}
      >
        <ModalProvider value={parts}>
          {own.children}
          <If when={own.showCloseButton !== false}>
            <ModalCorner class={`top-3 right-3 ${side() === "bottom" ? "" : "mt-[env(safe-area-inset-top)]"}`} />
          </If>
        </ModalProvider>
      </BaseSheet>
    </>
  );
}

export interface SheetPartProps {
  children?: JSX.Element;
  /** 追加的 class。 */
  class?: string;
  testID?: string;
}

/** 顶部：放标题和说明。 */
export function SheetHeader(props: SheetPartProps) {
  return (
    <View testID={props.testID} class={`gap-0.5 p-4 ${props.class ?? ""}`}>
      {props.children}
    </View>
  );
}

/** 标题，也是读屏软件念的面板名字。 */
export function SheetTitle(props: ModalTextProps) {
  return <ModalText {...props} part="title" class={`text-base font-medium text-foreground ${props.class ?? ""}`} />;
}

/** 说明。 */
export function SheetDescription(props: ModalTextProps) {
  return <ModalText {...props} part="description" class={`text-sm text-muted-foreground ${props.class ?? ""}`} />;
}

/** 中间的内容，占满剩余高度，太长时滚动。 */
export function SheetBody(props: SheetPartProps) {
  return (
    <Scroll testID={props.testID} class={`shrink grow ${props.class ?? ""}`}>
      <View class="gap-4 px-4">{props.children}</View>
    </Scroll>
  );
}

/** 底部：放按钮，贴着面板底边。 */
export function SheetFooter(props: SheetPartProps) {
  return (
    <View testID={props.testID} class={`mt-auto gap-2 p-4 ${props.class ?? ""}`}>
      {props.children}
    </View>
  );
}

/** 关闭面板的按钮，默认 `outline`，其余属性与 `Button` 相同。 */
export const SheetClose = ModalClose;
