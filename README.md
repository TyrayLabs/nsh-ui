<div align="center">

<a href="https://tyraylabs.github.io/nsh-ui/"><img src="docs/readme/hero.svg" width="100%" alt="nsh-ui：75 个组件，纯 TSX，装上就能用。点这里在线看。"></a>

<br>

<a href="https://tyraylabs.github.io/nsh-ui/"><img src="https://img.shields.io/badge/在线玩一玩-ec4899?style=for-the-badge" alt="在线玩一玩"></a>
<a href="#-三步用起来"><img src="https://img.shields.io/badge/三步用起来-f97316?style=for-the-badge&logo=rocket&logoColor=white" alt="三步用起来"></a>
<a href="#-全部组件"><img src="https://img.shields.io/badge/全部组件-75-8b5cf6?style=for-the-badge" alt="全部组件：75 个"></a>

<a href="https://github.com/TyrayLabs/nsh-ui/actions/workflows/site.yml"><img src="https://github.com/TyrayLabs/nsh-ui/actions/workflows/site.yml/badge.svg" alt="检查、测试和发布的状态"></a>
<a href="https://nsh.dev"><img src="https://img.shields.io/badge/nsh-0.11+-0ea5e9" alt="需要 nsh 0.11 或更新"></a>
<a href="LICENSE"><img src="https://img.shields.io/badge/许可-MIT-10b981" alt="MIT 许可"></a>
<img src="https://img.shields.io/badge/Rust-0_行-eab308" alt="0 行 Rust">

