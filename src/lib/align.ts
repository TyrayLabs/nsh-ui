import { liveContext } from "./live-context";

/** 消息靠哪一边，由 `Message` 告诉它里面的 `Bubble`。 */
export const MessageAlign = liveContext<"start" | "end">("start");
