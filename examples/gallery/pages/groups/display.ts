import { alertPage } from "../Alert";
import { aspectRatioPage } from "../AspectRatio";
import { avatarPage } from "../Avatar";
import { badgePage } from "../Badge";
import { borderBeamPage } from "../BorderBeam";
import { cardPage } from "../Card";
import { directionPage } from "../Direction";
import { emptyPage } from "../Empty";
import { holoCardPage } from "../HoloCard";
import { itemPage } from "../Item";
import { kbdPage } from "../Kbd";
import { progressPage } from "../Progress";
import { qrCodePage } from "../QRCode";
import type { GalleryGroup } from "../section";
import { separatorPage } from "../Separator";
import { skeletonPage } from "../Skeleton";
import { spinnerPage } from "../Spinner";
import { timelinePage } from "../Timeline";
import { typographyPage } from "../Typography";
import { watermarkPage } from "../Watermark";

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
    qrCodePage,
    timelinePage,
    watermarkPage,
    borderBeamPage,
    holoCardPage,
  ],
};
