import { attachmentPage } from "../Attachment";
import { bubblePage } from "../Bubble";
import { markerPage } from "../Marker";
import { messagePage } from "../Message";
import { messageScrollerPage } from "../MessageScroller";
import { questionnairePage } from "../Questionnaire";
import type { GalleryGroup } from "../section";
import { tracePage } from "../Trace";

export const chat: GalleryGroup = {
  title: "对话",
  pages: [messagePage, messageScrollerPage, bubblePage, markerPage, attachmentPage, tracePage, questionnairePage],
};
