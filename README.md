# Deadline-Driven Lightweight SDD

期限、MVP、独立レビュー、完了条件を実装前に固定し、
AIコーディングエージェントで小さなWebアプリを作り切るための
軽量な仕様駆動開発テンプレートです。

## 1. 目的

AIと人間が迷わない仕様を実装前に確定し、品質を落とさず、開始から24時間以内に価値のあるMVPを公開する。

## 2. 最上位原則

### Deadline First

- 開発開始から24時間以内に公開する
- 人間の実作業は3時間以内を目標とする
- 超過が予想された場合は機能を削る
- テスト、レビュー、ビルド、公開確認は削らない

### Scope Before Code

実装前に、MVPの最小完成体験を一つに絞る。

単なる画面や機能一覧ではなく、利用者が最初から最後まで価値を体験できる一連の流れを定義する。

## 3. このProjectの情報

次の値は `$initialize-project` が実際の値へ置換する。Template Repositoryのままではtokenが残っている。

- App name: `Travel Day Runner`
- App description: `すでに作成済みの1日旅行計画を、旅行当日に迷わず実行するためのスマートフォン向けWebアプリ。`
- Repository: `nu-ma-elmas/travel-day-runner`
- Package slug: `travel-day-runner`

## 4. 対象

このTemplateは、ブラウザだけで完結する小規模Webアプリ、または秘密情報を必要とするAI処理だけを最小限のServer API経由で行うWebアプリを対象とする。Vite、React、TypeScriptのgreenな最小構成、実装前に判断を閉じるDocument、初期化Skill、品質Gate、公開手順を提供する。完成済み製品の雛形ではなく、アプリ固有の仕様、データ、画面、保存方式は含まない。

固定費上限は月額0円である。Public Repository、GitHub Actions、GitHub Pages、Vercel Free相当、npm、ブラウザ機能の無償利用範囲だけで構築・公開する。

次を必要とする企画は対象外であり、このTemplateを拡張して始めず、別の基盤を選ぶ。

- Server Database、認証、複数ユーザー、端末間同期
- Backend中心の業務システム、Queue、Batch、常駐Server
- 課金前提のInfrastructure、AI Agent Orchestration
- Next.jsその他のFramework

## 5. 作成方法

1. GitHubで **Use this template** を使い、履歴を引き継がずに新しいRepositoryを作成する。
2. 同梱のDev Containerで開く。ローカルで作業する場合はNode.js 24とnpmを用意する。
3. `npm ci` を実行し、初期状態でlint、test、buildが通ることを確認する。

Template Repositoryには有効なDeployment設定を置いていないため、複製しただけではPlaceholderアプリが公開されない。

## 6. `$initialize-project`

Codex CLIで `$initialize-project` を実行し、Repositoryを特定アプリ向けの開発開始状態へ初期化する。このSkillは機械的な初期化と全Gate、ローカルCommit 1件だけを担当し、製品判断、アプリ機能の実装、push、公開は行わない。

必須入力は次である。

- `app_name`: 表示用アプリ名
- `app_description`: アプリを1文で表す説明
- `selected_profile`: 3つのProfileのいずれか
- `primary_implementation_agent`: `codex` または `claude-code`

任意入力は `deadline_at` と `app_slug` である。`github_owner` と `repository_name` は入力ではなく `origin` remoteから導出する。作業時間予算は3時間、固定費上限は0円に固定される。

初期化結果は `docs/decision-log.md` と `docs/status.md` へ記録される。初期化Commitは1件だけ作成し、pushしない。

## 7. Profile

Profileは実装コードではなく、仕様を詰めるための質問、制約、受け入れ条件候補を記載したDocumentである。初期化時に1件だけ選ぶ。

| Profile ID | 用途 | 公開先 | Vite base |
|---|---|---|---|
| `static-basic` | 単一または少数画面、一時的なReact state、計算・入力・表示、永続保存を必須としない | GitHub Pages | `/<repository_name>/` |
| `daily-local-app` | 単一端末の日次体験。日の境界、localStorage、同日冪等保存、最小統計、破損回復を仕様で決める | GitHub Pages | `/<repository_name>/` |
| `on-local-data-use-ai-app` | 利用者のブラウザ内データを正本とし、秘密情報を必要とするAI処理だけを最小限のServer API経由で行う | Vercel | `/` |

`on-local-data-use-ai-app` は次を契約とする。

- Runtimeデータの正本は利用者のブラウザ内に置く。小規模なJSONだけならlocalStorage、複数Record・構造化データ・画像Blobを扱う場合はIndexedDBを使い、どちらか一つを承認済みMVP仕様で確定する。Server DBへ利用者データを保存しない。
- Browserから秘密API Keyを直接利用しない。AI処理はServer API経由とし、API KeyはServer Environment Variableだけに置く。Client Bundle、HTML、ログ、Export Dataへ含めない。
- Server APIはAI処理に必要な最小限の責務に限定し、画像、利用者Record、AI応答を永続保存しない。
- Request Method、Request Size、Content-Type、Timeout、Rate Limitを承認済みMVP仕様で固定する。AI失敗時のRetry、Error表示、または手入力FallbackもMVP仕様で定義する。
- 初期化時にはApp固有のAPI Endpointや秘密情報名を作らない。Server APIの実コードは承認済みMVP仕様の実装時に追加する。

Profileはコードを生成せず、具体的なtime zone、基準日、保存key、schema、統計項目、Endpoint、Environment Variable名を既定しない。3つのProfileのいずれにも当てはまらない企画は、期限中にTemplateを拡張せず別の基盤を選ぶ。

## 8. `primary_implementation_agent`

実装を主担当するAIコーディングエージェントを初期化時に1つ選ぶ。許可値は次の2つだけであり、別名や自動正規化は行わない。

