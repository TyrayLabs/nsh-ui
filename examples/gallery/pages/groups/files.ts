import { fileBrowserPage } from "../FileBrowser";
import { fileTreePage } from "../FileTree";
import type { GalleryGroup } from "../section";
import { sftpManagerPage } from "../SftpManager";

export const files: GalleryGroup = {
  title: "文件",
  pages: [fileTreePage, fileBrowserPage, sftpManagerPage],
};
