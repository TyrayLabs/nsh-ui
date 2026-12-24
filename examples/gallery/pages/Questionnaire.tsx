import { signal, Text } from "nsh";
import { Questionnaire, type QuestionnaireItem } from "nsh-ui";
import { type GalleryPage, Section } from "./section";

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
  Content: Questions,
};
