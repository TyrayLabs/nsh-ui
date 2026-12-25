// 首屏窗口里的五个应用。每个都是能操作的，只用 tyray-nsh-ui 的组件和排版。
import { cleanup, type JSX, Scroll, signal, Text, View } from "nsh";
import {
  AreaChart,
  Avatar,
  Badge,
  Bubble,
  BubbleContent,
  Button,
  Field,
  FieldDescription,
  FieldLabel,
  Icon,
  type IconName,
  Input,
  Label,
  Message,
  MessageAvatar,
  MessageContent,
  PieChart,
  RadioGroup,
  RadioGroupItem,
  Select,
  SftpManager,
  type SftpManagerProps,
  Slider,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TerminalTabs,
  ToggleGroup,
  ToggleGroupItem,
} from "tyray-nsh-ui";
import { Disk, laptop, server } from "../pages/files/disk";
import { shell } from "../pages/files/shell";
import { portrait } from "../pages/sample";
import { between } from "../pages/SftpManager";

function Files() {
  const [local, remote] = [new Disk(laptop(), 80, "me"), new Disk(server(), 180)];
  const status = signal<SftpManagerProps["status"]>("connected");
  return (
    <SftpManager
      testID="app-files"
      local={{ source: local, folder: "/Users/me/site" }}
      remote={{ source: remote, name: "web-01", folder: "/var/www/shop" }}
      host="deploy@web-01:22"
      status={status()}
      onConnect={() => {
        status.set("connecting");
        setTimeout(() => status.set("connected"), 900);
      }}
      onDisconnect={() => status.set("disconnected")}
      transfer={between(local, remote)}
      class="flex-1 rounded-none border-0"
    />
  );
}

function Shell() {
  const hosts = [
    { id: "web-01", name: "web-01", icon: "server" as const, connect: shell({ host: "web-01", run: ["help"] }) },
    { id: "web-02", name: "web-02", icon: "server" as const, connect: shell({ host: "web-02", folder: "/var/log/nginx", run: ["logs"] }) },
  ];
  return <TerminalTabs testID="app-shell" hosts={hosts} defaultOpen={["web-01", "web-02"]} class="flex-1 rounded-none border-0" />;
}

/** 每天的营业额，周末高，编出来的。 */
const days = Array.from({ length: 30 }, (_, i) => {
  const weekend = i % 7 > 4 ? 1.45 : 1;
  return {
    day: `12/${i + 1}`,
    online: Math.round((180 + i * 5 + 42 * Math.sin(i / 2.3)) * weekend),
    store: Math.round((120 + 26 * Math.cos(i / 3)) * weekend),
  };
});
const orders = [
  { no: "8213", who: "林晓", what: "帆布包，2 件", pay: 236, state: "待发货" },
  { no: "8212", who: "周远", what: "陶瓷杯", pay: 89, state: "已发货" },
  { no: "8210", who: "许诺", what: "手冲壶", pay: 418, state: "退款中" },
];

