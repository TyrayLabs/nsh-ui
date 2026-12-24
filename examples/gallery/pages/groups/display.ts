import { alertPage } from "../Alert";
import { aspectRatioPage } from "../AspectRatio";
import { avatarPage } from "../Avatar";
import { badgePage } from "../Badge";
import { cardPage } from "../Card";
import { directionPage } from "../Direction";
import { emptyPage } from "../Empty";
import { itemPage } from "../Item";
import { kbdPage } from "../Kbd";
import { progressPage } from "../Progress";
import type { GalleryGroup } from "../section";
import { separatorPage } from "../Separator";
import { skeletonPage } from "../Skeleton";
import { spinnerPage } from "../Spinner";
import { typographyPage } from "../Typography";

export const display: GalleryGroup = {
  title: "显示",
  pages: [
    alertPage,
    badgePage,
    cardPage,
    emptyPage,
    itemPage,
    avatarPage,
    progressPage,
    skeletonPage,
    spinnerPage,
    kbdPage,
    separatorPage,
    aspectRatioPage,
    typographyPage,
    directionPage,
  ],
};
