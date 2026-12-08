# LoveLive! Choose

二択の比較を繰り返して、好きなキャラクター / キャストのランキングを作るアプリです。

https://f-a24.github.io/ll-choose/

## 技術スタック

- SolidJS 2 + TypeScript 7 + Vite 8 (最小構成)
- SUID (Solid 向けの Material UI 移植版)
  - 本家が Solid 2 未対応のため、使う部品だけを `src/vendor/suid` に取り込み、Solid 2 へ移植しています（詳細は [src/vendor/suid/README.md](src/vendor/suid/README.md)）
- html-to-image (結果の PNG 保存)
- @fontsource/m-plus-rounded-1c (Web フォントの自前配信)
- oxlint (リンター) + oxfmt (フォーマッター)
- Vitest + happy-dom + @solidjs/testing-library (テスト)

## 使い方

```bash
npm install
npm run dev      # 開発サーバー
npm run build    # 型チェック + dist/ に静的ファイルを出力
npm run preview  # ビルド結果の確認
npm run lint     # oxlint (lint:fix で自動修正)
npm run format   # oxfmt で整形 (format:check で確認のみ)
npm test         # Vitest + happy-dom (test:watch で監視実行)
```

## 機能

- ソート対象の切り替え（キャラクター / キャスト）
- グループ単位・メンバー単位の対象選択
- 二択比較 + 「引き分け」（同順位として扱われます）
- 進捗バー
- 結果ランキングの絞り込み
  - 表示件数: 上位10 / 20 / 30 / すべて
  - グループ: 複数選択可（未選択時はすべて）。順位は絞り込み後も全体順位のまま表示します
- 結果ランキングの PNG 保存（同順位は `=` で表示。絞り込み条件は画像内の見出しにも記載されます）

収録グループ: μ's / Aqours / 虹ヶ咲学園スクールアイドル同好会 / Liella! / 蓮ノ空女学院スクールアイドルクラブ / いきづらい部！

## ディレクトリ構成

```
public/          ロゴ (WebP)・ファビコン・OGP 画像
src/
  App.tsx        画面の切り替え (設定 → 比較 → 結果)
  components/    各画面のコンポーネント
  data/          ソート対象のデータ (characters.json)
  lib/           ソート処理 (sorter.ts) や順位計算などのロジック
  vendor/suid/   取り込んだ SUID
  fonts.css      Web フォントの定義 (描画を止めないよう後から読み込む)
```

## データの編集

`src/data/characters.json` を編集するだけでソート対象を変更できます。

```json
{
  "グループ名": [
    { "char": "キャラクター名", "cast": "キャスト名", "color": "#RRGGBB" }
  ]
}
```
