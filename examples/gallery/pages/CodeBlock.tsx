import { View } from "nsh";
import {
  Button,
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockFooter,
  CodeBlockHeader,
  CodeBlockTitle,
  Icon,
} from "nsh-ui";
import { type GalleryPage, Section } from "./section";

const route = `import { readFile } from "fs/promises";

// 读取配置，缺少的字段用默认值
export async function loadConfig(path: string) {
  const text = await readFile(path, "utf8");
  const config = JSON.parse(text);

  return { port: 3000, host: "localhost", ...config };
}
`;
const install = `$ nsh add nsh-ui
已添加 nsh-ui 0.1.0
用时 1.8 秒`;
const diff = `{
  "name": "网店后台",
  "version": "1.4.0",
  "version": "1.5.0",
  "private": true
}`;
const failure = `error: 找不到模块 "./settings"
  at src/main.ts:3:22

1 个错误`;

function CodeBlocks() {
  return (
    <View class="gap-8">
      <Section title="标题栏、行号、复制">
        <CodeBlock testID="full">
          <CodeBlockHeader>
            <CodeBlockTitle>
              <Icon name="file-code" />
              src/server/config.ts
            </CodeBlockTitle>
            <CodeBlockActions>
              <Button variant="ghost" size="icon-xs" accessibilityLabel="下载">
                <Icon name="download" class="tint-muted-foreground" />
              </Button>
              <CodeBlockCopyButton testID="copy" value={route} />
            </CodeBlockActions>
          </CodeBlockHeader>
          <CodeBlockContent testID="route" code={route} language="ts" lineNumbers lineVariants={{ 5: "highlighted", 6: "highlighted" }} />
        </CodeBlock>
      </Section>
      <Section title="只有内容，按钮浮在右上角">
        <CodeBlock testID="plain">
          <CodeBlockActions>
            <CodeBlockCopyButton testID="copy-floating" value="nsh add nsh-ui" />
          </CodeBlockActions>
          <CodeBlockContent code={install} />
        </CodeBlock>
      </Section>
      <Section title="修改前后">
        <CodeBlock testID="diff">
          <CodeBlockHeader>
            <CodeBlockTitle>package.json</CodeBlockTitle>
          </CodeBlockHeader>
          <CodeBlockContent code={diff} language="json" lineNumbers startLine={12} lineVariants={{ 3: "removed", 4: "added" }} />
        </CodeBlock>
      </Section>
      <Section title="报错，带底栏">
        <CodeBlock testID="error" variant="destructive">
          <CodeBlockHeader>
            <CodeBlockTitle>
              <Icon name="terminal" />
              构建失败
            </CodeBlockTitle>
            <CodeBlockActions>
              <CodeBlockCopyButton value={failure} />
            </CodeBlockActions>
          </CodeBlockHeader>
          <CodeBlockContent code={failure} />
          <CodeBlockFooter>退出码 1</CodeBlockFooter>
        </CodeBlock>
      </Section>
      <Section title="小号，限制高度">
        <CodeBlock testID="small" size="sm">
          <CodeBlockHeader>
            <CodeBlockTitle>config.ts</CodeBlockTitle>
            <CodeBlockActions>
              <CodeBlockCopyButton value={route} />
            </CodeBlockActions>
          </CodeBlockHeader>
          <CodeBlockContent testID="limited" code={route} language="ts" lineNumbers class="max-h-32" />
        </CodeBlock>
      </Section>
      <Section title="自动换行">
        <CodeBlock>
          <CodeBlockContent
            wrap
            testID="wrapped"
            language="bash"
            code={`curl -X POST https://api.example.com/v1/orders -H "Content-Type: application/json" -d '{"sku":"KB-104","quantity":2,"note":"请在工作日送达"}'`}
          />
        </CodeBlock>
      </Section>
      <Section title="很长的一行">
        <CodeBlock testID="long">
          <CodeBlockContent
            language="bash"
            code={`curl -X POST https://api.example.com/v1/orders -H "Content-Type: application/json" -d '{"sku":"KB-104","quantity":2,"note":"请在工作日送达"}'`}
          />
        </CodeBlock>
      </Section>
    </View>
  );
}

export const codeBlockPage: GalleryPage = {
  id: "code-block",
  title: "代码块 CodeBlock",
  description: "显示代码、终端输出和修改前后的差异。",
  Content: CodeBlocks,
};
