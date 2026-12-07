// ll-choose: Solid 2 向けに書き換え。
// 1 系の内部 API (spread / getNextElement / $DEVCOMP など) を直接使っていた実装を、
// @solidjs/web の dynamic() に置き換えている。SSR 分岐は SPA なので削除した。
//
// <Dynamic component={...}> は `component` プロップを自分で使ってしまい、SUID が
// 子の部品へ渡す `component` プロップと衝突するため、factory 形式の dynamic() を使う。
import { omit } from "solid-js";
import { dynamic, type JSX, type ValidComponent } from "@solidjs/web";

export function createDynamicComponent(
  component: () => ValidComponent,
  props: any
): JSX.Element {
  const Component = dynamic(component);
  return <Component {...props} />;
}

export function Dynamic(props: any): JSX.Element {
  return createDynamicComponent(
    () => props.$component,
    omit(props, "$component")
  );
}

export default Dynamic;
