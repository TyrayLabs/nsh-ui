// tyray-nsh-ui 的展示程序，也是官网：首页介绍，组件页列出每个组件的所有种类、大小和状态。
import { mount } from "nsh";
import { displays, Window } from "nsh/desktop";
import { applyTheme } from "tyray-nsh-ui";
import { Site } from "./Site";

applyTheme();

mount(() => (
  // 有副屏就开在副屏，不占正在用的主屏。
  <Window id="main" display={displays().find((d) => !d.primary)?.id} defaultPosition="center">
    <Site />
  </Window>
));
