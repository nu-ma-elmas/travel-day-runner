# Template抽出計画

## 1. 調査方針

成功事例Repositoryを読み取り専用で調査し、開発基盤、仕様先行フロー、検証Gate、公開手順、Commitの分割単位を抽出した。成果物の内容はコピーせず、再利用可能な契約だけを採用する。

分類の意味は次のとおり。

- `KEEP_AS_PATTERN`: 責務・構造・検証順序を一般化せず再利用できる。ただし名称やversionはTemplateとして整える。
- `ADAPT`: 有効な考え方を残し、アプリ固有値、文言、path、実装を汎用契約へ置き換える。
- `EXCLUDE`: V1に不要、アプリ固有、生成物、秘密性・移植性上の問題があるため持ち込まない。

`KEEP_AS_PATTERN` はbyte単位のコピーを意味しない。すべて新規Templateの名称、placeholder契約、依存version、責務境界で再作成する。

## 2. ファイル単位分類

| 成功事例の対象 | 分類 | Templateでの扱い | 理由 |
|---|---|---|---|
| `AGENTS.md` | ADAPT | scope、npm限定、品質Gate、正本、依存追加時の記録を汎用化 | 制約の集約は有効だが、目的、用語、保存方式、評価表現はアプリ固有 |
| `.agents/skills/prepare-issue/SKILL.md` | ADAPT | `prepare-mvp` として目的、完成体験、非対象、検証可能な受け入れ条件を確定 | 仕様先行の責務は再利用可能だが、Issueという名称と出力契約をTemplate用に明確化する必要がある |
| `.agents/skills/review-issue-spec/SKILL.md` | ADAPT | `review-mvp-spec` として独立性、BLOCKER境界、正本非変更を維持 | 軽量な独立レビューは有効。Profile照合と正本間矛盾を追加する |
| `.agents/skills/initialize-project/SKILL.md` | KEEP_AS_PATTERN | 新規作成。機械的置換、base設定、workflow有効化、残存検証だけを担当 | 成功事例には存在しないが、GitHub Template化に不可欠で、製品判断から明確に分離できる |
| `.devcontainer/devcontainer.json` | ADAPT | Node、npm、GitHub CLI、Codex CLI、portだけの薄い環境 | 再現可能な環境は有効だが、Repository名とCodexの固定versionは保守契約を決めて更新する必要がある |
| `.devcontainer/devcontainer-lock.json` | EXCLUDE | V1では作成しない | 調査時点で構成との対応が不明瞭で、24時間MVPの成立に必須でない。再現性はimage tagとlockfileで確保する |
| `.codex/config.toml` | EXCLUDE | Templateへ含めない | 個別環境設定や認証・実行方針を複製する危険があり、必須SkillとDev Containerで目的を満たせる |
| `.github/workflows/deploy-pages.yml` | ADAPT | 非Activeな `.github/workflow-templates/deploy-pages.yml.template` とし、初期化時に有効化 | install→lint→test→build→deployのGateは維持し、固定baseと即時公開を排除する |
| `.gitignore` | KEEP_AS_PATTERN | dependencies、build成果物、一時ファイルの最小除外 | 生成物をTemplateへ混入させないため必須 |
| `package.json` | ADAPT | React系production dependencyだけを置き、5つの標準scriptを定義 | 小さい依存構成とGateは有効。Template自身で有効なnameを持たせ、初期化時に確定したapp slugへ構造的に更新し、`template:validate` を追加する |
| `package-lock.json` | ADAPT | Templateの `package.json` からnpmで生成しCommit | `npm ci` の再現性に必須だが、成功事例のlockfileを直接コピーしない |
| `vite.config.ts` | ADAPT | React plugin、Vitest環境、setup、Repository別baseを保持 | 設定形は有効だが固定baseは初期化対象。固有の値は持ち込まない |
| `tsconfig.json` | KEEP_AS_PATTERN | app/nodeのproject referencesを使う | Vite + TypeScriptの小さい構成として再利用可能 |
| `tsconfig.app.json` | ADAPT | strict、DOM、React JSX、test型を維持し現行toolchainへ合わせる | 型安全性は品質Gateに必要。version依存optionは実装時に整合を取る |
| `tsconfig.node.json` | ADAPT | Vite・ESLint設定を型検査する最小構成 | 設定ファイルのbuild検証は有効。実際のTemplateファイル一覧へ合わせる |
| `eslint.config.js` | KEEP_AS_PATTERN | flat config、TypeScript、React hooks、refresh、`dist` ignore | Vite Reactの最小lint基盤として汎用的 |
| `index.html` | ADAPT | app名等をPlaceholder化した最小entry | Vite実行に必要だが、titleやmetadataはアプリ固有 |
| `README.md` | ADAPT | Template利用、初期化、ローカル検証、公開、対象範囲を説明 | 起動・検証・公開の説明構造は有効。製品説明、公開先、保存説明は除外 |
| `docs/mvp-spec.md` | ADAPT | 未初期化の記入用正本。目的、制約、scope、UX、data、ACの章を用意 | 仕様正本の構造は成功要因。具体的な機能・値・文章はすべて除外 |
| `docs/mvp-spec-review.md` | EXCLUDE | Templateには完成済みレビュー結果を置かない | 各派生Repositoryの新規独立レビューで生成すべき証跡 |
| `docs/implementation-plan.md` | ADAPT | milestone、対象、完成条件、検証の空の構造を用意 | Gate付き実装順序は再利用可能。実装対象は企画ごとに決める |
| `docs/decision-log.md` | ADAPT | 判断、理由、影響を記す空のlog | 実装中の隠れた製品判断を防ぐため必要。過去判断は移植しない |
| `docs/status.md` | ADAPT | phase、Profile、review、Gate、公開確認を記す初期状態 | 状態の可視化は有効。日付、URL、識別子、完了実績は移植しない |
| `docs/content-generation-report.md` | EXCLUDE | 含めない | 特定コンテンツ生成工程は基本Templateの責務外 |
| `docs/content-review.md` | EXCLUDE | 必要な企画だけ条件付きpromptから生成 | 内容レビューは常設Skillにせず、条件付きの実行手順とする |
| `content/` 配下の全JSONとplaceholder file | EXCLUDE | directory自体を含めない | データ、schema、件数、選定工程がアプリ固有 |
| `src/main.tsx` | ADAPT | 汎用App Shellのentryとして最小化 | React entry patternは再利用可能。固有CSS名と画面構造を置換する |
| `src/App.tsx` | ADAPT | 1画面の汎用Shellへ全面置換 | 成功事例の状態遷移、日付、保存、統計、データ参照はすべて固有 |
| `src/App.test.tsx` | ADAPT | 汎用Shellのsemantic構造と主要操作だけを検証 | Testing Libraryによる利用者視点のGateは維持し、固有シナリオを除外する |
| `src/index.css` | ADAPT | `src/styles.css` とし、layout、typography、`:focus-visible`、responsiveだけを新規作成 | responsiveとfocusの品質観点は有効だが、視覚表現は固有 |
| `src/test/setup.ts` | KEEP_AS_PATTERN | jest-dom登録とcleanupを保持 | UI testの最小共通設定として汎用的 |
| `src/components/` 配下の全ファイル | EXCLUDE | 含めない | 画面分割、表示内容、視覚componentがアプリ固有。Rootは1画面で十分 |
| `src/data/` 配下の全ファイル | EXCLUDE | 含めない | データ契約と検証がアプリ固有 |
| `src/lib/date.ts` と対応test | EXCLUDE | コードは含めず、必要条件を `daily-local-app` Profileへ記載 | time zone、基準、周期が製品判断。汎用化コードの先回りは過剰 |
| `src/lib/storage.ts` と対応test | EXCLUDE | コードは含めず、schema・冪等性・破損回復のACをProfileへ記載 | 保存key、schema、record型は製品固有。実装時の境界条件だけ再利用する |
| `src/lib/stats.ts` と対応test | EXCLUDE | コードは含めず、統計定義と0件時のACをProfileへ記載 | 指標と丸めは製品判断であり、Templateが決めてはならない |
| `src/types.ts` | EXCLUDE | Root App Shellにdomain型を置かない | 全型が成功事例のデータ・保存契約に結びつく |
| `dist/` 配下の全ファイル | EXCLUDE | `.gitignore` で除外 | build生成物であり、Templateのsourceではない |

