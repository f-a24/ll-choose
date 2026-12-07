// ll-choose: Solid 2 向けに書き換え。
// - 1 系の effect 内での signal 書き込み (制御時の値の同期) は不要なので削除した
//   (制御時は value() が props.controlled() をそのまま返すため)
// - 開発時の警告は分割形式の createEffect に書き換えた (on() は廃止)
import { createEffect, createMemo, createSignal, untrack } from "solid-js";
import type { Accessor } from "solid-js";

export interface UseControlledProps<T = unknown> {
  /**
   * Holds the component value when it's controlled.
   */
  controlled: Accessor<T | undefined>;
  /**
   * The default value when uncontrolled.
   */
  default: Accessor<T | undefined>;
  /**
   * The component name displayed in warnings.
   */
  name: string;
  /**
   * The name of the state variable displayed in warnings.
   */
  state?: string;
}

export default function useControlled<T>(props: UseControlledProps<T>) {
  // 制御か非制御かは最初の値で決まり、以後は変わらない (MUI と同じ仕様) ため一度だけ読む
  const isControlled = untrack(props.controlled) !== undefined;
  // T が関数型の可能性があるため型推論では値形式の overload を選べない。値として渡す
  const [valueState, setValue] = createSignal<T | undefined>(
    untrack(props.default) as any
  );
  const value = createMemo(() =>
    isControlled ? props.controlled() : valueState()
  );

  if (import.meta.env.DEV) {
    createEffect(
      () => props.controlled() !== undefined,
      (nowControlled) => {
        if (isControlled === nowControlled) return;
        console.error(
          [
            `MUI: A component is changing the ${
              isControlled ? "" : "un"
            }controlled ${props.state ?? "value"} state of ${
              props.name
            } to be ${isControlled ? "un" : ""}controlled.`,
            "Elements should not switch from uncontrolled to controlled (or vice versa).",
            `Decide between using a controlled or uncontrolled ${props.name} ` +
              "element for the lifetime of the component.",
            "The nature of the state is determined during the first render. It's considered controlled if the value is not `undefined`.",
            "More info: https://fb.me/react-controlled-components",
          ].join("\n")
        );
      }
    );

    createEffect(
      () => props.default(),
      () => {
        if (isControlled) return;
        console.error(
          [
            `MUI: A component is changing the default ${
              props.state ?? "value"
            } state of an uncontrolled ${
              props.name
            } after being initialized. ` +
              `To suppress this warning opt to use a controlled ${props.name}.`,
          ].join("\n")
        );
      },
      { defer: true }
    );
  }

  const setValueIfUncontrolled = (newValue: T) => {
    if (!isControlled) {
      setValue(() => newValue);
    }
  };

  return [value, setValueIfUncontrolled] as const;
}
