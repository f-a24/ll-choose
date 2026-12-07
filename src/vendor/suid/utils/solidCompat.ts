/**
 * Solid 1 の `mergeProps` / `splitProps` と同じ挙動の互換ヘルパー。
 *
 * Solid 2 の `merge` は `undefined` も「上書きする値」として扱うが、SUID は
 * `<X component={props.component} />` のように未指定の値を渡して既定値に
 * 任せる書き方が多いため、1 系と同じく `undefined` を読み飛ばす版を使う。
 */
import { omit } from "solid-js";

type Source =
  | Record<PropertyKey, any>
  | (() => Record<PropertyKey, any>)
  | null
  | undefined
  | false;
type UnboxSource<T> = T extends () => infer R
  ? R
  : T extends null | undefined | false
    ? {}
    : T;
type MergeAll<T extends unknown[]> = T extends [infer Head, ...infer Tail]
  ? UnboxSource<Head> & MergeAll<Tail>
  : unknown;

const resolve = (s: Exclude<Source, null | undefined | false>) => (typeof s === "function" ? s() : s) ?? {};

/**
 * 後ろの引数ほど優先して読み、`undefined` の値は飛ばして前の引数を見る。
 * 結果はコピーではなく、読むたびに元のオブジェクトを参照するビュー。
 */
export function mergeProps<T extends Source[]>(...sources: T): MergeAll<T> {
  const list = sources.filter(Boolean) as Exclude<
    Source,
    null | undefined | false
  >[];
  // シンボルのキーは扱わない。Solid は merge()/omit() の結果 (ビュー) を内部シンボルで
  // 見分けるため、元オブジェクトのシンボルまで見せると、この合成結果が「先頭の
  // ビューそのもの」と誤認され、後ろの引数が無視されてしまう
  const has = (key: string | symbol) =>
    typeof key === "string" && list.some((s) => key in resolve(s));
  const read = (key: string | symbol) => {
    if (typeof key !== "string") return undefined;
    for (let i = list.length - 1; i >= 0; i--) {
      const value = resolve(list[i])[key];
      if (value !== undefined) return value;
    }
    return undefined;
  };
  const keys = () => {
    const set = new Set<string>();
    for (const s of list)
      for (const k of Reflect.ownKeys(resolve(s)))
        if (typeof k === "string") set.add(k);
    return [...set];
  };
  return new Proxy({} as any, {
    get: (_, key) => read(key),
    has: (_, key) => has(key),
    ownKeys: () => keys(),
    getOwnPropertyDescriptor: (_, key) =>
      has(key)
        ? { configurable: true, enumerable: true, get: () => read(key) }
        : undefined,
  });
}

/**
 * `[指定したキーだけのビュー, ..., 残りのビュー]` を返す。
 * 1 系と同じく、キーの組は複数渡せる (`splitProps(props, ["a"], ["b"])`)。
 * 残りは Solid 2 の `omit` に任せる。
 */
export function splitProps<T extends Record<PropertyKey, any>, K extends keyof T>(
  props: T,
  keys: readonly K[]
): [Pick<T, K>, Omit<T, K>];
export function splitProps(
  props: Record<PropertyKey, any>,
  ...groups: (readonly PropertyKey[])[]
): Record<PropertyKey, any>[];
export function splitProps(
  props: Record<PropertyKey, any>,
  ...groups: (readonly PropertyKey[])[]
): any[] {
  // 「props にそのキーがあるか」はビューを使う時点で調べる。分割した時点
  // (コンポーネント本体) で調べると、Solid 2 では追跡外の読み取りとして警告される
  const pickedGroups = groups.map((keys) => {
    const has = (key: string | symbol) =>
      keys.includes(key) && key in props;
    return new Proxy({} as Record<PropertyKey, any>, {
      get: (_, key) => (keys.includes(key) ? props[key] : undefined),
      has: (_, key) => has(key),
      ownKeys: () => keys.filter((key) => key in props) as (string | symbol)[],
      getOwnPropertyDescriptor: (_, key) =>
        has(key)
          ? { configurable: true, enumerable: true, get: () => props[key] }
          : undefined,
    });
  });
  return [...pickedGroups, omit(props, ...groups.flat())];
}
