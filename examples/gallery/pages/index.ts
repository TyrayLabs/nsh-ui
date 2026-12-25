import { basics } from "./groups/basics";
import { charts } from "./groups/charts";
import { chat } from "./groups/chat";
import { data } from "./groups/data";
import { display } from "./groups/display";
import { files } from "./groups/files";
import { form } from "./groups/form";
import { navigation } from "./groups/navigation";
import { overlays } from "./groups/overlays";
import { pickers } from "./groups/pickers";
import { text } from "./groups/text";

/** 侧边栏的分组和顺序。 */
export const groups = [basics, form, pickers, navigation, overlays, data, files, charts, display, text, chat].filter((g) => g.pages.length > 0);

export const pages = groups.flatMap((group) => group.pages);
