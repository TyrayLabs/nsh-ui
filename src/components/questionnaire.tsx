import { signal, Text, View } from "nsh";
import { Checkbox, Input, Radio, RadioGroup } from "nsh/base";
import { field, focusRing } from "../lib/look";
import { Button } from "./button";
import { Icon, IconStyle } from "./icon";

export interface QuestionnaireChoice {
  value: string;
  label: string;
  /** 选项下面的说明。 */
  description?: string;
}

export interface QuestionnaireItem {
  /** 这个问题在答案里的名字。 */
  name: string;
  title: string;
  description?: string;
  choices?: QuestionnaireChoice[];
  /** 能选多个，默认只能选一个。 */
  multiple?: boolean;
  /** 给了就有一个自己填写的输入框，内容是占位文字。 */
  input?: string;
  /** 必须回答才能继续。 */
  required?: boolean;
}

/** 一个问题的答案：选中的选项，和自己填写的内容。 */
export interface QuestionnaireAnswer {
  choices: string[];
  text: string;
}

export type QuestionnaireAnswers = Record<string, QuestionnaireAnswer>;

export interface QuestionnaireLabels {
  progress: (step: number, total: number) => string;
  previous: string;
  skip: string;
  next: string;
  submit: string;
  required: string;
}

export interface QuestionnaireProps {
  /** 所有问题，一次显示一个。 */
  items: QuestionnaireItem[];
  /** 答完最后一题并提交。跳过的问题答案是空的。 */
  onSubmit: (answers: QuestionnaireAnswers) => void;
  /** 按钮和提示的文字，默认中文。 */
  labels?: Partial<QuestionnaireLabels>;
  class?: string;
  testID?: string;
}

const chinese: QuestionnaireLabels = {
  progress: (step, total) => `第 ${step} 题，共 ${total} 题`,
  previous: "上一题",
  skip: "跳过",
  next: "下一题",
  submit: "提交",
  required: "请先回答这个问题",
};

const nothing: QuestionnaireAnswer = { choices: [], text: "" };

const row =
  "group min-h-11 flex-row items-start gap-2.5 rounded-lg border border-input px-3 py-2.5 transition-colors motion-reduce:transition-none select-none hover:bg-muted/50 checked:border-primary/40 checked:bg-muted dark:bg-input/20 dark:checked:bg-muted";
const mark =
  "mt-0.5 size-4 shrink-0 items-center justify-center border border-input group-checked:border-primary group-checked:bg-primary dark:bg-input/30 dark:group-checked:bg-primary";

function ChoiceText(props: { choice: QuestionnaireChoice }) {
  return (
    <View class="flex-1 gap-0.5">
      <Text class="text-sm leading-snug font-medium text-foreground">{props.choice.label}</Text>
      <If when={props.choice.description}>
        <Text class="text-sm leading-snug text-muted-foreground">{props.choice.description}</Text>
      </If>
    </View>
  );
}

/** 一步一题的问卷：单选、多选、自己填写，可以跳过。 */
export function Questionnaire(props: QuestionnaireProps) {
  const step = signal(0);
  const answers = signal<QuestionnaireAnswers>({});
  const failed = signal(false);
  const label = () => ({ ...chinese, ...props.labels });
  const item = () => props.items[step()];
  const answer = () => answers()[item().name] ?? nothing;
  const last = () => step() === props.items.length - 1;

  const change = (next: Partial<QuestionnaireAnswer>) => {
    failed.set(false);
    answers.set({ ...answers(), [item().name]: { ...answer(), ...next } });
  };
  const forward = () => {
    if (last()) props.onSubmit(Object.fromEntries(props.items.map((i) => [i.name, answers()[i.name] ?? nothing])));
    else step.update((n) => n + 1);
  };
  const next = () => {
    const empty = answer().choices.length === 0 && !answer().text.trim();
    if (item().required && empty) failed.set(true);
    else forward();
  };
  const skip = () => {
    change(nothing);
    forward();
  };

  return (
    <View testID={props.testID} class={`w-full gap-4 ${props.class ?? ""}`}>
      <Text role="status" class="text-xs font-medium text-muted-foreground tabular-nums">
        {label().progress(step() + 1, props.items.length)}
      </Text>
      <Each of={[item()]} key={(i) => i.name}>
        {(current) => {
          const question = current();
          return (
            <View class="gap-4">
              <View class="gap-1">
                <Text role="header" class="text-base leading-snug font-medium text-foreground">
                  {question.title}
                </Text>
                <If when={question.description}>
                  <Text class="text-sm text-pretty text-muted-foreground">{question.description}</Text>
                </If>
              </View>
              <IconStyle.Provider value="size-3.5 tint-primary-foreground">
                <If
                  when={question.multiple}
                  else={
                    <RadioGroup axis="vertical" accessibilityLabel={question.title} class="gap-2">
                      {(question.choices ?? []).map((choice) => {
                        const checked = () => answer().choices.includes(choice.value);
                        return (
                          <Radio
                            testID={`choice-${choice.value}`}
                            checked={checked()}
                            onChange={() => change({ choices: [choice.value] })}
                            class={`${row} ${focusRing}`}
                          >
                            <View class={`${mark} rounded-full`}>
                              <If when={checked()}>
                                <View class="size-2 rounded-full bg-primary-foreground" />
                              </If>
                            </View>
                            <ChoiceText choice={choice} />
                          </Radio>
                        );
                      })}
                    </RadioGroup>
                  }
                >
                  <View role="group" accessibilityLabel={question.title} class="gap-2">
                    {(question.choices ?? []).map((choice) => {
                      const checked = () => answer().choices.includes(choice.value);
                      return (
                        <Checkbox
                          testID={`choice-${choice.value}`}
                          checked={checked()}
                          onChange={(e) =>
                            change({
                              choices: e.checked
                                ? [...answer().choices, choice.value]
                                : answer().choices.filter((value) => value !== choice.value),
                            })
                          }
                          indicatorClass={`${mark} rounded-sm`}
                          indicator={
                            <If when={checked()}>
                              <Icon name="check" />
                            </If>
                          }
                          class={`${row} ${focusRing}`}
                        >
                          <ChoiceText choice={choice} />
                        </Checkbox>
                      );
                    })}
                  </View>
                </If>
              </IconStyle.Provider>
              <If when={question.input}>
                <Input
                  testID={`input-${question.name}`}
                  value={answer().text}
                  onChange={(e) => change({ text: e.value })}
                  onSubmit={next}
                  placeholder={question.input}
                  accessibilityLabel={question.input}
                  class={`min-h-8 px-2.5 py-1 placeholder:text-muted-foreground ${field}`}
                />
              </If>
              <If when={failed()}>
                <Text role="alert" class="text-sm text-destructive">
                  {label().required}
                </Text>
              </If>
            </View>
          );
        }}
      </Each>
      <View class="flex-row items-center gap-2">
        <Button variant="outline" disabled={step() === 0} onPress={() => step.update((n) => n - 1)}>
          {label().previous}
        </Button>
        <View class="flex-1" />
        <If when={!item().required}>
          <Button variant="outline" onPress={skip}>
            {label().skip}
          </Button>
        </If>
        <Button onPress={next}>{last() ? label().submit : label().next}</Button>
      </View>
    </View>
  );
}
