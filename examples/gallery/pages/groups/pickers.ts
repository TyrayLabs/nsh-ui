import { calendarPage } from "../Calendar";
import { comboboxPage } from "../Combobox";
import { commandPage } from "../Command";
import { datePickerPage } from "../DatePicker";
import { nativeSelectPage } from "../NativeSelect";
import type { GalleryGroup } from "../section";
import { selectPage } from "../Select";

export const pickers: GalleryGroup = {
  title: "选择和日期",
  pages: [selectPage, nativeSelectPage, comboboxPage, commandPage, calendarPage, datePickerPage],
};
