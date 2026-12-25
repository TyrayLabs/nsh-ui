import { signal, View } from "nsh";
import { SftpManager, type SftpManagerProps, type SftpTransfer } from "tyray-nsh-ui";
import { Disk, laptop, server } from "./files/disk";
import { type GalleryPage, Section } from "./section";

/** 在两块假磁盘之间传，每秒约 9 MB。`error.log` 总是失败，用来展示重传。 */
export function between(local: Disk, remote: Disk, speed = 9 * 1024 * 1024) {
  return async (item: SftpTransfer, { progress, signal: stop }: Parameters<SftpManagerProps["transfer"]>[1]) => {
    const [from, to] = item.direction === "upload" ? [local, remote] : [remote, local];
    const files = from.under(item.from);
    const total = files.reduce((all, file) => all + (file.size ?? 0), 0) || item.size || 1024 * 1024;
    for (let done = 0; done < total; ) {
      await new Promise((next) => setTimeout(next, 120));
      if (stop.aborted) throw new Error("已取消");
      done = Math.min(total, done + speed * 0.12);
      if (item.name === "error.log" && done > total * 0.6) throw new Error("连接中断");
      progress(done, total);
    }
    if (!files.length) to.write(item.to, total, Date.now());
    for (const file of files) {
      const path = item.to + file.path.slice(item.from.length);
      if (file.kind === "folder") await to.makeFolder(path);
      else to.write(path, file.size ?? 0, Date.now());
    }
  };
}

function Showcase() {
  const [local, remote] = [new Disk(laptop(), 120, "me"), new Disk(server())];
  const status = signal<SftpManagerProps["status"]>("connected");
  const connect = () => {
    status.set("connecting");
    setTimeout(() => status.set("connected"), 1200);
  };
  return (
    <SftpManager
      testID="sftp"
      local={{ source: local, folder: "/Users/me/site" }}
      remote={{ source: remote, name: "web-01", folder: "/var/www/shop" }}
      host="deploy@web-01:22"
      status={status()}
      onConnect={connect}
      onDisconnect={() => status.set("disconnected")}
      transfer={between(local, remote)}
      class="h-160 max-w-5xl"
    />
  );
}

function Content() {
  const local = new Disk(laptop(), 120, "me");
  return (
    <View class="gap-8">
      <Section title="连不上时">
        <SftpManager
          testID="sftp-offline"
          local={{ source: local, name: "这台电脑", folder: "/Users/me" }}
          remote={{ source: new Disk(server()) }}
          host="deploy@backup-02:22"
          status="disconnected"
          problem="服务器没有响应。检查地址和端口，或者稍后再试。"
          onConnect={() => {}}
          transfer={async () => {}}
          class="h-96"
        />
      </Section>
    </View>
  );
}

export const sftpManagerPage: GalleryPage = {
  id: "sftp-manager",
  title: "SFTP 管理器 SftpManager",
  description: "左边本地、右边服务器，拖过去就传，下面看进度。",
  Showcase,
  Content,
};
