# nsh-ui

给 [nsh（Native Shell）](https://nsh.dev) 用的组件库。外观照 [shadcn/ui](https://ui.shadcn.com)，用 TSX 和 Tailwind 写，键盘、焦点和弹出位置由 `nsh/base` 负责。

**[在线看全部组件](https://tyraylabs.github.io/nsh-ui/)**

- **75 项组件**：shadcn/ui 目录里的 66 项全都有，从按钮、表单到数据表格、图表和对话；另外补充了二维码、穿梭框、级联选择等 9 项。
- **跟随主题**：颜色、圆角、字号都来自主题，自动适应浅色和深色。
- **不用 Rust**：纯 TSX，装上就能用。

![浅色：日历、数据表格和图表](docs/light.png)

![深色：字段、侧边栏和代码块](docs/dark.png)

## 安装

需要 nsh 0.11 或更新的版本。在你的 nsh 项目里运行：

```sh
nsh add github:TyrayLabs/nsh-ui
```

## 使用

```tsx
import { mount, signal, View } from "nsh";
import { applyTheme, Button, Field, FieldLabel, Input, toast, Toaster } from "nsh-ui";

applyTheme();

function App() {
  const name = signal("");
  return (
    <View class="flex-1 gap-4 bg-background p-6">
      <Field>
        <FieldLabel>名字</FieldLabel>
        <Input value={name()} onChange={({ value }) => name.set(value)} />
      </Field>
      <Button class="self-start" onPress={() => toast({ title: `你好，${name()}` })}>
        打招呼
      </Button>
      <Toaster />
    </View>
  );
}

mount(() => <App />);
```

弹层把触发控件写在 `trigger` 里：

```tsx
<Dialog trigger={<Button variant="outline">编辑资料</Button>}>
  <DialogHeader>
    <DialogTitle>编辑资料</DialogTitle>
    <DialogDescription>完成后点保存。</DialogDescription>
  </DialogHeader>
</Dialog>
```

列表类控件用 `items` 传选项：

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

每个组件的完整用法见 [`examples/gallery/pages`](examples/gallery/pages)，和 shadcn/ui 不同的地方见 [DESIGN.md](DESIGN.md)。

## 组件

| 分组 | 组件 |
|---|---|
| 基础 | Button、Icon、Spinner、Kbd、Separator |
| 表单 | Input、Textarea、Label、Field、InputGroup、InputOTP、Checkbox、Switch、RadioGroup、Slider、Rate、Mentions |
| 选择和日期 | Select、NativeSelect、Combobox、Command、Calendar、DatePicker、Cascader、Transfer |
| 导航和操作 | ButtonGroup、Toggle、ToggleGroup、Tabs、Accordion、Collapsible、Breadcrumb、Pagination、NavigationMenu、Sidebar |
| 弹层 | Dialog、AlertDialog、Sheet、Drawer、Popover、HoverCard、Tooltip、DropdownMenu、ContextMenu、Menubar、Toast、UserGuide |
| 数据 | Table、DataTable、Chart、Carousel、Resizable、ScrollArea、CodeBlock |
| 显示 | Alert、Badge、Card、Empty、Item、Avatar、Progress、Skeleton、AspectRatio、Typography、Direction、QRCode、Timeline、Watermark、BorderBeam |
| 对话 | Message、MessageScroller、Bubble、Marker、Attachment、Trace、Questionnaire |

## 换成自己的颜色

`theme` 是 shadcn 的 `cssVars` 格式。覆盖要改的几个值，用 `setTheme` 代替 `applyTheme`：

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

## 看展示程序

```sh
git clone https://github.com/TyrayLabs/nsh-ui
cd nsh-ui/examples/gallery
nsh run                # 打开窗口
nsh run --target web   # 在浏览器里看
```

## 开发

在 `examples/gallery` 目录下运行：

```sh
nsh check   # 类型和 class 检查
nsh test    # 全部测试
```

写组件前先看 [CLAUDE.md](CLAUDE.md) 和 [DESIGN.md](DESIGN.md)。

## 平台

目前在 Windows 和网页上实际看过。nsh 也支持 macOS、Linux、iOS 和 Android，组件写的时候考虑了这些平台，但还没有在真机上验证。

## 许可证

[MIT](LICENSE)

## 致谢

组件的命名、尺寸和样式来自 [shadcn/ui](https://github.com/shadcn-ui/ui)（MIT），图标来自 [Lucide](https://lucide.dev)（ISC）。补充的组件参考了 [Ant Design](https://ant.design) 和 [Semi Design](https://semi.design) 的功能，代码是重新写的；二维码的编码方法来自 [Project Nayuki](https://www.nayuki.io/page/qr-code-generator-library)（MIT）。许可全文见 [THIRD_PARTY_LICENSES.md](THIRD_PARTY_LICENSES.md)。
