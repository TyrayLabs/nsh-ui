// 展示程序的网址：首页没有参数，组件页是 `?page=rate`。桌面上没有地址栏，只是换页。
import { cleanup, context, type JSX, signal, UrlScheme } from "nsh";
import { Link } from "nsh/base";
import { pages } from "./pages";

/** 首页的 id。 */
export const HOME = "";

const urlOf = (id: string) => (id ? `?page=${id}` : ".");

/** 从网址认出是哪一页，没有这一页时回到首页。 */
export function idOf(url: string | null) {
  const id = url && new URL(url, "https://tyray-nsh-ui.invalid/").searchParams.get("page");
  return pages.some((page) => page.id === id) ? id! : HOME;
}

/** 现在在哪一页，和换页。浏览器的前进后退也会换页。`start` 不写时从网址开始。 */
export function createRoute(start?: string) {
  const current = signal(start ?? idOf(UrlScheme.url()));
  const follow = ({ url }: { url: string }) => current.set(idOf(url));
  cleanup(UrlScheme.on("change", follow));
  cleanup(UrlScheme.on("open", follow));
  return {
    current,
    /** 首页滚到了哪里，从组件页后退时回到原处。 */
    homeOffset: 0,
    go(id: string) {
      if (id === HOME) this.homeOffset = 0;
      if (id === current()) return;
      current.set(id);
      UrlScheme.setUrl(urlOf(id), { history: "push" });
    },
  };
}

export const Route = context<ReturnType<typeof createRoute> | null>(null);

/** 去某一页的链接。网页上是真的链接，能在新标签页打开。 */
export function PageLink(props: { page: string; label?: string; class?: string; testID?: string; children?: JSX.Element }) {
  const route = Route();
  return (
    <Link
      testID={props.testID}
      href={urlOf(props.page)}
      openWith="app"
      onOpen={() => route?.go(props.page)}
      accessibilityLabel={props.label}
      class={`outline-none focus-visible:ring-3 focus-visible:ring-ring/50 ${props.class ?? ""}`}
    >
      {props.children}
    </Link>
  );
}
