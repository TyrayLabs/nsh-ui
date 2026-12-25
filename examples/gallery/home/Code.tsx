import { signal, Text, View } from "nsh";
import { Button, CodeBlock, CodeBlockActions, CodeBlockContent, CodeBlockCopyButton, Rate } from "tyray-nsh-ui";
import { page, Title } from "./shared";

const source = `import { signal, Text, View } from "nsh";
import { Button, Rate } from "tyray-nsh-ui";

export function Review() {
  const stars = signal(4);
  const sent = signal(false);
  return (
    <View class="items-center gap-4 rounded-xl border border-border p-6">
      <Text class="text-foreground">这次体验怎么样？</Text>
      <Rate value={stars()} onChange={({ value }) => stars.set(value)} />
      <Button disabled={sent()} onPress={() => sent.set(true)}>
        {sent() ? \`谢谢你的 \${stars()} 颗星\` : "提交"}
      </Button>
    </View>
  );
}`;

/** 和左边的代码一模一样。 */
function Review() {
  const stars = signal(4);
  const sent = signal(false);
  return (
    <View testID="review" class="items-center gap-4 rounded-xl border border-border bg-background p-6">
      <Text class="text-foreground">这次体验怎么样？</Text>
      <Rate accessibilityLabel="首页的打分" value={stars()} onChange={({ value }) => stars.set(value)} />
      <Button disabled={sent()} onPress={() => sent.set(true)}>
        {sent() ? `谢谢你的 ${stars()} 颗星` : "提交"}
      </Button>
    </View>
  );
}

const facts: [string, string][] = [
  ["名字和用法照 shadcn/ui", "用过它就会用这个，种类、大小和默认样式都一样。"],
  ["颜色、圆角、字号只来自主题", "改一处，所有组件一起变，深色也不用另写。"],
  ["键盘和读屏软件都照顾到", "方向键、焦点和弹出位置由 nsh/base 负责，不是后来补的。"],
];

export function Code() {
  return (
    <View testID="code" class={`gap-10 py-20 sm:py-28 ${page}`}>
      <Title title="就是普通的 TSX" detail="不用写 Rust，也没有额外的配置。这段代码放进项目里，跑起来就是旁边这个样子。" />
      <View class="gap-6 lg:flex-row lg:items-stretch">
        <CodeBlock class="min-w-0 lg:flex-3">
          <CodeBlockActions>
            <CodeBlockCopyButton value={source} />
          </CodeBlockActions>
          <CodeBlockContent code={source} language="tsx" />
        </CodeBlock>
        <View class="items-center justify-center rounded-lg bg-muted/60 p-6 max-lg:py-12 lg:flex-2">
          <Review />
        </View>
      </View>
      <View class="gap-x-10 gap-y-6 md:flex-row">
        {facts.map(([title, detail]) => (
          <View class="gap-1.5 md:flex-1">
            <Text class="text-base font-medium text-foreground">{title}</Text>
            <Text class="text-sm/relaxed text-muted-foreground">{detail}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}
