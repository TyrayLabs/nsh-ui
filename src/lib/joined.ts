import { type Accessor, cleanup, context, signal, untracked } from "nsh";

type Direction = "horizontal" | "vertical";

const middle = {
  horizontal: "rounded-none border-s-0 focus-visible:z-10",
  vertical: "rounded-none border-t-0 focus-visible:z-10",
};
const ends = {
  horizontal: ["rounded-s-lg border-s", "rounded-e-lg"],
  vertical: ["rounded-t-lg border-t", "rounded-b-lg"],
};

/** 拼成一整条的控件的 class：两端圆角，中间直角，相邻边框只留一条线。排在控件自己的 class 后面。 */
function joined(direction: Direction, first: boolean, last: boolean) {
  return `${middle[direction]} ${first ? ends[direction][0] : ""} ${last ? ends[direction][1] : ""}`;
}

/** 一条里的控件，按创建的先后排。不用 `first:`、`last:`，因为弹层会在触发控件外面多包一层。 */
export function createJoined(direction: Accessor<Direction>) {
  const items = signal<symbol[]>([]);
  return {
    join() {
      const id = Symbol();
      items.set([...untracked(items), id]);
      cleanup(() => items.set(untracked(items).filter((item) => item !== id)));
      return () => joined(direction(), items()[0] === id, items()[items().length - 1] === id);
    },
  };
}

/** `ButtonGroup` 给里面的控件。不在组里时没有。 */
export const Joined = context<ReturnType<typeof createJoined> | undefined>(undefined);

/** 这个控件在 `ButtonGroup` 里的拼接 class，不在组里时是空的。在组件函数里调用一次。 */
export function useJoined(): Accessor<string> {
  return Joined()?.join() ?? (() => "");
}
