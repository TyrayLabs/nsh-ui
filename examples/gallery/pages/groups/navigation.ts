import { accordionPage } from "../Accordion";
import { breadcrumbPage } from "../Breadcrumb";
import { buttonGroupPage } from "../ButtonGroup";
import { collapsiblePage } from "../Collapsible";
import { navigationMenuPage } from "../NavigationMenu";
import { paginationPage } from "../Pagination";
import { sidebarPage } from "../Sidebar";
import type { GalleryGroup } from "../section";
import { tabsPage } from "../Tabs";
import { togglePage } from "../Toggle";
import { toggleGroupPage } from "../ToggleGroup";

export const navigation: GalleryGroup = {
  title: "导航和操作",
  pages: [
    buttonGroupPage,
    togglePage,
    toggleGroupPage,
    tabsPage,
    accordionPage,
    collapsiblePage,
    breadcrumbPage,
    paginationPage,
    navigationMenuPage,
    sidebarPage,
  ],
};
