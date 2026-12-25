import { View } from "nsh";
import { TerminalTabs, type TerminalHost } from "tyray-nsh-ui";
import { shell } from "./files/shell";
import { type GalleryPage, Section } from "./section";

const hosts: TerminalHost[] = [
  { id: "web-01", name: "web-01", detail: "10.0.0.8", icon: "server", connect: shell({ host: "web-01", run: ["ls -l", "build"] }) },
  { id: "web-02", name: "web-02", detail: "10.0.0.9", icon: "server", connect: shell({ host: "web-02", folder: "/var/log/nginx", run: ["logs"] }) },
  { id: "db", name: "db", detail: "10.0.0.20", icon: "database", connect: shell({ host: "db", user: "postgres", folder: "/etc", run: ["cat nginx/sites-enabled/shop.conf"] }) },
];

function Showcase() {
  return <TerminalTabs testID="terminals" hosts={hosts} defaultOpen={["web-01", "web-02", "db"]} defaultSplit={2} class="h-128 max-w-5xl" />;
}

function Content() {
  const local: TerminalHost = { id: "local", name: "这台电脑", icon: "terminal", connect: shell({ host: "laptop", user: "me", folder: "/home/deploy", delay: 100 }) };
  return (
    <View class="gap-8">
      <Section title="只有一个地方">
        <TerminalTabs testID="terminals-local" accessibilityLabel="本机终端" hosts={[local]} class="h-72" />
      </Section>
      <Section title="一个都没打开">
        <TerminalTabs testID="terminals-empty" accessibilityLabel="没有打开的" hosts={hosts} defaultOpen={[]} class="h-56" />
      </Section>
    </View>
  );
}

export const terminalTabsPage: GalleryPage = {
  id: "terminal-tabs",
  title: "多标签终端 TerminalTabs",
  description: "同时开几个终端，可以并排看，后台有新输出时标签上有小圆点。",
  Showcase,
  Content,
};