给 [nsh（Native Shell）](https://nsh.dev) 用的组件库，外观照 [shadcn/ui](https://ui.shadcn.com)。<br>
一套代码，桌面窗口和网页都能用。

</div>

<img src="docs/readme/line.svg" width="100%" height="6" alt="">

<table>
<tr>
<td width="50%" align="center" valign="top"><img src="docs/readme/blocks.svg" width="72" alt=""><br><b>75 个组件</b><br><sub>shadcn/ui 的 66 个全都有，再加二维码、穿梭框等 9 个</sub></td>
<td width="50%" align="center" valign="top"><img src="docs/readme/theme.svg" width="72" alt=""><br><b>跟着主题变</b><br><sub>颜色、圆角、字号都来自主题，自动适应浅色和深色</sub></td>
</tr>
<tr>
<td width="50%" align="center" valign="top"><img src="docs/readme/keys.svg" width="72" alt=""><br><b>键盘也能用</b><br><sub>方向键、焦点和弹出位置交给 nsh/base，读屏软件也照顾到</sub></td>
<td width="50%" align="center" valign="top"><img src="docs/readme/code.svg" width="72" alt=""><br><b>纯 TSX</b><br><sub>样式就是 Tailwind，打开就能看懂，拿去就能改</sub></td>
</tr>
</table>

<img src="docs/readme/marquee.svg" width="100%" alt="全部组件的名字，下面有可以点的列表">

## 🚀 三步用起来

**1. 装上**：在你的 nsh 项目里运行

```sh
nsh add github:TyrayLabs/nsh-ui
```

**2. 套上主题**：启动时调用一次 `applyTheme()`

**3. 开始拼**

```tsx
import { mount, signal, View } from "nsh";
import { applyTheme, Button, Rate, toast, Toaster } from "nsh-ui";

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
import { theme } from "nsh-ui";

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

点名字看完整用法，想直接上手就去[在线展示](https://tyraylabs.github.io/nsh-ui/)。

<table>
<tr>
<td width="50%" valign="top">

#### 📝 表单

<sub>填写、勾选、打分</sub>

<a href="examples/gallery/pages/Input.tsx"><code>Input</code></a> <a href="examples/gallery/pages/Textarea.tsx"><code>Textarea</code></a> <a href="examples/gallery/pages/Label.tsx"><code>Label</code></a> <a href="examples/gallery/pages/Field.tsx"><code>Field</code></a> <a href="examples/gallery/pages/InputGroup.tsx"><code>InputGroup</code></a> <a href="examples/gallery/pages/InputOTP.tsx"><code>InputOTP</code></a> <a href="examples/gallery/pages/Checkbox.tsx"><code>Checkbox</code></a> <a href="examples/gallery/pages/Switch.tsx"><code>Switch</code></a> <a href="examples/gallery/pages/RadioGroup.tsx"><code>RadioGroup</code></a> <a href="examples/gallery/pages/Slider.tsx"><code>Slider</code></a> <a href="examples/gallery/pages/Rate.tsx"><code>Rate</code></a> <a href="examples/gallery/pages/Mentions.tsx"><code>Mentions</code></a>

</td>
<td width="50%" valign="top">

#### ✨ 显示

<sub>信息怎么摆好看</sub>

<a href="examples/gallery/pages/Alert.tsx"><code>Alert</code></a> <a href="examples/gallery/pages/Badge.tsx"><code>Badge</code></a> <a href="examples/gallery/pages/Card.tsx"><code>Card</code></a> <a href="examples/gallery/pages/Empty.tsx"><code>Empty</code></a> <a href="examples/gallery/pages/Item.tsx"><code>Item</code></a> <a href="examples/gallery/pages/Avatar.tsx"><code>Avatar</code></a> <a href="examples/gallery/pages/Progress.tsx"><code>Progress</code></a> <a href="examples/gallery/pages/Skeleton.tsx"><code>Skeleton</code></a> <a href="examples/gallery/pages/Spinner.tsx"><code>Spinner</code></a> <a href="examples/gallery/pages/Kbd.tsx"><code>Kbd</code></a> <a href="examples/gallery/pages/Separator.tsx"><code>Separator</code></a> <a href="examples/gallery/pages/AspectRatio.tsx"><code>AspectRatio</code></a> <a href="examples/gallery/pages/Typography.tsx"><code>Typography</code></a> <a href="examples/gallery/pages/Direction.tsx"><code>Direction</code></a> <a href="examples/gallery/pages/QRCode.tsx"><code>QRCode</code></a> <a href="examples/gallery/pages/Timeline.tsx"><code>Timeline</code></a> <a href="examples/gallery/pages/Watermark.tsx"><code>Watermark</code></a> <a href="examples/gallery/pages/BorderBeam.tsx"><code>BorderBeam</code></a>

</td>
</tr>
<tr>
<td width="50%" valign="top">

#### 🎯 选择和日期

<sub>从列表、日历里挑</sub>

<a href="examples/gallery/pages/Select.tsx"><code>Select</code></a> <a href="examples/gallery/pages/NativeSelect.tsx"><code>NativeSelect</code></a> <a href="examples/gallery/pages/Combobox.tsx"><code>Combobox</code></a> <a href="examples/gallery/pages/Command.tsx"><code>Command</code></a> <a href="examples/gallery/pages/Calendar.tsx"><code>Calendar</code></a> <a href="examples/gallery/pages/DatePicker.tsx"><code>DatePicker</code></a> <a href="examples/gallery/pages/Cascader.tsx"><code>Cascader</code></a> <a href="examples/gallery/pages/Transfer.tsx"><code>Transfer</code></a>

</td>
<td width="50%" valign="top">

#### 🔔 弹层

<sub>盖在页面上的一切</sub>

<a href="examples/gallery/pages/Dialog.tsx"><code>Dialog</code></a> <a href="examples/gallery/pages/AlertDialog.tsx"><code>AlertDialog</code></a> <a href="examples/gallery/pages/Sheet.tsx"><code>Sheet</code></a> <a href="examples/gallery/pages/Drawer.tsx"><code>Drawer</code></a> <a href="examples/gallery/pages/Popover.tsx"><code>Popover</code></a> <a href="examples/gallery/pages/HoverCard.tsx"><code>HoverCard</code></a> <a href="examples/gallery/pages/Tooltip.tsx"><code>Tooltip</code></a> <a href="examples/gallery/pages/DropdownMenu.tsx"><code>DropdownMenu</code></a> <a href="examples/gallery/pages/ContextMenu.tsx"><code>ContextMenu</code></a> <a href="examples/gallery/pages/Menubar.tsx"><code>Menubar</code></a> <a href="examples/gallery/pages/Toast.tsx"><code>Toast</code></a> <a href="examples/gallery/pages/UserGuide.tsx"><code>UserGuide</code></a>

</td>
</tr>
<tr>
<td width="50%" valign="top">

#### 🧭 导航和操作

<sub>切换、展开、翻页</sub>

<a href="examples/gallery/pages/ButtonGroup.tsx"><code>ButtonGroup</code></a> <a href="examples/gallery/pages/Toggle.tsx"><code>Toggle</code></a> <a href="examples/gallery/pages/ToggleGroup.tsx"><code>ToggleGroup</code></a> <a href="examples/gallery/pages/Tabs.tsx"><code>Tabs</code></a> <a href="examples/gallery/pages/Accordion.tsx"><code>Accordion</code></a> <a href="examples/gallery/pages/Collapsible.tsx"><code>Collapsible</code></a> <a href="examples/gallery/pages/Breadcrumb.tsx"><code>Breadcrumb</code></a> <a href="examples/gallery/pages/Pagination.tsx"><code>Pagination</code></a> <a href="examples/gallery/pages/NavigationMenu.tsx"><code>NavigationMenu</code></a> <a href="examples/gallery/pages/Sidebar.tsx"><code>Sidebar</code></a>

</td>
<td width="50%" valign="top">

#### 📊 数据

<sub>表格、图表、代码</sub>

<a href="examples/gallery/pages/Table.tsx"><code>Table</code></a> <a href="examples/gallery/pages/DataTable.tsx"><code>DataTable</code></a> <a href="examples/gallery/pages/Chart.tsx"><code>Chart</code></a> <a href="examples/gallery/pages/Carousel.tsx"><code>Carousel</code></a> <a href="examples/gallery/pages/Resizable.tsx"><code>Resizable</code></a> <a href="examples/gallery/pages/ScrollArea.tsx"><code>ScrollArea</code></a> <a href="examples/gallery/pages/CodeBlock.tsx"><code>CodeBlock</code></a>

</td>
</tr>
<tr>
<td width="50%" valign="top">

#### 💬 对话

<sub>聊天和 AI 界面</sub>

<a href="examples/gallery/pages/Message.tsx"><code>Message</code></a> <a href="examples/gallery/pages/MessageScroller.tsx"><code>MessageScroller</code></a> <a href="examples/gallery/pages/Bubble.tsx"><code>Bubble</code></a> <a href="examples/gallery/pages/Marker.tsx"><code>Marker</code></a> <a href="examples/gallery/pages/Attachment.tsx"><code>Attachment</code></a> <a href="examples/gallery/pages/Trace.tsx"><code>Trace</code></a> <a href="examples/gallery/pages/Questionnaire.tsx"><code>Questionnaire</code></a>

</td>
<td width="50%" valign="top">

#### 🧱 基础

<sub>每个界面都要用</sub>

<a href="examples/gallery/pages/Button.tsx"><code>Button</code></a> <a href="src/components/icon.tsx"><code>Icon</code></a>

</td>
</tr>
</table>

和 shadcn/ui 不一样的地方，以及为什么不一样，都写在 [DESIGN.md](DESIGN.md)。

<img src="docs/readme/line.svg" width="100%" height="6" alt="">

## 🛠️ 一起来改

```sh
git clone https://github.com/TyrayLabs/nsh-ui
cd nsh-ui/examples/gallery
nsh run                # 打开展示窗口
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
补充的组件参考了 [Ant Design](https://ant.design) 和 [Semi Design](https://semi.design) 的功能，代码是重新写的

<sub>[MIT 许可](LICENSE)　·　[第三方许可](THIRD_PARTY_LICENSES.md)</sub>

</div>
