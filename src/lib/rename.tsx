// 就地改名的输入框，文件树和文件列表共用。
import { effect, type InputRef, keymap, signal, Text, View } from "nsh";
import { TextControl } from "../components/input";
import { field } from "./look";
import { nameProblem } from "./files";

/** 按回车或点别处保存，按 Esc 不改。名字不对时留在原处，写出原因。 */
export function RenameField(props: { name: string; others: string[]; /** 读屏软件念的名字，默认“xx 的新名字”。 */ label?: string; onDone: (name: string | undefined) => void }) {
  let input: InputRef | undefined;
  const text = signal(props.name);
  const problem = () => (text().trim() === props.name ? undefined : nameProblem(text(), props.others));
  let done = false;
  const finish = (name: string | undefined) => {
    if (done) return;
    done = true;
    props.onDone(name === props.name ? undefined : name);
  };
  effect(() => input?.focus());
  // 输入框自己留着 Esc，外层收不到，所以绑成快捷键。
  effect(() => keymap.bind("escape", () => finish(undefined), { when: "always", forFocus: true, overFocused: true }));
  return (
    <View class="relative min-w-0 flex-1">
      <TextControl
        ref={(node) => (input = node)}
        value={text()}
        onChange={(event) => text.set(event.value)}
        selectTextOnFocus
        // 名字不对时按回车要留在原处，所以不让它顺便失去焦点。
        submitBehavior="submit"
        invalid={!!problem()}
        accessibilityLabel={props.label ?? `${props.name} 的新名字`}
        onSubmit={() => !problem() && finish(text().trim())}
        onBlur={() => finish(problem() || !text().trim() ? undefined : text().trim())}
        class={`min-h-6 w-full rounded-sm px-1 py-0 ${field}`}
      />
      <If when={problem()}>
        <Text role="alert" class="absolute top-full left-0 z-10 rounded-md border border-destructive bg-background px-2 py-1 text-xs text-destructive shadow-md">
          {problem()}
        </Text>
      </If>
    </View>
  );
}