/** 桌面上正好放得下，不用滚：不然鼠标滚到这里时，页面会先停一下。 */
function Shop() {
  const span = signal("30");
  const shown = () => days.slice(-Number(span()));
  const total = (key: "online" | "store") => shown().reduce((all, day) => all + day[key], 0);
  const sold = () => total("online") + total("store");
  const stats = (): [string, string][] => [
    ["营业额", `¥${sold().toLocaleString()}`],
    ["订单", Math.round(sold() / 86).toLocaleString()],
    ["平均每单", "¥86"],
    ["退款率", span() === "7" ? "1.2%" : "1.8%"],
  ];
  return (
    <Scroll testID="app-shop" class="@container/shop flex-1">
      <View class="gap-5 p-4 @2xl/shop:p-6">
        <View class="flex-row flex-wrap items-center gap-3">
          <Text class="flex-1 basis-32 text-lg font-semibold text-foreground">店铺概览</Text>
          <ToggleGroup variant="outline" size="sm" spacing={0} accessibilityLabel="看几天" value={[span()]} onChange={({ value }) => value[0] && span.set(value[0])}>
            <ToggleGroupItem value="7">7 天</ToggleGroupItem>
            <ToggleGroupItem value="14">14 天</ToggleGroupItem>
            <ToggleGroupItem value="30">30 天</ToggleGroupItem>
          </ToggleGroup>
        </View>
        <View class="flex-row flex-wrap gap-y-4">
          <Each of={stats()} key={([name]) => name}>
            {(stat) => (
              <View class="w-1/2 gap-1 @xl/shop:w-1/4">
                <Text class="text-sm text-muted-foreground">{stat()[0]}</Text>
                <Text class="text-2xl font-semibold tracking-tight text-foreground tabular-nums">{stat()[1]}</Text>
              </View>
            )}
          </Each>
        </View>
        <View class="gap-6 @3xl/shop:flex-row">
          <AreaChart
            accessibilityLabel="每天的营业额，周末明显更高"
            data={shown()}
            xKey="day"
            config={{ online: { label: "线上", color: "chart-1" }, store: { label: "门店", color: "chart-2" } }}
            stacked
            appearKey={span()}
            formatValue={(value) => `¥${value.toLocaleString()}`}
            ticks={6}
            class="aspect-auto h-52 @3xl/shop:flex-2"
          />
          <PieChart
            accessibilityLabel="线上和门店各占多少"
            data={[
              { from: "online", sold: total("online") },
              { from: "store", sold: total("store") },
            ]}
            nameKey="from"
            valueKey="sold"
            config={{ online: { label: "线上", color: "chart-1" }, store: { label: "门店", color: "chart-2" } }}
            donut
            legend={false}
            class="aspect-auto h-52 @3xl/shop:flex-1"
          >
            <Text class="text-xl font-semibold text-foreground tabular-nums">{`${Math.round((total("online") / sold()) * 100)}%`}</Text>
            <Text class="text-xs text-muted-foreground">来自线上</Text>
          </PieChart>
        </View>
        <Table accessibilityLabel="最近的订单">
          <TableHeader>
            <TableRow>
              <TableHead>订单</TableHead>
              <TableHead>买家</TableHead>
              <TableHead class="flex-2 @max-xl/shop:hidden">买了什么</TableHead>
              <TableHead>状态</TableHead>
              <TableHead class="text-right">金额</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.map((order) => (
              <TableRow>
                <TableCell class="tabular-nums">{order.no}</TableCell>
                <TableCell>{order.who}</TableCell>
                <TableCell class="flex-2 @max-xl/shop:hidden">{order.what}</TableCell>
                <TableCell class="items-start">
                  <Badge variant={order.state === "待发货" ? "default" : order.state === "退款中" ? "destructive" : "secondary"}>{order.state}</Badge>
                </TableCell>
                <TableCell class="text-right tabular-nums">{`¥${order.pay}`}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </View>
    </Scroll>
  );
}

const friends = [
  { name: "周远", tone: "#a58b74", last: "手机上也试过，不闷了。", unread: 0 },
  { name: "林晓", tone: "#7d8fa8", last: "安装包发你了", unread: 2 },
  { name: "陈默", tone: "#7f9a86", last: "周五评审改到三点", unread: 0 },
];

interface Line {
  mine: boolean;
  text: string;
}

function Chat() {
  const at = signal(0);
  const draft = signal("");
  /** 点开过的，不再显示未读。 */
  const read = signal([0]);
  const lines = signal<Record<number, Line[]>>({
    0: [
      { mine: false, text: "首页的图我换好了，你看看。" },
      { mine: true, text: "好看，比之前透气。" },
      { mine: false, text: "手机上也试过，不闷了。" },
    ],
    1: [
      { mine: true, text: "Windows 的包打好了吗？" },
      { mine: false, text: "安装包发你了" },
    ],
    2: [{ mine: false, text: "周五评审改到三点" }],
  });
  const add = (who: number, line: Line) => lines.update((all) => ({ ...all, [who]: [...all[who], line] }));
  let timer: ReturnType<typeof setTimeout> | undefined;
  cleanup(() => clearTimeout(timer));
  const send = () => {
    const text = draft().trim();
    if (!text) return;
    const who = at();
    add(who, { mine: true, text });
    draft.set("");
    clearTimeout(timer);
    timer = setTimeout(() => add(who, { mine: false, text: "收到，我看一下。" }), 1200);
  };
  const face = (who: number) => <Avatar name={friends[who].name} src={portrait(friends[who].tone)} />;
  return (
    <View testID="app-chat" class="@container/chat min-h-0 flex-1 flex-row">
      <View class="w-60 gap-1 border-r border-border bg-muted/30 p-2 @max-xl/chat:w-16">
        {friends.map((friend, i) => (
          <Button
            variant="ghost"
            accessibilityLabel={`和${friend.name}聊天${friend.unread ? `，${friend.unread} 条未读` : ""}`}
            accessibilityState={{ selected: at() === i }}
            onPress={() => {
              at.set(i);
              read.update((all) => [...all, i]);
            }}
            class={`h-auto justify-start gap-3 px-2 py-2 ${at() === i ? "bg-primary/10" : ""}`}
          >
            {face(i)}
            <View class="min-w-0 flex-1 @max-xl/chat:hidden">
              <Text class="text-left text-sm font-medium text-foreground">{friend.name}</Text>
              <Text class="truncate text-left text-xs font-normal text-muted-foreground">{friend.last}</Text>
            </View>
            <If when={friend.unread > 0 && !read().includes(i)}>
              <View class="@max-xl/chat:hidden">
                <Badge>{friend.unread}</Badge>
              </View>
            </If>
          </Button>
        ))}
      </View>
      <View class="min-w-0 flex-1">
        <View class="h-12 flex-row items-center border-b border-border px-4">
          <Text class="text-sm font-medium text-foreground">{friends[at()].name}</Text>
        </View>
        <Scroll class="flex-1" contentClass="grow justify-end">
          <View class="gap-4 p-4">
            <Each of={lines()[at()]} key={(line, i) => `${at()}-${i}`}>
              {(line) => (
                <Message align={line().mine ? "end" : "start"}>
                  <If when={!line().mine}>
                    <MessageAvatar>{face(at())}</MessageAvatar>
                  </If>
                  <MessageContent>
                    <Bubble variant={line().mine ? "default" : "muted"}>
                      <BubbleContent>{line().text}</BubbleContent>
                    </Bubble>
                  </MessageContent>
                </Message>
              )}
            </Each>
          </View>
        </Scroll>
        <View class="flex-row gap-2 border-t border-border p-3">
          <Input
            testID="chat-draft"
            class="flex-1"
            accessibilityLabel="写消息"
            placeholder={`发给${friends[at()].name}`}
            submitBehavior="submit"
            value={draft()}
            onChange={({ value }) => draft.set(value)}
            onSubmit={send}
          />
          <Button size="icon" accessibilityLabel="发送" disabled={!draft().trim()} onPress={send}>
            <Icon name="arrow-up" />
          </Button>
        </View>
      </View>
    </View>
  );
}

function Settings() {
  const saved = signal(false);
  const volume = signal(60);
  const change = () => saved.set(false);
  const row = (title: string, detail: string, control: JSX.Element) => (
    <View class="flex-row items-center gap-4 border-t border-border py-4">
      <View class="min-w-0 flex-1 gap-0.5">
        <Text class="text-sm font-medium text-foreground">{title}</Text>
        <Text class="text-sm text-muted-foreground">{detail}</Text>
      </View>
      {control}
    </View>
  );
  return (
    <Scroll testID="app-settings" class="flex-1">
      <View class="mx-auto w-full max-w-2xl gap-6 p-4 sm:p-8">
        <View class="flex-row items-center gap-3">
          <Text class="flex-1 text-lg font-semibold text-foreground">偏好设置</Text>
          <Text role="status" class="text-sm text-muted-foreground">
            {saved() ? "已保存" : ""}
          </Text>
          <Button testID="sample" onPress={() => saved.set(true)}>
            保存
          </Button>
        </View>
        <View class="gap-5 sm:flex-row">
          <Field class="flex-1">
            <FieldLabel>名字</FieldLabel>
            <Input defaultValue="林晓" onChange={change} />
            <FieldDescription>同事会看到这个名字。</FieldDescription>
          </Field>
          <Field class="flex-1">
            <FieldLabel>语言</FieldLabel>
            <Select
              defaultValue="zh"
              onChange={change}
              items={[
                { value: "zh", title: "简体中文" },
                { value: "en", title: "English" },
                { value: "ja", title: "日本語" },
              ]}
            />
          </Field>
        </View>
        <Field>
          <FieldLabel>打开链接时</FieldLabel>
          <RadioGroup defaultValue="inside" onChange={change} class="gap-3">
            <Label>
              <RadioGroupItem value="inside" />
              在应用里打开
            </Label>
            <Label>
              <RadioGroupItem value="browser" />
              用系统的浏览器打开
            </Label>
          </RadioGroup>
        </Field>
        <View>
          {row("桌面通知", "有新消息时在右下角提醒", <Switch defaultChecked accessibilityLabel="桌面通知" onChange={change} />)}
          {row("开机启动", "登录电脑后自动打开", <Switch accessibilityLabel="开机启动" onChange={change} />)}
          {row(
            "提示音量",
            `${volume()}%`,
            <Slider
              class="w-32 sm:w-48"
              accessibilityLabel="提示音量"
              value={volume()}
              onChange={({ value }) => {
                volume.set(value as number);
                change();
              }}
            />,
          )}
        </View>
      </View>
    </Scroll>
  );
}

export interface HomeApp {
  id: string;
  /** 切换按钮上的名字，也是窗口的标题。 */
  name: string;
  icon: IconName;
  App: () => JSX.Element;
}

export const apps: HomeApp[] = [
  { id: "shop", name: "店铺后台", icon: "chart-column", App: Shop },
  { id: "files", name: "文件管理", icon: "folder", App: Files },
  { id: "shell", name: "终端", icon: "terminal", App: Shell },
  { id: "chat", name: "聊天", icon: "message-square", App: Chat },
  { id: "settings", name: "设置", icon: "settings", App: Settings },
];
