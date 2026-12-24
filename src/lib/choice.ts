import type { joinField } from "./field-scope";
import { focusRing, invalidRing } from "./look";

/** 勾选框和单选圆点共用的外框：16 见方，选中时填充主色。 */
export const choiceBox =
  `size-4 shrink-0 items-center justify-center border border-input transition-colors motion-reduce:transition-none disabled:opacity-50 dark:bg-input/30 ${focusRing} ${invalidRing} ` +
  "checked:border-primary checked:bg-primary dark:checked:bg-primary indeterminate:border-primary indeterminate:bg-primary dark:indeterminate:bg-primary " +
  "aria-invalid:checked:border-primary dark:aria-invalid:checked:border-primary";

/** 勾选框和单选圆点在标签或字段里时的调整。 */
export function choiceFit(field: ReturnType<typeof joinField>) {
  return [
    field.besideContent() ? "mt-px" : "",
    field.inLabel() ? "disabled:opacity-100" : "",
    // 光环由卡片显示，控件自己不显示。
    field.inCard()
      ? "focus-visible:border-input focus-visible:ring-0 focus-visible:checked:border-primary focus-visible:indeterminate:border-primary"
      : "",
  ].join(" ");
}

/** 控件本身比手指小，向外多接收一圈点击。 */
export const choiceHitSlop = { left: 12, right: 12, top: 8, bottom: 8 };
