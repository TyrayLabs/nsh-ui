import { signal } from "nsh";

/** 一个值：应用给了就读应用的，没给（`undefined`）就自己保存，从 `initial` 开始。返回读和写两个函数。 */
export function ownValue<T>(given: () => T | undefined, initial: T): [() => T, (value: T) => void] {
  const own = signal(initial);
  const read = () => {
    const value = given();
    return value === undefined ? own() : value;
  };
  return [read, (value) => own.set(value)];
}
