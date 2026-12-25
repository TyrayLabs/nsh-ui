import { signal, Text, View } from "nsh";
import { Icon, Questionnaire, type QuestionnaireItem } from "tyray-nsh-ui";
import { type GalleryPage, Scene, SceneTitle, Section } from "./section";

const welcome: QuestionnaireItem[] = [
  {
    name: "use",
    title: "你打算用它做什么？",
    required: true,
    choices: [
      { value: "notes", label: "记自己的笔记" },
      { value: "team", label: "和团队一起写文档" },
      { value: "wiki", label: "搭一个知识库" },
    ],
  },
  {
    name: "size",
    title: "团队有多少人？",
    choices: [
      { value: "one", label: "只有我" },
      { value: "few", label: "2 到 10 人" },
      { value: "many", label: "10 人以上" },
    ],
  },
];

/** 第一次打开应用时的几个问题。 */
function WelcomeScene() {
  const finished = signal(false);
  return (
    <Scene class="max-w-md gap-5 p-6">
      {finished() ? (
        <View class="items-center gap-3 py-10">
          <Icon name="circle-check" class="size-8 tint-foreground" />
          <Text class="text-base font-semibold text-card-foreground">都准备好了</Text>
          <Text class="text-sm text-muted-foreground">我们按你的回答配好了首页。</Text>
        </View>
      ) : (
        <>
          <SceneTitle title="欢迎使用" detail="回答两个问题，我们帮你配好首页。" />
          <Questionnaire items={welcome} onSubmit={() => finished.set(true)} />
        </>
      )}
    </Scene>
  );
}

const items: QuestionnaireItem[] = [
  {
    name: "goal",
    title: "这次旅行最想做什么？",
    description: "选一个最重要的。",
    required: true,
    choices: [
      { value: "food", label: "吃当地美食", description: "多安排市场和小馆子" },
      { value: "nature", label: "看自然风景", description: "多安排徒步和观景台" },
      { value: "culture", label: "逛博物馆", description: "多安排展览和老建筑" },
    ],
  },
  {
    name: "avoid",
    title: "有没有想避开的？",
    description: "可以选多个，也可以跳过。",
    multiple: true,
    choices: [
      { value: "crowd", label: "人多的地方" },
      { value: "early", label: "早起" },
      { value: "walk", label: "走太多路" },
    ],
  },
  { name: "note", title: "还有什么要补充的？", input: "例如：有老人同行" },
];

function Questions() {
  const result = signal("");
  return (
    <Section title="三个问题">
      <Questionnaire
        testID="trip"
        items={items}
        onSubmit={(a) => result.set(`已提交：${a.goal.choices.join("、")}；${a.avoid.choices.join("、") || "无"}；${a.note.text || "无"}`)}
      />
      <If when={result()}>
        <Text class="text-sm text-muted-foreground">{result()}</Text>
      </If>
    </Section>
  );
}

export const questionnairePage: GalleryPage = {
  id: "questionnaire",
  title: "问卷 Questionnaire",
  description: "一步一题，支持单选、多选、填写和跳过。",
  Showcase: WelcomeScene,
  Content: Questions,
};
