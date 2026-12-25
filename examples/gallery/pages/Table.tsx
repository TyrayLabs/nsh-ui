import { signal, Text, View } from "nsh";
import {
  Avatar,
  Badge,
  type BadgeVariant,
  Button,
  Icon,
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "tyray-nsh-ui";
import { portrait } from "./sample";
import { type GalleryPage, Scene, Section } from "./section";

const projects: { name: string; owner: string; tone: string; state: string; look: BadgeVariant; due: string }[] = [
  { name: "官网改版", owner: "林晓", tone: "#7d8fa8", state: "进行中", look: "secondary", due: "1 月 12 日" },
  { name: "Windows 安装包", owner: "周远", tone: "#a58b74", state: "已延期", look: "destructive", due: "12 月 20 日" },
  { name: "帮助中心", owner: "陈默", tone: "#7f9a86", state: "进行中", look: "secondary", due: "1 月 28 日" },
  { name: "用户访谈", owner: "林晓", tone: "#7d8fa8", state: "未开始", look: "outline", due: "2 月 5 日" },
];

/** 团队的项目列表。 */
function ProjectsScene() {
  return (
    <Scene class="max-w-2xl">
      <View class="flex-row items-center gap-3 px-5 py-4">
        <View class="min-w-0 flex-1 gap-0.5">
          <Text class="text-base font-semibold text-card-foreground">项目</Text>
          <Text class="text-sm text-muted-foreground">4 个项目，1 个已延期</Text>
        </View>
        <Button size="sm" iconStart={<Icon name="plus" />}>
          新建项目
        </Button>
      </View>
      <View class="border-t border-border px-3 pb-1">
        <Table accessibilityLabel="项目">
          <TableHeader>
            <TableRow>
              <TableHead class="flex-2">名称</TableHead>
              <TableHead>负责人</TableHead>
              <TableHead>状态</TableHead>
              <TableHead class="text-right">截止日期</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {projects.map((project) => (
              <TableRow>
                <TableCell class="flex-2 font-medium">{project.name}</TableCell>
                <TableCell>
                  <View class="flex-row items-center gap-2">
                    <Avatar size="sm" name={project.owner} src={portrait(project.tone)} />
                    <Text class="text-sm text-card-foreground">{project.owner}</Text>
                  </View>
                </TableCell>
                <TableCell class="items-start">
                  <Badge variant={project.look}>{project.state}</Badge>
                </TableCell>
                <TableCell class="text-right tabular-nums">{project.due}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </View>
    </Scene>
  );
}

const invoices = [
  { id: "INV001", status: "已付款", method: "信用卡", amount: "¥250.00" },
  { id: "INV002", status: "待付款", method: "支付宝", amount: "¥150.00" },
  { id: "INV003", status: "未付款", method: "银行转账", amount: "¥350.00" },
  { id: "INV004", status: "已付款", method: "微信支付", amount: "¥450.00" },
];
const products = [
  { name: "无线鼠标", price: "¥129.00" },
  { name: "机械键盘", price: "¥499.00" },
  { name: "USB-C 扩展坞", price: "¥329.00" },
];
const people = [
  ["林小雨", "产品设计", "上海", "2021 年 3 月", "xiaoyu.lin@example.com"],
  ["陈思远", "后端开发", "杭州", "2019 年 8 月", "siyuan.chen@example.com"],
  ["Emily Zhao", "市场", "新加坡", "2023 年 1 月", "emily.zhao@example.com"],
];

function Tables() {
  const selected = signal("INV002");
  return (
    <View class="gap-8">
      <Section title="说明和合计">
        <Table accessibilityLabel="最近的发票" testID="invoices">
          <TableHeader>
            <TableRow>
              <TableHead class="w-24 flex-none">发票</TableHead>
              <TableHead>状态</TableHead>
              <TableHead>付款方式</TableHead>
              <TableHead class="text-right">金额</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {invoices.map((invoice) => (
              <TableRow testID={`row-${invoice.id}`}>
                <TableCell class="w-24 flex-none font-medium">{invoice.id}</TableCell>
                <TableCell>{invoice.status}</TableCell>
                <TableCell>{invoice.method}</TableCell>
                <TableCell class="text-right tabular-nums">{invoice.amount}</TableCell>
              </TableRow>
            ))}
          </TableBody>
          <TableFooter>
            <TableRow>
              <TableCell>合计</TableCell>
              <TableCell class="text-right tabular-nums">¥1,200.00</TableCell>
            </TableRow>
          </TableFooter>
          <TableCaption>最近的发票</TableCaption>
        </Table>
      </Section>
      <Section title="选中的行">
        <Table accessibilityLabel="选择发票">
          <TableBody>
            {invoices.map((invoice) => (
              <TableRow testID={`pick-${invoice.id}`} selected={selected() === invoice.id}>
                <TableCell class="font-medium">{invoice.id}</TableCell>
                <TableCell>{invoice.status}</TableCell>
                <TableCell class="text-right tabular-nums">{invoice.amount}</TableCell>
                <TableCell class="w-20 flex-none items-end py-1">
                  <Button variant="outline" size="sm" testID={`choose-${invoice.id}`} onPress={() => selected.set(invoice.id)}>
                    选择
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Section>
      <Section title="带操作">
        <Table accessibilityLabel="商品">
          <TableHeader>
            <TableRow>
              <TableHead>商品</TableHead>
              <TableHead>价格</TableHead>
              <TableHead class="w-16 flex-none text-right">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.map((product) => (
              <TableRow>
                <TableCell class="font-medium">{product.name}</TableCell>
                <TableCell class="tabular-nums">{product.price}</TableCell>
                <TableCell class="w-16 flex-none items-end py-1">
                  <Button variant="ghost" size="icon-sm" accessibilityLabel={`${product.name}的更多操作`}>
                    <Icon name="ellipsis" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Section>
      <Section title="放不下时横向滚动">
        <Table class="min-w-200" accessibilityLabel="同事" testID="wide">
          <TableHeader>
            <TableRow>
              {["姓名", "岗位", "城市", "入职", "邮箱"].map((title, i) => (
                <TableHead class={i === 4 ? "flex-2" : ""}>{title}</TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {people.map((person) => (
              <TableRow>
                {person.map((value, i) => (
                  <TableCell class={i === 4 ? "flex-2" : ""}>{value}</TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Section>
    </View>
  );
}

export const tablePage: GalleryPage = {
  id: "table",
  title: "表格 Table",
  description: "用行和列展示不多的数据。",
  Showcase: ProjectsScene,
  Content: Tables,
};
