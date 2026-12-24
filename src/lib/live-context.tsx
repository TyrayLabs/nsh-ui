import type { Context, JSX } from "nsh";
import { computed, context } from "nsh";

/**
 * 值变化时，里面的组件会跟着更新的 context，用法和 `context` 相同。
 *
 * nsh 的 `Provider` 只在创建时读一次 `value`，之后变了也不会通知里面的组件。
 * 这里传下去的是读取它的函数，在 class 等绑定里读，就会跟着变。
 */
export function liveContext<T>(initial: T): Context<T> {
  const source = context<() => T>(() => initial);
  const Provider = (props: { value: T; children?: JSX.Element }) => {
    // 在 Provider 外面算好。`value` 里可能要读外层的同一个 context，放到里面读会读到自己。
    const value = computed(() => props.value);
    return <source.Provider value={value}>{props.children}</source.Provider>;
  };
  return Object.assign(() => source()(), { Provider }) as Context<T>;
}
