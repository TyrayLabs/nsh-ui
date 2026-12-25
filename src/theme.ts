import { setTheme } from "nsh";
import { Scrollbar } from "nsh/base";
import theme from "../theme.json";
import { scrollbarTheme } from "./components/scroll-area";

/** tyray-nsh-ui 的主题，格式与 `nsh.json` 的 `"theme"` 相同。要改几个值时，在它的基础上覆盖后交给 `setTheme`。 */
export { theme };

/** 让应用使用 tyray-nsh-ui 的颜色、圆角、字号和细滚动条。在入口文件里、`mount` 之前调用一次。 */
export function applyTheme() {
  setTheme(theme);
  Scrollbar.setTheme(scrollbarTheme);
}
