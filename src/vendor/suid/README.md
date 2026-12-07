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
