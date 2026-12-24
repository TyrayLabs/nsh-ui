import { signal, View } from "nsh";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  Icon,
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
  Kbd,
  Spinner,
} from "nsh-ui";
import { type GalleryPage, Section } from "./section";

function InputGroups() {
  const shown = signal(false);
  const comment = signal("");
  const keyword = signal("");
  return (
    <View class="gap-8">
      <Section title="图标">
        <InputGroup testID="search">
          <InputGroupInput testID="search-input" accessibilityLabel="搜索" placeholder="搜索" />
          <InputGroupAddon testID="search-icon">
            <Icon name="search" />
          </InputGroupAddon>
          <InputGroupAddon align="inline-end">12 个结果</InputGroupAddon>
        </InputGroup>
        <InputGroup>
          <InputGroupInput accessibilityLabel="卡号" placeholder="卡号" keyboardType="number-pad" />
          <InputGroupAddon>
            <Icon name="credit-card" />
          </InputGroupAddon>
          <InputGroupAddon align="inline-end">
            <Icon name="circle-check" />
          </InputGroupAddon>
        </InputGroup>
      </Section>
      <Section title="文字">
        <Field>
          <FieldLabel testID="site-label">网站地址</FieldLabel>
          <InputGroup testID="site">
            <InputGroupInput testID="site-input" placeholder="example.com" autoCapitalize="none" />
            <InputGroupAddon>
              <InputGroupText>https://</InputGroupText>
            </InputGroupAddon>
          </InputGroup>
        </Field>
        <InputGroup>
          <InputGroupInput accessibilityLabel="金额" placeholder="0.00" keyboardType="decimal-pad" />
          <InputGroupAddon>¥</InputGroupAddon>
          <InputGroupAddon align="inline-end">人民币</InputGroupAddon>
        </InputGroup>
      </Section>
      <Section title="按钮">
        <InputGroup testID="password">
          <InputGroupInput testID="password-input" accessibilityLabel="密码" masked={!shown()} defaultValue="spring-2025" />
          <InputGroupAddon align="inline-end">
            <InputGroupButton
              size="icon-xs"
              testID="reveal"
              accessibilityLabel={shown() ? "隐藏密码" : "显示密码"}
              onPress={() => shown.update((v) => !v)}
            >
              <Icon name={shown() ? "eye-off" : "eye"} />
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
        <InputGroup testID="keyword">
          <InputGroupInput
            testID="keyword-input"
            accessibilityLabel="关键词"
            placeholder="输入后可以清空"
            value={keyword()}
            onChange={({ value }) => keyword.set(value)}
          />
          <InputGroupAddon align="inline-end">
            <InputGroupButton>搜索</InputGroupButton>
          </InputGroupAddon>
          <If when={keyword()}>
            <InputGroupAddon align="inline-end">
              <InputGroupButton size="icon-xs" testID="clear" accessibilityLabel="清空" onPress={() => keyword.set("")}>
                <Icon name="x" />
              </InputGroupButton>
            </InputGroupAddon>
          </If>
        </InputGroup>
      </Section>
      <Section title="按键和加载中">
        <InputGroup>
          <InputGroupInput accessibilityLabel="搜索命令" placeholder="搜索命令" />
          <InputGroupAddon align="inline-end">
            <Kbd>Ctrl</Kbd>
            <Kbd>K</Kbd>
          </InputGroupAddon>
        </InputGroup>
        <InputGroup>
          <InputGroupInput accessibilityLabel="域名" defaultValue="example.com" />
          <InputGroupAddon align="inline-end">
            正在检查
            <Spinner />
          </InputGroupAddon>
        </InputGroup>
      </Section>
      <Section title="上面和下面">
        <InputGroup testID="amount">
          <InputGroupInput testID="amount-input" accessibilityLabel="转账金额" placeholder="输入金额" />
          <InputGroupAddon align="block-start">
            <InputGroupText>转账金额</InputGroupText>
          </InputGroupAddon>
        </InputGroup>
        <InputGroup testID="comment">
          <InputGroupTextarea
            testID="comment-input"
            accessibilityLabel="评论"
            placeholder="写评论"
            maxLength={140}
            value={comment()}
            onChange={({ value }) => comment.set(value)}
          />
          <InputGroupAddon align="block-end">
            <InputGroupText>{`${comment().length}/140`}</InputGroupText>
            <InputGroupButton variant="default" size="sm" class="ml-auto" disabled={!comment()}>
              发布
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
        <InputGroup>
          <InputGroupTextarea accessibilityLabel="脚本" defaultValue={'console.log("你好");'} autoCorrect={false} />
          <InputGroupAddon align="block-start" class="border-b border-border pb-2">
            <Icon name="file-code" />
            script.js
            <InputGroupButton size="icon-xs" class="ml-auto" accessibilityLabel="复制">
              <Icon name="copy" />
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      </Section>
      <Section title="状态">
        <FieldGroup>
          <Field disabled>
            <FieldLabel>禁用</FieldLabel>
            <InputGroup testID="disabled">
              <InputGroupInput testID="disabled-input" defaultValue="lin@example.com" />
              <InputGroupAddon>
                <Icon name="mail" />
              </InputGroupAddon>
            </InputGroup>
          </Field>
          <Field invalid>
            <FieldLabel>出错</FieldLabel>
            <InputGroup testID="invalid">
              <InputGroupInput testID="invalid-input" defaultValue="lin@" />
              <InputGroupAddon>
                <Icon name="mail" />
              </InputGroupAddon>
            </InputGroup>
            <FieldError>邮箱缺少 @ 后面的部分。</FieldError>
          </Field>
        </FieldGroup>
      </Section>
    </View>
  );
}

export const inputGroupPage: GalleryPage = {
  id: "input-group",
  title: "输入组 InputGroup",
  description: "在输入框四周放图标、文字或按钮。",
  Content: InputGroups,
};
