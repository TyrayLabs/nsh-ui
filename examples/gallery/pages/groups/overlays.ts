import { alertDialogPage } from "../AlertDialog";
import { contextMenuPage } from "../ContextMenu";
import { dialogPage } from "../Dialog";
import { drawerPage } from "../Drawer";
import { dropdownMenuPage } from "../DropdownMenu";
import { hoverCardPage } from "../HoverCard";
import { menubarPage } from "../Menubar";
import { popoverPage } from "../Popover";
import type { GalleryGroup } from "../section";
import { sheetPage } from "../Sheet";
import { toastPage } from "../Toast";
import { tooltipPage } from "../Tooltip";
import { userGuidePage } from "../UserGuide";

export const overlays: GalleryGroup = {
  title: "弹层",
  pages: [
    dialogPage,
    alertDialogPage,
    sheetPage,
    drawerPage,
    popoverPage,
    hoverCardPage,
    tooltipPage,
    dropdownMenuPage,
    contextMenuPage,
    menubarPage,
    toastPage,
    userGuidePage,
  ],
};
