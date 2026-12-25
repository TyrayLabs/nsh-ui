import { carouselPage } from "../Carousel";
import { codeBlockPage } from "../CodeBlock";
import { dataTablePage } from "../DataTable";
import { resizablePage } from "../Resizable";
import { scrollAreaPage } from "../ScrollArea";
import type { GalleryGroup } from "../section";
import { tablePage } from "../Table";

export const data: GalleryGroup = {
  title: "数据",
  pages: [tablePage, dataTablePage, carouselPage, resizablePage, scrollAreaPage, codeBlockPage],
};
