import { signal, Text, View } from "nsh";
import {
  Checkbox,
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
  FieldTitle,
  Progress,
} from "tyray-nsh-ui";
import { type GalleryPage, Row, Scene, SceneTitle, Section } from "./section";

const steps = ["更新版本号", "跑完全部测试", "写好更新说明", "通知客服团队", "准备回退方案"];

/** 发布前的检查清单。 */
function ChecklistScene() {
  const done = signal(steps.slice(0, 3));
  const mark = (step: string, on: boolean) => done.update((all) => (on ? [...all, step] : all.filter((s) => s !== step)));
  return (
    <Scene class="max-w-md gap-5 p-6">
      <SceneTitle title="发布前检查" detail="全部完成后才能发布。">
        <Text class="text-sm text-muted-foreground tabular-nums">{`${done().length} / ${steps.length}`}</Text>
      </SceneTitle>
      <Progress value={(done().length / steps.length) * 100} accessibilityLabel="完成进度" />
      <FieldGroup class="gap-3">
        {steps.map((step) => (
          <Field orientation="horizontal">
            <Checkbox checked={done().includes(step)} onChange={({ checked }) => mark(step, checked)} />
            <FieldLabel class={`font-normal ${done().includes(step) ? "text-muted-foreground line-through" : ""}`}>
              {step}
            </FieldLabel>
          </Field>
        ))}
      </FieldGroup>
    </Scene>
  );
}

const folders = ["照片", "音乐", "文档"];

function Checkboxes() {
  const selected = signal<string[]>(["照片"]);
  const toggle = (name: string, on: boolean) =>
    selected.update((list) => (on ? [...list, name] : list.filter((item) => item !== name)));
  return (
    <View class="gap-8">
      <Section title="状态">
        <Row>
          <Checkbox testID="off" accessibilityLabel="没勾选" />
          <Checkbox testID="on" defaultChecked accessibilityLabel="已勾选" />
          <Checkbox testID="mixed" indeterminate accessibilityLabel="部分勾选" />
          <Checkbox testID="disabled" disabled accessibilityLabel="禁用" />
          <Checkbox testID="disabled-on" disabled defaultChecked accessibilityLabel="已勾选并禁用" />
          <Checkbox testID="invalid" invalid accessibilityLabel="出错" />
          <Checkbox testID="invalid-on" invalid defaultChecked accessibilityLabel="已勾选并出错" />
        </Row>
      </Section>
      <Section title="带文字和说明">
        <FieldGroup>
          <Field orientation="horizontal">
            <Checkbox testID="remember" />
            <FieldLabel testID="remember-label">记住我</FieldLabel>
          </Field>
          <Field orientation="horizontal">
            <Checkbox testID="news" defaultChecked />
            <FieldContent>
              <FieldLabel>接收产品更新</FieldLabel>
              <FieldDescription>每月最多一封邮件，随时可以退订。</FieldDescription>
            </FieldContent>
          </Field>
          <Field orientation="horizontal" disabled>
            <Checkbox testID="locked" />
            <FieldLabel testID="locked-label">共享给团队（需要管理员开启）</FieldLabel>
          </Field>
          <Field orientation="horizontal" invalid>
            <Checkbox testID="terms" />
            <FieldContent>
              <FieldLabel>同意服务条款</FieldLabel>
              <FieldError>同意后才能继续注册。</FieldError>
            </FieldContent>
          </Field>
        </FieldGroup>
      </Section>
      <Section title="全选">
        <FieldSet>
          <FieldLegend variant="label">要备份的文件夹</FieldLegend>
          <FieldGroup class="gap-3">
            <Field orientation="horizontal">
              <Checkbox
                testID="all"
                checked={selected().length === folders.length}
                indeterminate={selected().length > 0 && selected().length < folders.length}
                onChange={({ checked }) => selected.set(checked ? folders : [])}
              />
              <FieldLabel testID="all-label">全部</FieldLabel>
            </Field>
            {folders.map((name) => (
              <Field orientation="horizontal" class="pl-6">
                <Checkbox
                  testID={`folder-${name}`}
                  checked={selected().includes(name)}
                  onChange={({ checked }) => toggle(name, checked)}
                />
                <FieldLabel class="font-normal">{name}</FieldLabel>
              </Field>
            ))}
          </FieldGroup>
        </FieldSet>
      </Section>
      <Section title="选项卡片">
        <FieldLabel testID="card">
          <Field orientation="horizontal">
            <Checkbox testID="card-box" defaultChecked />
            <FieldContent>
              <FieldTitle>开启自动更新</FieldTitle>
              <FieldDescription>有新版本时在夜间安装，不打断工作。</FieldDescription>
            </FieldContent>
          </Field>
        </FieldLabel>
        <FieldLabel testID="card-disabled">
          <Field orientation="horizontal" disabled>
            <Checkbox />
            <FieldContent>
              <FieldTitle>加入预览版</FieldTitle>
              <FieldDescription>当前账号没有资格。</FieldDescription>
            </FieldContent>
          </Field>
        </FieldLabel>
      </Section>
    </View>
  );
}

export const checkboxPage: GalleryPage = {
  id: "checkbox",
  title: "勾选框 Checkbox",
  description: "打开或关闭一个选项，也可以勾选多个。",
  Showcase: ChecklistScene,
  Content: Checkboxes,
};
