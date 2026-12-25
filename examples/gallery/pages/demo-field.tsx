import { signal } from "nsh";
import { Field, FieldLabel, Input } from "tyray-nsh-ui";

/** 弹层示例里的一行表单：标签加输入框。 */
export function DemoField(props: { label: string; value: string; testID?: string }) {
  const value = signal(props.value);
  return (
    <Field>
      <FieldLabel>{props.label}</FieldLabel>
      <Input testID={props.testID} value={value()} onChange={(e) => value.set(e.value)} />
    </Field>
  );
}
