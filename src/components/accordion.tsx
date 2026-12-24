import { split, View } from "nsh";
import {
  Accordion as BaseAccordion,
  AccordionHeader,
  AccordionItem as BaseItem,
  type AccordionItemProps,
  AccordionPanel,
  type AccordionPanelProps,
  type AccordionProps as BaseAccordionProps,
  AccordionTrigger as BaseTrigger,
  type AccordionTriggerProps,
} from "nsh/base";
import { ownValue } from "../lib/value";
import { focusRing } from "../lib/look";
import { withText } from "../lib/text";
import { Chevron } from "./chevron";

export interface AccordionProps extends BaseAccordionProps {
  /** 没有 `value` 时，一开始展开的几项。 */
  defaultValue?: string[];
}

/** 折叠面板：几段内容叠在一起，默认一次展开一段，`multiple` 可以同时展开几段。 */
export function Accordion(props: AccordionProps) {
  const [own, rest] = split(props, ["value", "defaultValue", "onChange"]);
  const [value, hold] = ownValue(() => own.value, own.defaultValue ?? []);
  return (
    <BaseAccordion
      {...rest}
      value={value()}
      onChange={(e) => {
        hold(e.value);
        own.onChange?.(e);
      }}
    />
  );
}

/** 其中一段，用 `value` 区分。段与段之间有一条线。 */
export function AccordionItem(props: AccordionItemProps) {
  return <BaseItem {...props} class={`border-b border-border last:border-b-0 ${props.class ?? ""}`} />;
}

/** 一段的标题，按它展开或收起。 */
export function AccordionTrigger(props: AccordionTriggerProps) {
  const [own, rest] = split(props, ["class", "children"]);
  return (
    <AccordionHeader>
      <BaseTrigger
        {...rest}
        class={`group flex-row items-start justify-between gap-4 rounded-lg border border-transparent py-2.5 text-sm font-medium text-foreground transition-all motion-reduce:transition-none hover:underline disabled:opacity-50 ${focusRing} ${own.class ?? ""}`}
      >
        <View class="min-w-0 flex-1">{withText(own.children)}</View>
        <Chevron class="mt-0.5 tint-muted-foreground" />
      </BaseTrigger>
    </AccordionHeader>
  );
}

/** 一段的内容，展开和收起时高度有动画。`accessibilityLabel` 写这一段的标题。 */
export function AccordionContent(props: AccordionPanelProps) {
  const [own, rest] = split(props, ["class", "children"]);
  return (
    <AccordionPanel reveal {...rest}>
      <View class={`px-px pb-2.5 text-sm text-foreground ${own.class ?? ""}`}>{withText(own.children)}</View>
    </AccordionPanel>
  );
}
