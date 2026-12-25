// 终端的配色。这些颜色是数据：程序输出“红色”时到底是哪个红，由配色决定，所以不放进主题。

export interface TerminalScheme {
  /** 记住用户选了哪套时用它。 */
  id: string;
  name: string;
  /** 底色和文字的颜色。不写就用主题的 `background` 和 `foreground`。 */
  background?: string;
  foreground?: string;
  /** 16 种颜色：黑红绿黄蓝紫青白，然后是它们亮一档的。 */
  ansi: string[];
}

const colors = (list: string) => list.split(" ").map((hex) => `#${hex}`);

/** “跟随主题”用的 16 色，浅底和深底各一套，在底色上都看得清。 */
export const themed = {
  light: colors("24292f cf222e 116329 7d4e00 0969da 8250df 1b7c83 57606a 57606a a40e26 1a7f37 633c01 218bff a475f9 3192aa 24292f"),
  dark: colors("6e7681 ff7b72 3fb950 d29922 58a6ff bc8cff 39c5cf d0d7de 8b949e ffa198 56d364 e3b341 79c0ff d2a8ff 56d4dd ffffff"),
};

/** 自带的配色。第一套跟着主题的浅色和深色变。 */
export const terminalSchemes: TerminalScheme[] = [
  { id: "theme", name: "跟随主题", ansi: themed.light },
  { id: "tokyo-night", name: "Tokyo Night", background: "#1a1b26", foreground: "#c0caf5", ansi: colors("414868 f7768e 9ece6a e0af68 7aa2f7 bb9af7 7dcfff a9b1d6 565f89 ff899d 9fe044 faba4a 8db0ff c7a9ff a4daff c0caf5") },
  { id: "dracula", name: "Dracula", background: "#282a36", foreground: "#f8f8f2", ansi: colors("44475a ff5555 50fa7b f1fa8c bd93f9 ff79c6 8be9fd f8f8f2 6272a4 ff6e6e 69ff94 ffffa5 d6acff ff92df a4ffff ffffff") },
  { id: "nord", name: "Nord", background: "#2e3440", foreground: "#d8dee9", ansi: colors("4c566a bf616a a3be8c ebcb8b 81a1c1 b48ead 88c0d0 e5e9f0 616e88 d57780 b1d196 f0d399 8fbcbb c895bf 93ccdc eceff4") },
  { id: "gruvbox", name: "Gruvbox", background: "#282828", foreground: "#ebdbb2", ansi: colors("504945 fb4934 b8bb26 fabd2f 83a598 d3869b 8ec07c d5c4a1 928374 ff6a55 c9cc3b ffcb4d 94b6a9 e097ac 9fd18d fbf1c7") },
  { id: "solarized-light", name: "Solarized 浅色", background: "#fdf6e3", foreground: "#586e75", ansi: colors("073642 dc322f 6c7a00 a57800 268bd2 d33682 2aa198 93a1a1 657b83 cb4b16 586e00 8a6500 1f73ad 6c71c4 218177 586e75") },
];
