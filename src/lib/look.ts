// 多个组件共用的样式。同一类东西只在这里定一次，组件里直接引用，不要各写一份。

/** 键盘焦点：边框变色，外加 3 宽的光环。 */
export const focusRing = "outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

/** 出错（`accessibilityState.invalid`）：危险色的边框和光环。 */
export const invalidRing =
  "aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40";

/** 输入类控件的外框：输入框、下拉框的触发按钮等。高度、内边距由组件加。 */
export const field = `rounded-lg border border-input bg-transparent text-sm text-foreground transition-colors motion-reduce:transition-none disabled:bg-input/50 disabled:opacity-50 dark:bg-input/30 dark:disabled:bg-input/80 ${focusRing} ${invalidRing}`;

/** 弹层的底：弹出框、菜单、下拉列表。内边距和宽度由组件加。 */
export const popup =
  "rounded-lg bg-popover text-sm text-popover-foreground shadow-md ring-1 ring-foreground/10 outline-none transition-all motion-reduce:transition-none duration-100 ease-out";

/** 弹层进场的第一帧和离场的最后一帧，给 `popupStartingClass` 和 `popupEndingClass`。 */
export const popupHidden = "opacity-0 scale-95";

/** 弹层和触发控件的间距，以及离窗口边缘的最小距离。 */
export const popupOffset = 4;
export const popupMargin = 8;

/** 对话框、抽屉后面的遮罩。 */
export const backdrop = "bg-black/10 backdrop-blur-xs";

/** 菜单、下拉列表、命令列表里的一行。 */
export const option =
  "min-h-7 flex-row items-center gap-1.5 rounded-md px-1.5 py-1 text-sm outline-none select-none hover:bg-accent focus:bg-accent disabled:opacity-50";

/** 菜单、下拉列表里的分组标题和分隔线。 */
export const optionLabel = "px-1.5 py-1 text-xs font-medium text-muted-foreground";
export const optionSeparator = "-mx-1 my-1 h-px bg-border";

/** 提示：深底浅字的小标签。 */
export const tooltip =
  "max-w-xs flex-row items-center gap-1.5 rounded-md bg-foreground px-3 py-1.5 text-xs text-background transition-all motion-reduce:transition-none duration-100 ease-out";
