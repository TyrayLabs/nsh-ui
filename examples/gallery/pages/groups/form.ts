import { checkboxPage } from "../Checkbox";
import { fieldPage } from "../Field";
import { inputPage } from "../Input";
import { inputGroupPage } from "../InputGroup";
import { inputOTPPage } from "../InputOTP";
import { labelPage } from "../Label";
import { radioGroupPage } from "../RadioGroup";
import type { GalleryGroup } from "../section";
import { sliderPage } from "../Slider";
import { switchPage } from "../Switch";
import { textareaPage } from "../Textarea";

export const form: GalleryGroup = {
  title: "表单",
  pages: [
    inputPage,
    textareaPage,
    labelPage,
    fieldPage,
    inputGroupPage,
    inputOTPPage,
    checkboxPage,
    switchPage,
    radioGroupPage,
    sliderPage,
  ],
};
