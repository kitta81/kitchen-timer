# キッチンタイマーツール 設計書

この文書は、キッチンタイマーツールの設計・構成の「正」である。機能の振る舞いについては [spec.md](spec.md)、開発のルールと手順については [AGENTS.md](../AGENTS.md) を参照。

## 1. 全体構成

- シングルページアプリケーション（SPA）。ビルド成果物は静的ファイルのみで、GitHub Pages（`/kitchen-timer/`）から配信される。バックエンドはない
- React + TypeScript + Mantine。独自CSSは持たない
- PWA 対応（vite-plugin-pwa、自動更新）
- バージョン管理と CHANGELOG 生成は release-please（既定の `GITHUB_TOKEN` 方式、PEM・シークレットなし）、デプロイは GitHub Actions から gh-pages ブランチへ自動

## 2. ファイル配置

- `src/main.tsx` / `src/App.tsx`: エントリポイントと画面全体（200msごとの tick、設定・操作ボタン）
- `src/domain/types.ts`: 型定義（設定 `TimerSettings`、初期値、プリセット）
- `src/domain/logic.ts`: 純粋関数（合計秒数・残り時間整形・経過割合、タイマーの状態遷移 `startTimer` / `pauseTimer` / `resumeTimer` / `resetTimer` / `tickTimer`）
- `src/domain/storage.ts`: localStorage への設定の保存・読み込み
- `src/lib/beep.ts`: Web Audio による終了通知音の生成
- `src/components/TimerDisplay.tsx`: 残り時間と進捗の表示
- テストは対象モジュールの隣に同居させる

## 3. 保存

- キーは `kitchen-timer-settings`、形式は `{ version: 1, settings }`（`SCHEMA_VERSION = 1`）
- 読み込み時は壊れたデータ・未知バージョンを初期設定として扱う（spec.md「保存仕様」）
- 保存に失敗してもタイマー自体は続けられるよう、例外は握りつぶす

## 4. テンプレートとしての利用

- このリポジトリは todo-app テンプレート由来の系譜（world-clock を土台）で生成したアプリであり、テンプレート自体ではない。新しいアプリは todo-app から生成すること
- テンプレート利用ガイドは [template.md](template.md) を参照

## 5. TypeScript のサイドバイサイド構成

- パッケージ名 `typescript` の実体は互換パッケージ `@typescript/typescript6`（typescript-eslint が使う）、TS 7 本体は `@typescript/native` alias で `tsc` を提供する（dependabot.yml のコメント参照）
