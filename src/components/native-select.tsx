import { platform, signal, type ViewRef } from "nsh";
import { Button, MenuButton, type SelectItem } from "nsh/base";
import { isAvailable, Menu, type MenuItem } from "nsh/desktop";
import { joinField } from "../lib/field-scope";
import { popupOffset } from "../lib/look";
import { type SelectSize, trigger, TriggerContent } from "../lib/picker";
import { ownValue } from "../lib/value";
import { Select } from "./select";

export interface NativeSelectProps {
  /** 选项。`group` 相同的相邻选项归为一组。 */
  items: SelectItem[];
  /** 选中的值，由应用控制；`null` 是没有选。不写时组件自己保存。 */
  value?: string | null;
  /** 自己保存时，一开始选中的值。 */
  defaultValue?: string;
  /** 没有选时显示的文字。 */
  placeholder?: string;
  /** 大小，默认 `default`。 */
  size?: SelectSize;
  /** 禁用。 */
  disabled?: boolean;
  /** 出错：危险色的边框和光环，旁边要有文字说明。 */
  invalid?: boolean;
  /** 读屏软件念的名字。 */
  accessibilityLabel?: string;
  /** 用户选了另一个值。 */
  onChange?: (event: { value: string | null }) => void;
  /** 追加的 class，用来定宽度。 */
  class?: string;
  testID?: string;
}

/** 相邻的同组选项放在一起。 */
function sections(items: SelectItem[]) {
  const result: { title: string; items: SelectItem[] }[] = [];
  for (const item of items) {
    const title = item.group ?? "";
    if (result.at(-1)?.title !== title) result.push({ title, items: [] });
    result.at(-1)?.items.push(item);
  }
  return result;
}

/**
 * 打开系统自带菜单的下拉选择：iOS、Android、Windows、macOS、Linux 都用系统菜单。
 * 网页没有系统菜单，那里用 `Select` 的列表。
 */
export function NativeSelect(props: NativeSelectProps) {
  let anchor: ViewRef | undefined;
  const joined = joinField(props, { activate: () => anchor?.focus() });
  const [value, setValue] = ownValue(() => props.value, props.defaultValue ?? null);
  const text = () => props.items.find((item) => item.value === value())?.title;
  const label = () => [joined.label(), text() ?? props.placeholder].filter(Boolean).join("，");
  const look = () => `${trigger(props.size)} ${props.class ?? ""}`;
  const choose = (next: string) => {
    if (next === value()) return;
    setValue(next);
    props.onChange?.({ value: next });
  };

  if (platform.os === "ios" || platform.os === "android") {
    return (
      <MenuButton
        testID={props.testID}
        disabled={joined.disabled()}
        accessibilityLabel={label()}
        accessibilityState={{ invalid: joined.invalid() }}
        class={look()}
        items={sections(props.items).map(({ title, items }) => ({
          id: "",
          label: title,
          inline: true,
          singleSelection: true,
          items: items.map((item) => ({
            id: item.value,
            label: item.title,
            disabled: item.disabled,
            checked: item.value === value(),
          })),
        }))}
        onSelect={({ id }) => choose(id)}
      >
        <TriggerContent text={text()} placeholder={props.placeholder} />
      </MenuButton>
    );
  }

  if (!isAvailable) {
    return <Select {...props} value={value()} onChange={(event) => event.value !== null && choose(event.value)} />;
  }

  const open = signal(false);
  const show = async () => {
    const place = await anchor?.measure();
    if (!place) return;
    const menu = sections(props.items).flatMap(({ title, items }, index): MenuItem[] => [
      ...(index > 0 ? [{ type: "separator" } as const] : []),
      ...(title ? [{ label: title, disabled: true }] : []),
      ...items.map((item) => ({
        label: item.title,
        disabled: item.disabled,
        checked: item.value === value(),
        onSelect: () => choose(item.value),
      })),
    ]);
    open.set(true);
    await Menu.popup(menu, { x: place.pagePosition.x, y: place.pagePosition.y + place.bounds.size.height + popupOffset });
    open.set(false);
  };
  return (
    <Button
      ref={(view) => (anchor = view)}
      testID={props.testID}
      role="combobox"
      hasPopup
      expanded={open()}
      disabled={joined.disabled()}
      accessibilityLabel={joined.label()}
      accessibilityDescribedBy={joined.describedBy()}
      accessibilityValue={{ text: text() ?? props.placeholder }}
      accessibilityState={{ invalid: joined.invalid() }}
      class={look()}
      onPress={show}
    >
      <TriggerContent text={text()} placeholder={props.placeholder} />
    </Button>
  );
}
