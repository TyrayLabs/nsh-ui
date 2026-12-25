import { signal, Text, View } from "nsh";
import { Avatar, Button, Field, FieldDescription, FieldError, FieldLabel, type MentionItem, Mentions } from "tyray-nsh-ui";
import { type GalleryPage, Scene, SceneTitle, Section } from "./section";

interface Mate extends MentionItem {
  job: string;
}
const mates: Mate[] = [
  { value: "林晓", job: "产品经理", keywords: ["linxiao"] },
  { value: "陈默", job: "设计师", keywords: ["chenmo"] },
  { value: "周宁", job: "前端工程师", keywords: ["zhouning"] },
  { value: "许言", job: "后端工程师", keywords: ["xuyan"] },
  { value: "苏禾", job: "测试工程师", keywords: ["suhe"], disabled: true },
];
const topics: MentionItem[] = ["性能优化", "春季改版", "线上问题"].map((value) => ({ value }));

/** 任务下面的评论，可以提到同事。 */
function CommentScene() {
  const text = signal("");
  const sent = signal<string[]>([]);
  return (
    <Scene class="max-w-lg gap-5 p-6">
      <SceneTitle title="首页改版的切图" detail="任务 #1187，明天到期" />
      <View class="gap-4">
        <View class="flex-row gap-3">
          <Avatar name="周宁" size="sm" />
          <View class="min-w-0 flex-1 gap-1">
            <Text class="text-sm font-medium text-card-foreground">周宁</Text>
            <Text class="text-sm text-muted-foreground">深色下的图标还缺三张，等设计补上我就合并。</Text>
          </View>
        </View>
        <Each of={sent()}>
          {(message) => (
            <View class="flex-row gap-3">
              <Avatar name="我" size="sm" />
              <Text class="min-w-0 flex-1 text-sm text-card-foreground">{message()}</Text>
            </View>
          )}
        </Each>
      </View>
      <View class="gap-3">
        <Mentions<Mate>
          accessibilityLabel="写评论"
          placeholder="写评论，用 @ 提醒同事"
          items={mates}
          value={text()}
          onChange={({ value }) => text.set(value)}
          renderItem={(mate) => (
            <View class="flex-row items-center gap-2 py-0.5">
              <Avatar size="sm" name={mate.value} />
              <Text class="flex-1">{mate.value}</Text>
              <Text class="text-xs text-muted-foreground">{mate.job}</Text>
            </View>
          )}
        />
        <Button
          class="self-end"
          disabled={!text().trim()}
          onPress={() => {
            sent.set([...sent(), text().trim()]);
            text.set("");
          }}
        >
          发表
        </Button>
      </View>
    </Scene>
  );
}

function MentionsPage() {
  const last = signal("");
  const found = signal<MentionItem[]>([]);
  const busy = signal(false);
  let asked = 0;
  /** 假装问服务器，半秒后有结果。 */
  const ask = (word: string) => {
    const mine = ++asked;
    busy.set(true);
    setTimeout(() => {
      if (mine !== asked) return;
      found.set(["一号", "二号", "三号"].map((name) => ({ value: `${word || "仓库"}${name}` })));
      busy.set(false);
    }, 500);
  };
  return (
    <View class="gap-8">
      <Section title="基本用法">
        <Mentions
          testID="basic"
          items={mates}
          placeholder="打一个 @ 试试"
          accessibilityLabel="备注"
          onSelect={({ item }) => last.set(item.value)}
        />
        <Text class="text-sm text-muted-foreground">{last() ? `刚提到：${last()}` : "还没有提到谁"}</Text>
      </Section>
      <Section title="多种符号">
        <Mentions
          testID="two"
          items={{ "@": mates, "#": topics }}
          placeholder="@ 提到人，# 加话题"
          accessibilityLabel="动态"
        />
      </Section>
      <Section title="从服务器查">
        <Mentions
          testID="remote"
          items={{ "/": found() }}
          filterable={false}
          loading={busy()}
          onSearch={({ text }) => ask(text)}
          placeholder="打 / 查仓库"
          accessibilityLabel="引用仓库"
        />
      </Section>
      <Section title="列表在上面">
        <Mentions testID="above" items={mates} placement="top" accessibilityLabel="上方的列表" />
      </Section>
      <Section title="禁用和只读">
        <Mentions testID="disabled" items={mates} disabled defaultValue="@林晓 已经处理" accessibilityLabel="禁用的备注" />
        <Mentions testID="readonly" items={mates} readonly defaultValue="@陈默 只能看" accessibilityLabel="只读的备注" />
      </Section>
      <Section title="在表单里">
        <Field invalid>
          <FieldLabel>通知内容</FieldLabel>
          <Mentions testID="in-field" items={mates} />
          <FieldDescription>被提到的人会收到提醒。</FieldDescription>
          <FieldError>请写点内容。</FieldError>
        </Field>
      </Section>
    </View>
  );
}

export const mentionsPage: GalleryPage = {
  id: "mentions",
  title: "提及 Mentions",
  description: "写字时打一个 @，就能从列表里选人。",
  Showcase: CommentScene,
  Content: MentionsPage,
};
