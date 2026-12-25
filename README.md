<div align="center">

<a href="https://tyraylabs.github.io/tyray-nsh-ui/"><img src="docs/readme/hero.svg" width="100%" alt="tyray-nsh-ui：115 个组件，纯 TSX，装上就能用。点这里在线看。"></a>

<br>

<a href="https://tyraylabs.github.io/tyray-nsh-ui/"><img src="https://img.shields.io/badge/在线玩一玩-ec4899?style=for-the-badge" alt="在线玩一玩"></a>
<a href="#-三步用起来"><img src="https://img.shields.io/badge/三步用起来-f97316?style=for-the-badge&logo=rocket&logoColor=white" alt="三步用起来"></a>
<a href="#-全部组件"><img src="https://img.shields.io/badge/全部组件-115-8b5cf6?style=for-the-badge" alt="全部组件：115 个"></a>

<a href="https://github.com/TyrayLabs/tyray-nsh-ui/actions/workflows/site.yml"><img src="https://github.com/TyrayLabs/tyray-nsh-ui/actions/workflows/site.yml/badge.svg" alt="检查、测试和发布的状态"></a>
<a href="https://nsh.dev"><img src="https://img.shields.io/badge/nsh-0.11+-0ea5e9" alt="需要 nsh 0.11 或更新"></a>
<a href="LICENSE"><img src="https://img.shields.io/badge/许可-MIT-10b981" alt="MIT 许可"></a>
<img src="https://img.shields.io/badge/Rust-0_行-eab308" alt="0 行 Rust">

