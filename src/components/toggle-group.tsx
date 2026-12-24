import { context, split } from "nsh";
import { ToggleGroup as BaseToggleGroup, type ToggleGroupProps as BaseToggleGroupProps } from "nsh/base";
import { ownValue } from "../lib/value";
import { createJoined } from "../lib/joined";
import { Toggle, type ToggleProps, type ToggleSize, type ToggleVariant } from "./toggle";

export interface ToggleGroupProps extends Omit<BaseToggleGroupProps, "axis"> {
  /** 按下的几项的 `value`。给了就由应用控制。 */
  value?: string[];
  /** 没有 `value` 时，一开始按下的几项。 */
  defaultValue?: string[];
  /** 可以同时按下几项。默认只能按下一项，再按一次取消。 */
  multiple?: boolean;
  /** 组里各项的种类，默认 `default`。 */
  variant?: ToggleVariant;
  /** 组里各项的大小，默认 `default`。 */
  size?: ToggleSize;
  /** 各项的间距（Tailwind 的间距档位），默认 2。为 0 时拼成一整条。 */
  spacing?: number;
  /** 排列方向，默认横向。 */
  orientation?: "horizontal" | "vertical";
  /** 用户按了一项：按下的几项应该变成的值。 */
  onChange?: (event: { value: string[] }) => void;
}

interface Group {
  value: () => string[];
  press: (value: string, pressed: boolean) => void;
  variant: () => ToggleVariant | undefined;
  size: () => ToggleSize | undefined;
  /** 间距为 0 时，这一项的拼接 class。 */
  join: () => () => string;
}

const GroupContext = context<Group | undefined>(undefined);

/** 一组开关按钮：单选或多选，用方向键在各项之间移动。 */
export function ToggleGroup(props: ToggleGroupProps) {
  const [own, rest] = split(props, [
    "value",
    "defaultValue",
    "multiple",
    "variant",
    "size",
    "spacing",
    "orientation",
    "onChange",
    "class",
    "children",
  ]);
  const [value, hold] = ownValue(() => own.value, own.defaultValue ?? []);
  const direction = () => own.orientation ?? "horizontal";
  const spacing = () => own.spacing ?? 2;
  const items = createJoined(direction);
  const group: Group = {
    value,
    press(item, pressed) {
      const others = own.multiple ? value().filter((v) => v !== item) : [];
      const next = pressed ? [...others, item] : others;
      hold(next);
      own.onChange?.({ value: next });
    },
    variant: () => own.variant,
    size: () => own.size,
    join() {
      const joined = items.join();
      return () => (spacing() === 0 ? `px-2 ${joined()}` : "");
    },
  };
  return (
    <GroupContext.Provider value={group}>
      <BaseToggleGroup
        {...rest}
        axis={direction()}
        class={`w-fit ${direction() === "vertical" ? "items-stretch" : "flex-row items-center"} gap-${spacing()} ${own.class ?? ""}`}
      >
        {own.children}
      </BaseToggleGroup>
    </GroupContext.Provider>
  );
}

export interface ToggleGroupItemProps extends Omit<ToggleProps, "pressed" | "defaultPressed" | "onChange"> {
  /** 这一项在组的 `value` 里的名字。 */
  value: string;
}

/** 组里的一项。种类和大小跟随所在的组。 */
export function ToggleGroupItem(props: ToggleGroupItemProps) {
  const group = GroupContext();
  if (!group) throw new Error("ToggleGroupItem 要放在 ToggleGroup 里");
  const [own, rest] = split(props, ["value", "variant", "size", "class"]);
  const joined = group.join();
  return (
    <Toggle
      {...rest}
      variant={group.variant() ?? own.variant}
      size={group.size() ?? own.size}
      pressed={group.value().includes(own.value)}
      onChange={(e) => group.press(own.value, e.pressed)}
      class={`${joined()} ${own.class ?? ""}`}
    />
  );
}
