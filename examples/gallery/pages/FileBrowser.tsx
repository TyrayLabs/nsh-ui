import { signal, Text, View } from "nsh";
import { FileBrowser } from "tyray-nsh-ui";
import { Disk, laptop, server } from "./files/disk";
import { type GalleryPage, Scene, Section } from "./section";

function Showcase() {
  const disk = new Disk(server());
  return (
    <Scene class="max-w-4xl">
      <FileBrowser testID="site" name="网站文件" icon="server" source={disk} defaultFolder="/var/www/shop" tree class="h-112" />
    </Scene>
  );
}

function Content() {
  const disk = new Disk(laptop(), 200, "me");
  const locked = new Disk(server());
  const whole = new Disk(server(), 100);
  locked.locked.add("/root");
  const opened = signal("还没有打开文件");
  const only = { list: disk.list };
  return (
    <View class="gap-8">
      <Section title="能改名、删除、改权限">
        <FileBrowser
          testID="browser"
          name="我的电脑"
          icon="hard-drive"
          source={disk}
          defaultFolder="/Users/me/site"
          onOpen={(entry) => opened.set(`打开了 ${entry.name}`)}
          class="h-88 rounded-lg border border-border"
        />
        <Text class="text-sm text-muted-foreground">{opened()}</Text>
      </Section>
      <Section title="左边带文件夹的树">
        <FileBrowser testID="root" name="整台服务器" icon="server" source={whole} defaultFolder="/" tree class="h-80 rounded-lg border border-border" />
      </Section>
      <Section title="只能看">
        <FileBrowser testID="readonly" name="只读" source={only} defaultFolder="/Users/me/Desktop" defaultShowHidden class="h-64 rounded-lg border border-border" />
        <Text class="text-sm text-muted-foreground">只写了 list，所以没有新建、改名和删除。</Text>
      </Section>
      <Section title="打不开时">
        <FileBrowser testID="denied" name="没有权限" source={locked} defaultFolder="/root" class="h-64 rounded-lg border border-border" />
      </Section>
    </View>
  );
}

export const fileBrowserPage: GalleryPage = {
  id: "file-browser",
  title: "文件浏览 FileBrowser",
  description: "看一个位置里的文件：路径、前进后退、排序、多选、改名和权限。",
  Showcase,
  Content,
};
