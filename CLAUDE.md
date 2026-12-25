# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

tyray-nsh-ui 把 shadcn/ui 的全部组件搬到 nsh（Native Shell），做成 TSX nshm，其他 nsh 项目用 `nsh add github:TyrayLabs/tyray-nsh-ui` 引入。nsh 不是 React：组件函数只运行一次，变化靠 `signal`，所以 props 要在用到的地方读（`props.x`），不能在参数里解构。

外观规则、组件清单、和 shadcn 不同的地方见 [DESIGN.md](DESIGN.md)，面向使用者的说明见 [README.md](README.md)。

## 技术要求

1. 组件只用 TSX 写，不用 Rust。样式用 Tailwind，统一写在 `class` 里，不用 `style`（只有运行时算出来的值例外）。
2. 颜色、圆角、字号都放在 `theme.json`。组件里不写色值，不用 `bg-blue-500` 这类固定颜色，也不用 `text-[13px]`、`rounded-[10px]` 这类写死的值。
3. 键盘、焦点、弹出位置等行为基于 `nsh/base`，不自己从零写。
4. 组件名、种类、大小和 Tailwind 样式照 shadcn/ui 搬（Base UI 版，`base-nova` 样式）。不安装它，也不搬它的 React 代码：nsh 里没有 React、`@base-ui/react`、`cva`。
5. 写代码前先用 nsh-preview 的 docs 工具查文档，连不上再查 https://nsh.dev/llms.txt。遵守官网的 Coding Guides 和 Design Guides。
6. 每个组件都要有测试，并在展示程序里有一页，列出所有种类、大小和状态。

## 组件只用 nsh 默认主题里有的 token 名

nshm 不会带上自己的主题。组件用了自定义 token，没配主题的项目就会报 `unknown class`。所以组件里只用 shadcn 的标准颜色 token，和 Tailwind 自带的 `rounded-*`、`text-*` 档位；具体数值由 `theme.json` 决定。画布和着色器要用圆角、字号的数值时，用 `src/lib/theme-size.ts` 的 `themeSize`，不要直接 `token("radius-xl")`：没写这个名字的项目会报类型错误，运行时读到的是 `undefined`。

## 容易写错的地方

- `Plot` 的 `Bar`：叠加（`stack`）时 `value` 是高度，不是终点；不同的 `stack` 会并排站。一行一种颜色用 `color` 加 `colorScale`，类别名不能是空字符串。柱子不描边。`Line`、`Area` 自带 `data` 时，`x` 只在 `linear` 横轴上有效，`point` 横轴上按第几行算。焦点在 `Plot` 上时按回车，外层的 `onKeyDown` 收不到，要用 `keymap.bind`。
- nsh 的 `<XX.Provider value>` 只读一次 `value`。传会变的普通值（种类、大小、状态）时，用 `src/lib/live-context.tsx` 的 `liveContext`；传 signal 或函数时用 `context`。
- `<XX.Provider>` 里只有一个会变的子元素时，写成 `{() => props.children}`，否则变化时不会更新。
- 横排容器里的文字写成一个字符串：`` {`还剩 ${n()} 次`} ``。拆成几段会各成一块，中间出现间隙。
- `transition-*` 后面都要加 `motion-reduce:transition-none`。
- 自己保存值用 `src/lib/value.ts`，接上 `Field` 用 `src/lib/field-scope.ts`，不要另写一份。

## 读 shadcn 的样式

```sh
curl -s https://ui.shadcn.com/r/styles/base-nova/<组件>.json   # files[0].content 里有 class
curl -s https://ui.shadcn.com/docs/components/base/<组件>.md    # 用法和示例
```

## 运行和检查

仓库根目录只是 nshm，没有入口，命令都在 `examples/gallery` 目录下执行：

```sh
nsh run                                       # 打开首页和组件页，有副屏时开在副屏
nsh run --target web --port 8795              # 网页版
nsh check                                     # 类型和 class 检查，不能有警告
nsh test                                      # 全部测试
nsh test Button.test.tsx                      # 一个文件
nsh test --filter 键盘焦点 Button.test.tsx     # 名字里含这几个字的测试
mkdir -p shots && nsh test --target windows --headless --filter 表单 Screenshots.test.tsx   # 一组页面的截图，窗口不出现在屏幕上
```

完成前必须运行 `nsh check` 和 `nsh test`，并看过浅色和深色的截图。菜单、弹出框这类小弹层在 Windows 上是单独的窗口，截图里没有，要用 `--target web --headless` 看。

一次改很多文件后，`nsh run` 可能停在旧的 `Build failed`。先看 `nsh check`，没有错误就重启它。

## 结构

nshm 的导出是 `src/index.ts` → `src/groups/<组>.ts` → `src/components/<组件>.tsx`。展示程序按路径依赖根目录（`examples/gallery/nsh.json`），像外部项目一样从 `"tyray-nsh-ui"` 导入，所以没导出的东西在那里用不了。

组件是 `nsh/base` 的外观层，靠 `src/lib/` 和几个 context 协作：

