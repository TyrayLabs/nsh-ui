import { cleanup, Text, View } from "nsh";
import { Terminal, type TerminalRef } from "tyray-nsh-ui";
import wallpaper from "./cards/whale-bg.webp";
import { shell } from "./files/shell";
import { type GalleryPage, Scene, Section } from "./section";

function Showcase() {
  return (
    <Scene class="max-w-4xl">
      <Terminal testID="terminal" name="web-01" detail="deploy@10.0.0.8" icon="server" connect={shell({ host: "web-01", run: ["help"] })} class="h-112" />
    </Scene>
  );
}

const steps = [
  "\x1b[36m$\x1b[0m npm ci",
  "added 412 packages in 9s",
  "\x1b[36m$\x1b[0m npm test",
  "\x1b[32m✓\x1b[0m 购物车能加能减 (12ms)",
  "\x1b[32m✓\x1b[0m 下单后库存减少 (48ms)",
  "\x1b[31m✗\x1b[0m 优惠码过期后不能用 (31ms)",
  "  \x1b[31m应该是 false，得到 true\x1b[0m",
  "\x1b[33m1 个没有通过，不再发布\x1b[0m",
];

/** 只看不能输入，一行一行出来。 */
function BuildLog() {
  let log: TerminalRef | undefined;
  let next = 0;
  const timer = setInterval(() => {
    if (next < steps.length) log?.write(`${steps[next++]}\r\n`);
    else clearInterval(timer);
  }, 260);
  cleanup(() => clearInterval(timer));
  return <Terminal testID="terminal-log" name="构建日志" icon="file-terminal" readOnly ref={(node) => (log = node)} class="h-72 rounded-lg border border-border" />;
}

function Content() {
  return (
    <View class="gap-8">
      <Section title="背景图片和配色">
        <Terminal
          testID="terminal-image"
          name="erp-02"
          connect={shell({ host: "erp-02", user: "root", folder: "/etc/nginx", run: ["ls -l", "colors"] })}
          defaultScheme="tokyo-night"
          defaultBackground={wallpaper.url}
          backgroundDim={0.6}
          class="h-80 rounded-lg border border-border"
        />
        <Text class="text-sm text-muted-foreground">按右键或打开“更多”，可以换图片、配色和字号。</Text>
      </Section>
      <Section title="只看的日志">
        <BuildLog />
      </Section>
      <Section title="连不上时">
        <Terminal
          testID="terminal-failed"
          name="backup-02"
          detail="deploy@10.0.0.9"
          icon="server"
          connect={async () => {
            await new Promise((done) => setTimeout(done, 400));
            throw new Error("服务器没有响应。检查地址和端口，或者稍后再试。");
          }}
          class="h-56 rounded-lg border border-border"
        />
      </Section>
    </View>
  );
}

export const terminalPage: GalleryPage = {
  id: "terminal",
  title: "终端 Terminal",
  description: "敲命令、看输出：右键菜单、查找、配色、背景图，断开后能重新连接。",
  Showcase,
  Content,
};
