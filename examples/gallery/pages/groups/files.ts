import { fileBrowserPage } from "../FileBrowser";
import { fileTreePage } from "../FileTree";
import type { GalleryGroup } from "../section";
import { sftpManagerPage } from "../SftpManager";
import { terminalPage } from "../Terminal";
import { terminalTabsPage } from "../TerminalTabs";

export const files: GalleryGroup = {
  title: "文件和终端",
  pages: [fileTreePage, fileBrowserPage, sftpManagerPage, terminalPage, terminalTabsPage],
};