- **共用外观**：`look.ts` 里有输入框外框、弹层底、菜单行、焦点光环等。同类控件都引用它，改一处全变。`picker.tsx` 是下拉选择类的，`modal.tsx` 是对话框和面板的。
- **图标上色**：图标是图片，不继承文字颜色。控件用 `IconStyle.Provider` 把 `size-*` 和 `tint-*` 传给里面的 `Icon`、`Spinner`。
- **表单关联**：`Field` 和 `Label` 建立 `field-scope.ts` 里的 `FieldContext`，控件调用 `joinField()` 取得读屏名字、说明、出错和禁用状态，并登记点标签时做什么。新的表单控件都要接上。
- **文字子元素**：nsh 不显示直接写在视图里的字符串，用 `text.tsx` 的 `withText` 包；只负责排版的部件用 `part.tsx` 的 `viewPart`、`textPart` 生成。
- **弹层**：触发控件写在 `trigger` 属性里，不做 `XxxTrigger`、`XxxContent`。`DropdownMenu`、`ContextMenu`、`Menubar` 的菜单项都来自 `menu.tsx`，只改那一份。
- **拼成一条**：`ButtonGroup` 通过 `joined.ts` 告诉里面的控件自己是不是首尾，所以里面放 `ButtonGroupButton`，不是 `Button`。
- **文件**：路径、大小、权限、图标和排序都在 `files.ts`；就地改名用 `rename.tsx` 的 `RenameField`。`FileBrowser` 的列表是一棵不展开的 `Tree`，多选由组件自己记，修饰键从 `onMouseUp` 读（`Tree` 的按下事件不带）。示例用的假磁盘在 `pages/files/disk.ts`。
- **终端**：`terminal.tsx` 是一个，`terminal-tabs.tsx` 是多标签。所有输出都经过 `show`，它顺便记住程序是不是全屏的、要不要给粘贴加记号；文字处理在 `src/lib/terminal.ts`。每次连接有一个 `turn`，旧连接后来说的不算数。外面那层 `selectable` 只为了知道选中了什么。示例用的假命令行在 `pages/files/shell.ts`。
- **图表**：`chart.tsx`（在 `src/lib`）是共用的颜色、提示、图例、刻度和 `Plot` 外框 `ChartPlot`；柱状、折线、面积图再共用 `cartesian.tsx`。`Plot` 里没有的图形用 `figure.tsx` 的 `Figure` 画在 Canvas 上，它管提示、鼠标、触摸，键盘和读屏交给里面一个看不见的 `Plot`；图表只写怎么画（`draw`）和指着谁（`hit`）。画布上的颜色用 `ink`，不能写 class。布局的计算放进 `computed`，每次移动鼠标都会读它；大量计算用平铺的数组，脚本引擎比浏览器慢得多，超过 2 秒会被中断。
- **文字动效**：`moving-text.tsx` 的 `Sentence` 是外壳，读屏只读整句；拆字用 `letters`、`pieces`，不要用 `Intl.Segmenter`，Windows 上没有。
- **展示程序**：也是官网，推送 main 后发布到 https://tyraylabs.github.io/tyray-nsh-ui/ 。`Site.tsx` 是外壳，`Home.tsx` 是首页，`route.tsx` 管网址（`?page=rate`）。首页的每一段在 `home/` 里：首屏窗口里的应用在 `apps.tsx`，新组件值得给人看时放进 `Mosaic.tsx`。
- **主题**：展示程序在 `nsh.json` 里引用 `theme.json`；外部项目调用 `applyTheme()`，它在运行时设置同一份主题和滚动条样式。

## 加一个组件

1. `src/components/<组件>.tsx`，在 `src/groups/<组>.ts` 里导出。
2. `examples/gallery/pages/<组件>.tsx`，在 `pages/groups/<组>.ts` 里登记。页面 `id` 用 shadcn 的短横线名字。`Showcase` 是最上面的大展示区，把组件放进一个真实的界面里；场景里的文字和读屏名字不要和下面的示例重复，否则测试会找到两个。
3. `examples/gallery/<组件>.test.tsx`。显示类、对话类、文字动效、图表、文件和终端的测试合在 `display.test.tsx`、`chat.test.tsx`、`moving-text.test.tsx`、`charts.test.tsx`、`files.test.tsx`、`terminal.test.tsx`；子元素变化后要更新的，加到 `live.test.tsx`。
4. DESIGN.md 的组件清单；和 shadcn 不一样的地方也写进去。缺图标时加到 `src/icons.ts`。

## 写测试

- 用 `testing.ts` 的 `gallery(id)` 打开某一页；它的入口是 `fixtures/Gallery.tsx`，跳过首页。要自己 `open` 时也用这个入口，只有 `Home.test.tsx` 用 `App.tsx`。
- 桌面上鼠标点击不会给控件键盘焦点，测键盘时先用 `tabTo()` 移过去。
- `app.texts(选择器)` 会把里面的文字连成一个字符串。
- `layout()` 不包含 `translate` 这类位移。