给 [nsh（Native Shell）](https://nsh.dev) 用的组件库，外观照 [shadcn/ui](https://ui.shadcn.com)。<br>
一套代码，桌面窗口和网页都能用。

115 shadcn/ui-style components for [NSH (Native Shell)](https://nsh.dev), written in pure TSX and Tailwind.

</div>

<img src="docs/readme/line.svg" width="100%" height="6" alt="">

<table>
<tr>
<td width="600" align="center" valign="top"><img src="docs/readme/blocks.svg" width="72" alt=""><br><b>115 个组件</b><br><sub>shadcn/ui 的 66 个全都有，再加二十多种图表、SFTP 文件管理器、多标签终端、闪卡、文字动效等 49 个</sub></td>
<td width="600" align="center" valign="top"><img src="docs/readme/theme.svg" width="72" alt=""><br><b>跟着主题变</b><br><sub>颜色、圆角、字号都来自主题，自动适应浅色和深色</sub></td>
</tr>
<tr>
<td width="600" align="center" valign="top"><img src="docs/readme/keys.svg" width="72" alt=""><br><b>键盘也能用</b><br><sub>方向键、焦点和弹出位置交给 nsh/base，读屏软件也照顾到</sub></td>
<td width="600" align="center" valign="top"><img src="docs/readme/code.svg" width="72" alt=""><br><b>纯 TSX</b><br><sub>样式就是 Tailwind，打开就能看懂，拿去就能改</sub></td>
</tr>
</table>

<img src="docs/readme/marquee.svg" width="100%" alt="全部组件的名字，下面有可以点的列表">

## 🚀 三步用起来

**1. 装上**：在你的 nsh 项目里运行

```sh
nsh add github:TyrayLabs/tyray-nsh-ui
```

**2. 套上主题**：启动时调用一次 `applyTheme()`

**3. 开始拼**

```tsx
import { mount, signal, View } from "nsh";
import { applyTheme, Button, Rate, toast, Toaster } from "tyray-nsh-ui";

applyTheme();

function App() {
  const stars = signal(5);
  return (
    <View class="flex-1 items-center justify-center gap-4 bg-background">
      <Rate value={stars()} onChange={({ value }) => stars.set(value)} />
      <Button onPress={() => toast({ title: `收到 ${stars()} 颗星` })}>打个分</Button>
      <Toaster />
    </View>
  );
}

mount(() => <App />);
```

> [!TIP]
> 用过 shadcn/ui 的话，名字、种类和大小都是你熟悉的那一套。只有两处要记：弹层把按钮写进 `trigger`，列表把选项写进 `items`。

<details>
<summary><b>🔔 弹层怎么写</b></summary>

<br>

不用拼 `DialogTrigger` 和 `DialogContent`，按钮和内容会自动关联：

```tsx
<Dialog trigger={<Button variant="outline">编辑资料</Button>}>
  <DialogHeader>
    <DialogTitle>编辑资料</DialogTitle>
    <DialogDescription>完成后点保存。</DialogDescription>
  </DialogHeader>
</Dialog>
```

</details>

<details>
<summary><b>🎯 下拉列表怎么写</b></summary>

<br>

```tsx
<Select
  placeholder="选择水果"
  items={[
    { value: "apple", title: "苹果" },
    { value: "banana", title: "香蕉" },
  ]}
  onChange={({ value }) => console.log(value)}
/>
```

</details>

<details>
<summary><b>📝 表单怎么写</b></summary>

<br>

标签、控件和出错文字放进同一个 `Field` 就联系起来了，不用写 id：

```tsx
<Field invalid={!name()}>
  <FieldLabel>名字</FieldLabel>
  <Input value={name()} onChange={({ value }) => name.set(value)} />
  <FieldError>{name() ? "" : "请填写名字"}</FieldError>
</Field>
```

</details>

<details>
<summary><b>🎨 换成自己的颜色</b></summary>

<br>

`theme` 是 shadcn 的 `cssVars` 格式。只写要改的，用 `setTheme` 代替 `applyTheme`：

```tsx
import { setTheme } from "nsh";
import { theme } from "tyray-nsh-ui";

const { light, dark } = theme.cssVars;
setTheme({
  cssVars: {
    ...theme.cssVars,
    light: { ...light, primary: "#1d4ed8", "primary-foreground": "#ffffff" },
    dark: { ...dark, primary: "#93c5fd", "primary-foreground": "#172554" },
  },
});
```

</details>

## 🧩 全部组件

点名字直接打开它的在线演示。每个演示的代码在 [`examples/gallery/pages`](examples/gallery/pages)。

<table>
<tr>
<td colspan="2" width="1200" valign="top">

#### 📊 图表

<sub>从柱状图到桑基图，二十多种，鼠标、手指和键盘都能逐个看</sub>

<a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=chart"><code>Chart</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=bar-chart"><code>BarChart</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=line-chart"><code>LineChart</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=bar-race-chart"><code>BarRaceChart</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=bump-chart"><code>BumpChart</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=combo-chart"><code>ComboChart</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=scatter-chart"><code>ScatterChart</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=stream-chart"><code>StreamChart</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=radar-chart"><code>RadarChart</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=radial-bar-chart"><code>RadialBarChart</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=gauge-chart"><code>GaugeChart</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=rose-chart"><code>RoseChart</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=heatmap-chart"><code>HeatmapChart</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=calendar-chart"><code>CalendarChart</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=funnel-chart"><code>FunnelChart</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=waterfall-chart"><code>WaterfallChart</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=candlestick-chart"><code>CandlestickChart</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=box-plot-chart"><code>BoxPlotChart</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=gantt-chart"><code>GanttChart</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=pictorial-chart"><code>PictorialChart</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=treemap-chart"><code>TreemapChart</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=sunburst-chart"><code>SunburstChart</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=tree-chart"><code>TreeChart</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=sankey-chart"><code>SankeyChart</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=chord-chart"><code>ChordChart</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=graph-chart"><code>GraphChart</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=parallel-chart"><code>ParallelChart</code></a>

</td>
</tr>
<tr>
<td colspan="2" width="1200" valign="top">

#### 📁 文件和终端

<sub>文件树、SFTP 双栏管理，能多开、能分屏的终端</sub>

<a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=file-tree"><code>FileTree</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=file-browser"><code>FileBrowser</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=sftp-manager"><code>SftpManager</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=terminal"><code>Terminal</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=terminal-tabs"><code>TerminalTabs</code></a>

</td>
</tr>
<tr>
<td colspan="2" width="1200" valign="top">

#### 🪄 文字动效

<sub>会动的标题和句子，适合首页和 AI 回答</sub>

<a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=text-flip"><code>TextFlip</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=typewriter"><code>Typewriter</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=text-reveal"><code>TextReveal</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=scramble-text"><code>ScrambleText</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=canvas-text"><code>CanvasText</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=squiggly-text"><code>SquigglyText</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=text-highlight"><code>TextHighlight</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=flip-board"><code>FlipBoard</code></a>

</td>
</tr>
<tr>
<td width="600" valign="top">

#### 📝 表单

<sub>填写、勾选、打分</sub>

<a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=input"><code>Input</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=textarea"><code>Textarea</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=label"><code>Label</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=field"><code>Field</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=input-group"><code>InputGroup</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=input-otp"><code>InputOTP</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=checkbox"><code>Checkbox</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=switch"><code>Switch</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=radio-group"><code>RadioGroup</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=slider"><code>Slider</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=rate"><code>Rate</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=mentions"><code>Mentions</code></a>

</td>
<td width="600" valign="top">

#### ✨ 显示

<sub>信息怎么摆好看</sub>

<a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=alert"><code>Alert</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=badge"><code>Badge</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=card"><code>Card</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=empty"><code>Empty</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=item"><code>Item</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=avatar"><code>Avatar</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=progress"><code>Progress</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=skeleton"><code>Skeleton</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=spinner"><code>Spinner</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=kbd"><code>Kbd</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=separator"><code>Separator</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=aspect-ratio"><code>AspectRatio</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=typography"><code>Typography</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=direction"><code>Direction</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=qr-code"><code>QRCode</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=timeline"><code>Timeline</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=watermark"><code>Watermark</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=border-beam"><code>BorderBeam</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=holo-card"><code>HoloCard</code></a>

</td>
</tr>
<tr>
<td width="600" valign="top">

#### 🎯 选择和日期

<sub>从列表、日历里挑</sub>

<a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=select"><code>Select</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=native-select"><code>NativeSelect</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=combobox"><code>Combobox</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=command"><code>Command</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=calendar"><code>Calendar</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=date-picker"><code>DatePicker</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=cascader"><code>Cascader</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=transfer"><code>Transfer</code></a>

</td>
<td width="600" valign="top">

#### 🔔 弹层

<sub>盖在页面上的一切</sub>

<a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=dialog"><code>Dialog</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=alert-dialog"><code>AlertDialog</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=sheet"><code>Sheet</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=drawer"><code>Drawer</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=popover"><code>Popover</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=hover-card"><code>HoverCard</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=tooltip"><code>Tooltip</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=dropdown-menu"><code>DropdownMenu</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=context-menu"><code>ContextMenu</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=menubar"><code>Menubar</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=toast"><code>Toast</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=user-guide"><code>UserGuide</code></a>

</td>
</tr>
<tr>
<td width="600" valign="top">

#### 🧭 导航和操作

<sub>切换、展开、翻页</sub>

<a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=button-group"><code>ButtonGroup</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=toggle"><code>Toggle</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=toggle-group"><code>ToggleGroup</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=tabs"><code>Tabs</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=accordion"><code>Accordion</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=collapsible"><code>Collapsible</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=breadcrumb"><code>Breadcrumb</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=pagination"><code>Pagination</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=navigation-menu"><code>NavigationMenu</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=sidebar"><code>Sidebar</code></a>

</td>
<td width="600" valign="top">

#### 📋 数据

<sub>表格、轮播、代码</sub>

<a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=table"><code>Table</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=data-table"><code>DataTable</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=carousel"><code>Carousel</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=resizable"><code>Resizable</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=scroll-area"><code>ScrollArea</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=code-block"><code>CodeBlock</code></a>

</td>
</tr>
<tr>
<td width="600" valign="top">

#### 💬 对话

<sub>聊天和 AI 界面</sub>

<a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=message"><code>Message</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=message-scroller"><code>MessageScroller</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=bubble"><code>Bubble</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=marker"><code>Marker</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=attachment"><code>Attachment</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=trace"><code>Trace</code></a> <a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=questionnaire"><code>Questionnaire</code></a>

</td>
<td width="600" valign="top">

#### 🧱 基础

<sub>每个界面都要用</sub>

<a href="https://tyraylabs.github.io/tyray-nsh-ui/?page=button"><code>Button</code></a> <a href="src/components/icon.tsx"><code>Icon</code></a>

</td>
</tr>
</table>

和 shadcn/ui 不一样的地方，以及为什么不一样，都写在 [DESIGN.md](DESIGN.md)。

<img src="docs/readme/line.svg" width="100%" height="6" alt="">

## 🛠️ 一起来改

```sh
git clone https://github.com/TyrayLabs/tyray-nsh-ui
cd tyray-nsh-ui/examples/gallery
nsh run                # 打开首页和展示窗口
nsh run --target web   # 或者在浏览器里看
```

| 提交前 | 做什么 |
|---|---|
| `nsh check` | 检查类型和 class |
| `nsh test` | 跑全部测试 |

写组件前先看 [CLAUDE.md](CLAUDE.md) 和 [DESIGN.md](DESIGN.md)。

> [!NOTE]
> 目前在 Windows 和网页上实际看过。nsh 也支持 macOS、Linux、iOS 和 Android，组件考虑了这些平台，但还没有在真机上验证，欢迎来报告。

<img src="docs/readme/line.svg" width="100%" height="6" alt="">

<div align="center">

**站在这些项目的肩膀上**

[shadcn/ui](https://github.com/shadcn-ui/ui) 的命名、尺寸和样式　·　[Lucide](https://lucide.dev) 的图标　·　[Project Nayuki](https://www.nayuki.io/page/qr-code-generator-library) 的二维码编码方法<br>
补充的组件参考了 [Ant Design](https://ant.design) 和 [Semi Design](https://semi.design) 的功能，HoloCard 的点子来自 [pokemon-cards-css](https://github.com/simeydotme/pokemon-cards-css)，文字动效参考了 [Aceternity UI](https://ui.aceternity.com) 的效果，图表的种类参考了 [Apache ECharts](https://echarts.apache.org)，代码都是重新写的

<sub>[MIT 许可](LICENSE)　·　[第三方许可](THIRD_PARTY_LICENSES.md)</sub>

</div>
