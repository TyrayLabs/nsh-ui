# 设计规则

外观以 [shadcn/ui](https://ui.shadcn.com/docs/components/base/accordion) 为准：Base UI 版，`base-nova` 样式，neutral 配色。

## 原则

- 黑白灰为主，彩色只用于危险操作、错误和图表。
- 控件扁平。只有浮在内容上面的弹层有阴影。
- 种类和大小的名字与 shadcn 一致：`default`、`outline`、`secondary`、`ghost`、`destructive`、`link`；`xs`、`sm`、`default`、`lg`、`icon`、`icon-xs`、`icon-sm`、`icon-lg`。

## 主题

数值都在 `theme.json`，与 shadcn 官方的 neutral 主题一致。

| 类别 | 规则 |
|---|---|
| 颜色 | 按用途取名：`background`、`primary`、`muted`、`destructive`、`border`、`ring` 等，每个都有浅色和深色值 |
| 圆角 | 由 `radius`（10）推算：`sm` 6、`md` 8、`lg` 10、`xl` 14、`2xl` 18、`3xl` 22、`4xl` 26 |
| 字号 | `xs` 12/16、`sm` 14/20、`base` 16/24、`lg` 18/28、`xl` 20/28、`2xl` 24/32、`3xl` 30/36、`4xl` 36/40 |
| 字体 | 系统界面字体，中文清晰，不用另外打包；代码用 `font-mono`，写明了各系统的等宽字体，否则中文 Windows 的浏览器会用宋体 |

圆角用法：控件 `rounded-lg`，`xs`、`sm` 控件 `rounded-md`，卡片和对话框 `rounded-xl`。

## 控件尺寸

| 大小 | 高 | 左右内边距 | 图标 | 字号 |
|---|---|---|---|---|
| `xs` | 24 | 8 | 12 | `text-xs` |
| `sm` | 28 | 10 | 14 | `text-xs` |
| `default` | 32 | 10 | 16 | `text-sm` |
| `lg` | 36 | 10 | 16 | `text-sm` |

高度用 `min-h-*`，系统文字放大时控件跟着长高。只放图标的按钮是正方形，边长等于高度。

## 状态

| 状态 | 表现 |
|---|---|
| 悬停 | 底色变化，不移动、不放大 |
| 按下 | 下移 1；打开菜单的按钮不移动 |
| 键盘焦点 | 边框变 `ring`，外加 3 宽的 `ring/50` 光环；鼠标点击不出现 |
| 展开 | 保持悬停时的底色，直到弹层关闭 |
| 禁用 | 整体 50% 透明，不响应 |
| 加载中 | 前面出现旋转图标，同时禁用，文字保留 |
| 出错 | `destructive` 边框和光环，旁边必须有文字说明 |

## 动效

| 变化 | 做法 | 减少动态效果时 |
|---|---|---|
| 悬停、按下、焦点 | `transition-all`，150ms | 直接切换 |
| 加载图标 | `animate-spin` | 不转，文字仍说明状态 |
| 文字动效 | 每个组件自己的动画，见“文字动效”一节 | 直接显示最后的文字 |

## 图标

只用 Lucide，画成 SVG，不用文字符号或 emoji。图标在控件里自动取控件的颜色和大小。只放图标的按钮必须写 `accessibilityLabel`。

## 与 shadcn 不同的地方

通用：

| shadcn | 这里 | 原因 |
|---|---|---|
| `XxxTrigger`、`XxxContent` 部件 | `<Popover trigger={<Button>打开</Button>}>内容</Popover>` | nsh/base 的弹层就是这样，触发按钮和内容自动关联 |
| `onCheckedChange`、`onValueChange` | `onChange({ checked })`、`onChange({ value })` | 与 nsh/base 一致 |
| 列表选项用子元素写 | Select、Combobox、Command 用 `items` 数据 | 同上，长列表也不卡 |
| `side`、`sideOffset` | `placement`、`offset`（Sheet 仍是 `side`） | 同上 |
| `htmlFor` 加 `id` | 标签和控件放在同一个 `Field` 里，或用 `Label` 包住控件 | nsh 没有按 id 关联 |
| `aria-invalid` | `invalid` 属性；写在 `Field` 上会传给里面的控件 | 不会漏写 |
| `data-icon="inline-start"` | `iconStart`、`iconEnd` 属性 | nsh 没有 `has-*` 变体 |
| Geist 字体 | 系统字体 | Geist 没有中文 |

各组件：

| 组件 | 不同 | 原因 |
|---|---|---|
| Button | 多了 `loading`；`sm` 字号 12，官网是 12.8 | 避免漏掉禁用和读屏状态；不写死数值 |
| ButtonGroup | 里面放 `ButtonGroupButton`，属性和 `Button` 相同 | 父级不能改子元素的样式 |
| Checkbox | 圆角是 `radius` 的 0.4 倍，等于 4 | `rounded-sm` 是 6，看起来像单选 |
| InputOTP | `<InputOTP length={6} groups={2} />`，没有格子部件 | nsh/base 自己画格子 |
| Input | 没有选文件；密码用 `masked` | 选文件用 nsh 的 `Picker` |
| NativeSelect | 打开系统自带的菜单；网页上用 `Select` 的列表 | nsh 没有网页的 `<select>` |
| Calendar | 窗口窄于 480 时只显示一个月 | 两个月的标题在同一行 |
| Dialog、AlertDialog | 只有淡入，没有缩放；`AlertDialogAction` 按下后默认关闭 | nsh 的 Dialog 只有 slide、fade |
| Drawer | 只有底部，默认显示把手 | nsh 只支持底部面板拖动，其他方向用 Sheet |
| Tooltip | 没有小箭头 | nsh 不告诉我们提示最后在哪一边 |
| Menubar | 勾在右边 | 三种菜单共用一份代码 |
| NavigationMenu | 按下打开，每项一个面板 | 基于 `Popover` |
| Pagination | 一个组件：`page`、`totalPages` | nsh/base 自己算页码 |
| Sidebar | 图标、箭头和数字是 `SidebarMenuButton` 的 `iconStart`、`iconEnd`、`badge` 属性；子菜单写 `<SidebarMenuSub trigger={…}>` | 收起时能自动隐藏文字和数字 |
| Table | 各列默认等宽，用 class 调整 | nsh 不按内容定列宽 |
| DataTable | 一个组件：`filter`、`selectable`、`pageSize` | 不用 TanStack |
| Chart | 柱状、折线、面积、饼图做成现成的四个，默认显示纵轴；更多种类见[图表](#图表) | 不用 Recharts；手机没有悬停，要能直接看出数值 |
| Resizable | 把手写在组上，大小单位是点 | 分隔条由 nsh 放置 |
| CodeBlock | 用 `code`、`language`；有行号时不能 `wrap`；语法颜色是 nsh 自带的 | 用 `TextView` 整段高亮 |
| MessageScroller | 传 `messages` 数据 | 用虚拟列表，长对话不卡 |
| Questionnaire | 传 `items` 数据，不拼部件 | 前后题、必答、跳过都由组件处理 |

## 补充的组件

shadcn 没有、参考 [Ant Design](https://ant.design) 和 [Semi Design](https://semi.design) 的功能重写的 9 项，和受 [pokemon-cards-css](https://github.com/simeydotme/pokemon-cards-css) 启发的 HoloCard。外观仍按上面的规则，和原来不同的地方：

| 组件 | 参考 | 不同 | 原因 |
|---|---|---|---|
| QRCode | Ant Design | 深色主题里也是浅底深格；放了图标默认用 `H` 级纠错 | 反色和被挡住时，有些扫码软件认不出 |
| Rate | Ant Design | 点亮的颜色默认是主色，用 `fillClass` 改；`readonly` 能显示 4.3 这样的平均分 | 彩色只用于错误和图表 |
| Mentions | Ant Design | 几种符号写在 `items` 里：`{ "@": 同事, "#": 话题 }` | 不用在回调里换数据 |
| Cascader | Ant Design | 只能单选，不能逐级向服务器加载 | 还没有做 |
| Transfer | Ant Design | 长列表自动只画看得见的行，没有分页；不能放表格和树 | 用虚拟列表 |
| Watermark | Ant Design | 不会盖到对话框等弹层上；不防止被删除 | 弹层在单独的层里 |
| BorderBeam | Ant Design | 包在内容外面，圆角用 `rounded` 写成和内容一致 | nsh 读不到子元素的圆角 |
| Timeline | Semi Design | 只用 `items` 数据；状态用形状区分，不只靠颜色 | 要知道第几条、是不是最后一条 |
| UserGuide | Semi Design | 没有 `mode`：写了 `target` 就在控件旁边，不写就在窗口中间；没有小箭头 | 两种可以混用 |
| HoloCard | pokemon-cards-css | 用着色器画，不用混合模式和贴图；材质的颜色写在 `src/lib/foil.ts`，不跟主题走 | 原项目是 GPL-3.0，只参考效果，不能搬代码 |

HoloCard 的几点注意：

- 闪膜读出 `backdrop` 的画面再加反光。网页上它只认图片和纯色，`bg-linear-*` 这类渐变读不到，要画成图片（SVG 也行）。
- `idle` 会一直重画，一屏放一两张，滚出视野就关掉。
- 主体和背景分开出图，主体放进 `HoloCardLayer`，才有浮起来的感觉。

## 文字动效

八个组件，参考 [Aceternity UI](https://ui.aceternity.com) 的效果重新写的，没有用它的代码。它有 13 个，三种换词的合成了一个 `TextFlip`；`Text Hover Effect`、`Text Reveal Card` 离不开鼠标，`Colourful Text` 和 `CanvasText` 作用重复，没有做。

| 组件 | 做法 | 要注意 |
|---|---|---|
| TextFlip | 换词时用 `animateLayout`，两边的字一起平滑让开 | 放在 `flex-row` 里用，不要写进 `Text`：段落里的字不会平滑移动 |
| Typewriter | 先用看不见的一份占好位置，再逐字显示 | 几句轮流时按最长的一句占位 |
| TextReveal | 每个词是段落里的一个小视图，各自淡入 | 在后面加字时接着往下，可以直接接 AI 的回答 |
| ScrambleText | 汉字换汉字、数字换数字，宽度不会乱跳 | 英文最好用 `font-mono` |
| CanvasText | 着色器，按字的形状裁出曲线 | 字要大、要粗；没有 GPU 时是普通文字 |
| SquigglyText | 着色器，按噪声推动字的边缘 | 字越小 `strength` 要越小；没有 GPU 时是普通文字 |
| TextHighlight | 用夹在字里的零宽视图量出位置，画在文字下面 | `marks` 写完整的词，不要只写半个英文单词 |
| FlipBoard | 画在一张画布上，所有格子同一拍翻 | 高度由格子数算出，用宽度控制大小 |

共同的约定，都在 `src/lib/moving-text.tsx`：

- 内容写在 `text` 属性里，不用子元素，因为要拆开来处理。
- 读屏软件只读一遍完整的句子。是标题时写 `level`。
- 除了 FlipBoard，都有 `active`。nsh 没有“滚动到了”的事件，要滚到才开始时，自己按滚动位置改它，做法见首页的 `Words`。
- 网页上着色器取到的画面不认字距，所以 `CanvasText`、`SquigglyText` 在网页上不理会 `tracking-*`。
- 一屏放一两处就好，其余的字不要动。

## 图表

种类照 [Apache ECharts](https://echarts.apache.org/examples/zh/index.html) 的分类，没有用它的代码。它的 377 个示例大多是同一种图换数据、换配置，归并后是这 24 个，加上 shadcn 的 Chart（柱状、折线、面积、饼图）。没有做的：

- **地图**：要带审图号的地图数据，不适合放进组件库。
- **双纵轴**：两把尺子放在一起，线和柱子的高低没有可比性，容易看错。`ComboChart` 只有一条纵轴，单位不同就画两张。
- **三维、自定义系列**：直接用 `Canvas` 或 `Shader` 画。

| 想看什么 | 用哪个 |
|---|---|
| 比较多少 | `BarChart`（名字长时 `horizontal`，名次一直在变时 `BarRaceChart`）、`RadialBarChart`、`PictorialChart` |
| 随时间变化 | `LineChart`、`AreaChart`、`ComboChart`、`StreamChart`、`CandlestickChart`、`CalendarChart`、`GanttChart`；只看名次用 `BumpChart` |
| 各占多少 | `PieChart`、`RoseChart`、`TreemapChart`、`SunburstChart`、`BarChart` 的 `percent` |
| 两个数量的关系、分布 | `ScatterChart`、`BoxPlotChart`、`HeatmapChart`、`ParallelChart` |
| 一步步的变化 | `FunnelChart`、`WaterfallChart` |
| 从哪到哪、谁和谁 | `SankeyChart`、`ChordChart`、`GraphChart`、`TreeChart` |
| 一个数到哪了 | `GaugeChart` |
| 几个方面的强弱 | `RadarChart` |

共同的约定：

- 颜色只有主题里的 `chart-1` 到 `chart-5`，和给“其他”用的灰色 `muted`。超过五类时合并成“其他”，不要让颜色重复。浅色主题的 `chart-4` 和 `chart-5` 很接近，尽量不要挨着用。
- 文字用文字颜色，不用系列的颜色；名字旁边放色块。
- `accessibilityLabel` 必填，写图的结论，不要只写“图表”。
- 默认宽高比 16:9，圆形的是 1:1。要固定高度写 `aspect-auto h-64`。圆形的图用 `w-72` 这样的宽度，不要用 `max-w-*`，否则高度会按没限制的宽度算。
- K 线图默认红涨绿跌，`rise="green"` 反过来。
- `BarChart` 的几种叠法：`stacked` 全部叠，`percent` 换算成占比，`config` 里写一样的 `stack` 只叠这几个。有正有负时从 0 往两边叠。
- `BarChart` 只想突出几根时，系列用 `muted`，再用 `barColor` 给那几根上色。
- `LineChart` 某一行没有数值就不画那一段。“预测”写成另一个系列，从实际的最后一行开始，加 `dashed`。
- 间隔不一样的日期用 `timeAxis`，不然隔一天和隔十天看起来一样远。
- 折线可以用 `fit` 让纵轴不从 0 开始，柱状图和面积图不行：它们靠高度比大小，截掉底部会骗人。
- 线不超过四条时，`endLabels` 比图例好认。
- 数据多到一根柱子不足 3 宽时打开 `zoom`；柱状、折线、面积图都有。
- `BarRaceChart` 不带播放按钮，什么时候换数据由外面决定，间隔和 `duration` 一样长就是连续的。
- `GraphChart` 的节点控制在 100 个以内：排布在主线程算，100 个约 50 毫秒。

## 文件

三个组件一层包一层，都能单独用：`FileTree` 是树，`FileBrowser` 看一个位置，`SftpManager` 把两个 `FileBrowser` 放在一起，加上传输队列。

- **不含真正的 SFTP 连接**。nsh 的 TSX 不能直接读磁盘或开网络连接，这些由应用用 Rust 或后端实现，写成 `FileSource`（`list`、`rename`、`remove`……）和 `transfer` 传进来。没写的功能，界面上就没有。
- **标识是完整路径**，`/` 和 `C:\` 两种写法都认。
- **做完就重新取**。改名、删除、传完后重新列一遍文件夹，不在界面上猜结果。
- **不能恢复的先问**：删除、覆盖同名文件。`FileTree` 自己不问，由应用决定。
- **右键分两种**：点在文件上是这个文件的菜单；点在空白处是刷新和新建文件夹，并取消选中，免得以为菜单是对选中的文件说的。
- **传输**：默认同时传两个，其余排队。取消后不会再写，失败的可以重传；文件夹是一个任务，里面怎么传由应用实现。
- **窄的时候**：`FileBrowser` 按自己的宽度依次收起权限、修改时间、文件夹树；`SftpManager` 窄于 640 时用标签切换两边。
- 图标不分颜色，靠形状区分种类；状态标记（Git 的 M、A）用文字，只有冲突、删除用危险色。

## 终端

`Terminal` 是一个终端，`TerminalTabs` 是几个 `Terminal` 放在一起。显示、输入法和往回滚都来自 `nsh/base` 的 `Terminal`，这里加的是它没有的：连接状态、右键菜单、查找、配色、背景图、多标签。

- **不含真正的连接**。本机命令行、SSH 由应用实现，写成一个 `connect` 函数；`src/lib/terminal.ts` 里有接 WebSocket 的例子。连接、断开、出错、重新连接都由组件管，断开后按回车也能重连。
- **快捷键加 Shift**（苹果上用 ⌘）：`Ctrl+C` 要留给程序。粘贴前去掉内容里的结束记号，免得藏着的命令被执行。
- **配色是数据**，放在 `src/lib/terminal-schemes.ts`，不进主题；默认那套跟着主题的底色，浅色和深色各有一组 16 色。
- **背景图片**上面盖一层底色，默认 72%，字才看得清。
- **查找列出行，不在屏幕上标**：nsh 的终端不能滚到指定的行。
- **网页上跨行选不准**：nsh 的列表循环使用行，浏览器按 DOM 的顺序选。所以跨行复制时换成一份纯文本来选（`Reader`），“粘贴选中的文字”也一样，不会把错乱的内容当命令贴进去。Windows 上没有这个问题。
- **看不见的标签还在**：藏起来的是 `ResizablePanel`，终端不会重建，内容和连接都留着。

## 组件清单

shadcn 目录里的 66 项全部完成，另外补充了 Icon、上面的 10 项、8 个文字动效、24 种图表和 3 个文件组件。`行为`一列是使用的 `nsh/base` 组件；`—` 表示只负责显示。

| 分组 | 组件 | 行为 |
|---|---|---|
| 基础 | Button、Spinner、Icon、Kbd、Separator | `Button` |
| 表单 | Input、Textarea、InputGroup | `Input` |
| | InputOTP | `OtpInput` |
| | Field、Label | `src/lib/field-scope.ts` |
| | Checkbox、Switch、RadioGroup、Slider | 同名组件 |
| | Rate | `RadioGroup` |
| | Mentions | `Input`、`Overlay` |
| 选择和日期 | Select、Combobox、Command、Calendar、DatePicker | 同名组件 |
| | NativeSelect | `MenuButton`、系统菜单 |
| | Cascader | `Popover` |
| | Transfer | `Checkbox`、`List` |
| 导航和操作 | ButtonGroup、Toggle、ToggleGroup | `Button`、`Toggle`、`ToggleGroup` |
| | Tabs、Accordion、Collapsible、Pagination | 同名组件 |
| | Breadcrumb、NavigationMenu、Sidebar | `Link`、`Popover`、`Button` |
| 弹层 | Dialog、AlertDialog | `Dialog` |
| | Sheet、Drawer | `Sheet` |
| | Popover、HoverCard、Tooltip | 同名组件 |
| | DropdownMenu、ContextMenu、Menubar | `Menu`、`ContextMenu`、`Toolbar` |
| | Toast | `Toast`、`ToastStack` |
| | UserGuide | `Overlay` |
| 数据 | Table、DataTable、Carousel | 同名组件 |
| | CodeBlock | `TextView` |
| | Resizable、ScrollArea | `ResizablePanelGroup`、`Scrollbar` |
| 文件 | FileTree、FileBrowser | `Tree`、`ContextMenu`、`Dialog` |
| | SftpManager | `ResizablePanelGroup`、上面两个 |
| 终端 | Terminal | `Terminal`、`ContextMenu` |
| | TerminalTabs | `Tabs`、`ResizablePanelGroup`、上面一个 |
| 图表 | Chart（BarChart、LineChart、AreaChart、PieChart）、ComboChart、ScatterChart、StreamChart、BumpChart、RadarChart、WaterfallChart、CandlestickChart、BoxPlotChart、GanttChart、HeatmapChart、CalendarChart、TreemapChart、SankeyChart | `nsh/base/plot` |
| | GaugeChart | `nsh/base/plot`、`Canvas` |
| | RadialBarChart、RoseChart、SunburstChart、FunnelChart、ChordChart、GraphChart、TreeChart、ParallelChart | `Canvas`，键盘用 `nsh/base/plot` |
| | BarRaceChart | `Canvas` |
| | PictorialChart | — |
| 显示 | Avatar、Progress | 同名组件 |
| | Alert、Badge、Card、Empty、Item、Skeleton、AspectRatio、Typography、Direction | — |
| | QRCode、Watermark、BorderBeam | `Canvas` |
| | HoloCard | `Shader`、`ShaderEffect` |
| | Timeline | — |
| 文字动效 | TextFlip、Typewriter、TextReveal、ScrambleText | — |
| | CanvasText、SquigglyText | `ShaderEffect` |
| | TextHighlight、FlipBoard | `Canvas` |
| 对话 | Message、MessageScroller、Bubble、Marker、Attachment | `List`、`Button` |
| | Trace、Questionnaire | `Collapsible`、`RadioGroup`、`Checkbox` |