| 値 | 実装方法 |
|---|---|
| `codex` | 既存のCodex `/goal` 工程で実装する |
| `claude-code` | 承認済みMVP仕様をClaude Codeの `/goal` へ渡して実装する |

`claude-code` を選んだ場合も、Template初期化と仕様準備にはCodex Skill（`$initialize-project`、`$prepare-mvp`、`$review-mvp-spec`）を使用する。実装開始後にPrimary Implementation Agentを変更しない。選択値は `docs/decision-log.md`、`docs/status.md`、初期化完了報告へ記録される。

Claude Codeで実装する場合の契約は `CLAUDE.md` に記載する。ECCの `frontend-patterns` をProject-local Skillとして1つだけ使う条件と禁止事項も、そこで定義する。

## 9. 24時間の進め方

1. **仕様準備の前段**: ChatGPT等で、利用者、課題、最小完成体験、非対象、データ、異常系、受け入れ条件が固まるまで検討する。
2. **仕様準備**: `$prepare-mvp` を実行し、その結果を `docs/mvp-spec.md`、`docs/implementation-plan.md`、`docs/decision-log.md`、`docs/status.md` へ落とす。アプリコードは変更しない。
3. **独立仕様レビュー**: 別Sessionで `$review-mvp-spec` を実行する。`APPROVED` かつ `Ready to implement: YES` になるまで実装しない。
4. **実装（Goal 1）**: `docs/prompt-templates/implementation-goal.md` を `/goal` へ渡し、承認済み計画の順序だけを実装する。lint、test、build、Figma比較、ローカル主要動線確認まで同じGoalに含める。AgentShieldとProduction公開は含めない。
5. **独立コードレビュー**: 実装Sessionとは別のSessionで `docs/prompt-templates/merge-readiness-review.md` を使う。Codexでは標準の `/review` を併用する。判定は `APPROVED` または `BLOCKED` とし、実装Session自身が最終APPROVEDを出さない。
6. **BLOCKER修正（Goal 2）**: BLOCKERがある場合だけ `docs/prompt-templates/blocker-fix-goal.md` を使い、確認済みBLOCKERだけを修正する。解消確認は別Sessionで行う。
7. **AgentShield**: 独立レビューが `APPROVED` になった後、公開の直前に1回だけ実行する。
8. **公開（Goal 3）**: `docs/prompt-templates/publication-goal.md` に従い、選択Profileに対応した公開を行う。Production URLを実際に開き、HTML、JavaScript、CSSの取得と主要動線を確認する。
9. **振り返り**: `docs/prompt-templates/retrospective-goal.md` で所要時間、削ったScope、Gate結果、改善候補を記録する。同じ必要が複数事例で再現した場合だけTemplateを変更する。

時間が足りない場合に削るのは、機能、画面、装飾、将来拡張、自動化である。lint、test、build、独立レビュー、公開確認、データ整合性の保護は削らない。

## 10. 必須Gate

```sh
npm ci
npm run dev
npm run lint
npm run test
npm run build
npm run template:validate
```

Commit前後には `git diff --check` と `git diff --cached --check` を実行する。`npm run template:validate` はTemplate自身の状態を検査し、初期化直後の状態は `npm run template:validate -- --mode initialized` で検査する。

独立したType Check Commandは用意していない。`npm run build` が `tsc -b && vite build` を実行するため、TypeScriptの型検査はbuild Gateに含まれる。

## 11. AgentShield

公開前のAgent構成の安全確認として、独立コードレビューAPPROVED後、Deployの直前に1回だけ次を実行する。

```bash
npx -y ecc-agentshield@1.4.0 scan --path .
```

Versionを省略しない。自動修正（`--fix`）は使用しない。秘密情報やAPI Keyの漏洩、危険なHook、過剰なTool権限、不審なMCP設定、Project-local Skill内の危険な命令、Critical相当、実害のあるHigh相当は公開BLOCKERとする。一般的な改善提案、Style、MVP後に対応できるHardeningは公開BLOCKERにしない。

詳細は `docs/quality-gates.md` を参照する。

## 12. Template開発と派生Projectの違い

このRepository自体の開発（Template開発）と、`Use this template` で作った派生Projectの開発は別物である。

| 観点 | Template開発 | 派生Project |
|---|---|---|
| 正本 | `docs/template-spec.md`、`docs/template-acceptance-criteria.md` | `docs/mvp-spec.md`、`docs/implementation-plan.md`、`docs/decision-log.md` |
| Profile | 3つすべてを保守する | 初期化時に1つを選ぶ |
| Placeholder | Placeholderが残っている状態が正しい | 残存0件でなければならない |
| Test | `tests/template/` のTemplate保守用Testと `src/App.test.tsx` の双方を保守する | Template保守用Testは初期化時に削除され、`src/App.test.tsx` と以降のアプリ固有Testを保守する |
| Deployment設定 | Active設定を置かない | 選択Profileに対応する設定を初期化時に生成する |
| Validation mode | `npm run template:validate` | `npm run template:validate -- --mode initialized` |
| `docs/status.md` | Template Development Statusを更新する | Generated Project Statusを更新する |

Template自体にはECC Plugin全体を導入せず、`frontend-patterns` 本体もCopyしない。

## 13. 関連Document

- `docs/method.md`: 手法の要約
- `docs/quality-gates.md`: 必須GateとAgentShield契約
- `docs/template-spec.md`: Template仕様の正本
- `docs/template-acceptance-criteria.md`: Template受け入れ条件
- `AGENTS.md`: Repository全体の制約
- `CLAUDE.md`: Claude Codeで実装する場合のProject契約
- `docs/prompt-templates/`: 各工程の実行プロンプト
