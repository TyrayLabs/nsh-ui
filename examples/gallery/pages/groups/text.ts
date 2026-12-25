import { canvasTextPage } from "../CanvasText";
import { flipBoardPage } from "../FlipBoard";
import { scrambleTextPage } from "../ScrambleText";
import type { GalleryGroup } from "../section";
import { squigglyTextPage } from "../SquigglyText";
import { textFlipPage } from "../TextFlip";
import { textHighlightPage } from "../TextHighlight";
import { textRevealPage } from "../TextReveal";
import { typewriterPage } from "../Typewriter";

export const text: GalleryGroup = {
  title: "文字动效",
  pages: [textFlipPage, typewriterPage, textRevealPage, scrambleTextPage, canvasTextPage, squigglyTextPage, textHighlightPage, flipBoardPage],
};
