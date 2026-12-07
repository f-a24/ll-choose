# SUID（取り込み版）

[SUID](https://github.com/swordev/suid)（MIT ライセンス、`LICENSE` 参照）のうち、このアプリで使う部品とその依存だけを取り込んだものです。
本家が Solid 2 に対応していないため、こちらで Solid 2 へ移植する前提で管理しています。

- 取り込み元: `swordev/suid` コミット `f9c5762`（`@suid/material` 0.19.0 / `@suid/system` 0.14.0 ほか）の `packages/*/src`
- import は `@suid/*` のまま書き、Vite の `resolve.alias` と tsconfig の `paths` でこのディレクトリを参照させています
- lint / フォーマットの対象外です（`.oxlintrc.json` / `.oxfmtrc.json`）

## 本家からの変更点

- 使う部品だけに絞り込み
  - `material/index.tsx` と `material/styles/components-types.ts` は、取り込んだ部品だけを列挙するよう削っている
  - `ButtonGroup` / `FormControl` は Context と Props 型だけを残し、本体は削除
- アイコン（`icons-material/`）は本家ではソースが生成物のため、npm パッケージの `.jsx` から使う 6 個だけを TSX にした
- `process.env.NODE_ENV !== "production"` を `import.meta.env.DEV` に置き換え
- このプロジェクトの tsconfig（`noUnusedLocals` / `noUnusedParameters`）に合わせ、未使用の引数に `_` を付けた

### Solid 2 への移植

変更した箇所には `ll-choose:` で始まるコメントを付けています。

- import の置き場所
  - `solid-js/web` → `@solidjs/web`、`solid-js/store` → `solid-js`
  - `JSX` / `ComponentProps` などの型は `@solidjs/web` から読む
  - `JSXElement` は `@suid/types` に別名（`JSX.Element`）を用意した
- `mergeProps` / `splitProps` は `utils/solidCompat.ts` の互換版を使う
  - Solid 2 の `merge` は `undefined` も上書き値として扱うが、SUID は未指定の値を渡して既定値に任せる書き方が多いため、1 系と同じ挙動にしている
  - Solid 内部のシンボルを素通ししないこと、コンポーネント本体でキーの有無を調べないことに注意（前者はクラス名などが消え、後者は開発時に警告が出る）
- `Context.Provider` → `<Context value>`。既定値なしの Context は Provider がないと例外になるため、`null` を既定値にした
- 土台の書き換え
  - `styled-engine/createStyle.tsx`: クラス名の計算は `createMemo`、`<style>` の登録と解除は `createRenderEffect` の反映側に分けた
  - `system/Dynamic/Dynamic.tsx`: 1 系の内部 API の代わりに `@solidjs/web` の `dynamic()` を使う
  - `base/createComponentFactory.ts`: クラス名は `createMutable` + `createComputed` をやめ、memo を読むビューにした
- 各部品
  - `createEffect` を計算と反映の 2 引数形式に、`onMount` を `onSettled` にした
  - `createMutable` は `createStore` と draft setter にした（TouchRipple）
  - ARIA 属性（`aria-hidden` / `aria-pressed` / `aria-disabled`）は文字列で渡す。Solid 2 では真偽値の属性は「属性の有無」になるため
  - DOM 属性名は小文字にした（`tabindex` / `readonly`）
  - ButtonBase のイベントハンドラは呼び出し時に props を読む。Solid 2 のハンドラは束縛時に一度だけ評価されるため
- SSR 用の分岐と、使わない `usePreviousProps` / `visuallyHidden` は削除した