## 3. Commit構成から採用するPattern

成功事例では、基盤初期化、仕様確定、独立仕様レビュー、条件付き内容準備、データ・永続化基盤、主要体験、公開準備、完了記録が分離されていた。この順序から次を採用する。

1. 初期化を製品仕様から分ける。
2. 仕様確定と独立レビューを実装より前にCommitする。
3. 実装は、技術基盤、純粋ロジック、主要体験、公開準備の小さなmilestoneに分ける。
4. 各milestoneで該当Gateを実行し、最終段階で全Gateを再実行する。
5. 公開確認とstatus更新を独立した完了証跡にする。

元のCommit履歴、識別子、author情報は移植しない。Template Repositoryは新しい履歴として作る。

## 4. 新規作成する成果物と理由

| 新規成果物 | 理由 |
|---|---|
| `initialize-project` Skill | Placeholder置換、Repository別base、Pages有効化を一つの機械的責務として閉じるため |
| `docs/method.md` | 5原則と時間制約を派生Repositoryへ残し、scope削減時にも品質Gateを保つため |
| `docs/development-retrospective.md` | Template変更を単発の印象でなく証拠に基づいて判断する入力を残すため |
| `docs/prompt-templates/` の7文書 | 常時Skillを3件に限定しながら、実装、Merge、修正、再review、条件付き内容review、公開、振り返りを再現するため |
| `profiles/` の2文書 | 製品判断をコードに埋めず、実装前に必要条件とACを漏れなく確定するため |
| `scripts/validate-template.mjs` | Placeholder、秘密情報、絶対path、構造、Active workflow不在を再現可能に検証するため |
| `TEMPLATE_CHANGELOG.md` | Evidence-Based Evolutionの根拠と変更を追跡するため |

## 5. 抽出順序

1. 文書正本、Profile、Skillの責務境界を実装前に確定する。
2. Root App Shellとtoolchainを新規構築し、lockfileを生成する。
3. Template検証scriptを実装し、禁止事項と初期化前状態を検証する。
4. Pages雛形を非Active pathへ置く。
5. Template自身の全Gateを実行する。
6. 一時複製で `$initialize-project` を実行し、base、Placeholder消去、Active workflow生成、全Gateを検証する。
7. 秘密情報、個人情報、環境依存path、抽出元固有要素、Git履歴がないことを確認する。

## 6. 除外の原則

成功事例で動作したことだけではTemplate採用理由にならない。V1では、アプリ固有データとUI、日次処理の完成コード、条件付き内容工程、build成果物、個人環境設定、公開実績を除外する。将来の利用で同じ不足が複数回観測された場合だけ、振り返りと変更履歴に証拠を記録して再検討する。
