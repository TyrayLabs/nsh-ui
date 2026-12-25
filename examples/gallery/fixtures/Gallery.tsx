// 给测试用：直接打开组件页，不经过首页。
import { mount } from "nsh";
import { applyTheme } from "tyray-nsh-ui";
import { Site } from "../Site";

applyTheme();
mount(() => <Site start="theme" />);
