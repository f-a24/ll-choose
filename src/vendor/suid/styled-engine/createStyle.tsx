// ll-choose: Solid 2 向けに書き換え。
// 1 系では render effect の中で signal (クラス名) に書き込んでいたが、Solid 2 では
// 計算中の書き込みが禁止されたため、次の 2 段に分けている。
//   1. スタイルオブジェクト (クラス名と CSS) の計算 … createMemo
//   2. <style> 要素の登録と解除 … createRenderEffect の反映側
// SSR 分岐は SPA なので削除した。
import StyledEngineContext from "./StyledEngineProvider/StyledEngineContext";
import mergeStyleProps from "./mergeStyleProps";
import createStyleObject, {
  StyleObject,
  StyleCache,
} from "@suid/css/createStyleObject";
import appendStyleElement from "@suid/css/dom/appendStyleElement";
import findStyleElement from "@suid/css/dom/findStyleElement";
import registerStyleElementUsage from "@suid/css/dom/registerStyleElementUsage";
import unregisterStyleElementUsage from "@suid/css/dom/unregisterStyleElementUsage";
import { randomString } from "@suid/utils";
import {
  createMemo,
  createRenderEffect,
  onCleanup,
  useContext,
} from "solid-js";

const styleCache = new StyleCache();

type StyleProps =
  | undefined
  | Record<string, any>
  | (Record<string, any> | undefined)[];

function normalizeStyleProps(props: StyleProps): Record<string, any>[] {
  if (!props) {
    return [];
  } else if (Array.isArray(props)) {
    return props.flat(Infinity as 1).filter((v) => !!v);
  } else {
    return [props];
  }
}

function createStyle(value: () => StyleProps | undefined) {
  const context = useContext(StyledEngineContext);
  const componentId = randomString();

  const style = createMemo<
    { object: StyleObject; isGlobal: boolean } | undefined
  >(() => {
    const propsValue = value();
    if (!propsValue) return undefined;
    const props = mergeStyleProps(normalizeStyleProps(propsValue));
    return {
      object: createStyleObject({
        name: "css",
        props,
        cache: styleCache,
        componentId,
      }),
      isGlobal: "@global" in props,
    };
  });

  /** 現在使っている <style> 要素。破棄時の解除に使う */
  let current: { element: HTMLStyleElement; isGlobal: boolean } | undefined;

  createRenderEffect(
    () => style(),
    (next) => {
      const prev = current;
      current = undefined;

      if (next) {
        let element = findStyleElement(next.object.id);
        if (element) {
          registerStyleElementUsage(element);
        } else {
          element = appendStyleElement(
            next.object.rules,
            { id: next.object.id, nonce: context.cache?.nonce },
            context.injectFirst
          );
        }
        current = { element, isGlobal: next.isGlobal };
      }

      // スタイルが切り替わったときは、古い要素の使用数だけ減らす (1 系と同じ)
      if (prev) unregisterStyleElementUsage(prev.element);
    }
  );

  onCleanup(() => {
    if (current)
      unregisterStyleElementUsage(
        current.element,
        context.cleanupStyles ?? current.isGlobal
      );
  });

  return () => {
    const className = style()?.object.className;
    return typeof className === "string" ? className : "";
  };
}

export default createStyle;
