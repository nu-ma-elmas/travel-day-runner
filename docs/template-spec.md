# Deadline-Driven Lightweight SDD Template V1 仕様

## 1. 目的

このRepositoryを、小規模Webアプリを24時間以内に公開するためのGitHub Template Repositoryとする。人間の実作業は3時間以内を目標とし、AIコーディングエージェントとの協働で、実装開始前の製品判断、実装、品質Gate、独立レビュー、公開確認、振り返りを再現可能にする。Template初期化と仕様準備はCodex CLIのSkillが担当し、実装の主担当Agentは初期化時に `codex` または `claude-code` から選ぶ。

Templateは完成済み製品の雛形ではない。最小の実行可能な技術基盤、判断を実装前に閉じる文書、初期化Skill、品質Gateだけを提供し、アプリ固有の仕様・データ・画面・保存方式を含めない。

## 2. 最上位原則

1. **Deadline First**: 開発開始から24時間以内の公開を優先し、人間の実作業は3時間以内を目標とする。
2. **Scope Before Code**: 最小の完成体験、非対象、受け入れ条件を実装前に確定する。
3. **No Product Decisions During Implementation**: 実装中に製品判断が必要にならない粒度まで仕様を詰め、残った判断は実装を止めて仕様へ戻す。
4. **Reduce Scope, Not Quality**: 時間不足時は機能を削る。lint、test、build、独立レビュー、公開確認は削らない。
5. **Evidence-Based Evolution**: 単発の好みではなく、複数回の利用で繰り返し確認された問題だけをTemplateへ反映する。

## 3. 対象範囲

### Profile

`static-basic`、`daily-local-app`、`on-local-data-use-ai-app` の3件を対象とする。前2件はGitHub Pagesへ、`on-local-data-use-ai-app` はVercelへ公開する。

### 技術構成

- Vite、React、TypeScript、CSS
- Vitest、React Testing Library、ESLint
- npm
- GitHub Actions、GitHub Pages、Vercel（`on-local-data-use-ai-app` のみ）
- Dev Container、Codex CLI、Claude Code

### 対象アプリ

- Runtimeデータの正本を利用者のブラウザ内に置ける
- 利用者DB、認証、複数ユーザー、端末間同期を必要としない
- 秘密情報を必要とするのは、あってもAI処理だけであり、それを最小限のServer API経由へ限定できる
- 標準のGitHub機能、Vercel Free相当、ブラウザ機能だけで固定費0円で公開できる

### 非対象

- Next.jsその他のframework Profile
- Server Database、認証、複数ユーザー、端末間同期を伴うアプリ
- Backend中心の業務システム、Queue、Batch、常駐Server、課金前提のInfrastructure
- AI Agent Orchestration
- CLIによるアプリコード生成、Profileコードの自動合成
- E2E基盤、Workflow Engine、計測DB、Marketplace、多人数向け統制
- Router、UIライブラリ、日付ライブラリ、状態管理ライブラリ、Data Fetchingライブラリ、PWAのTemplate標準搭載
- ECC Plugin全体の導入、`frontend-patterns` 本体のVendor、AgentShieldのDependency追加

非対象が必要な企画は、Templateを拡張して開始せず、別の基盤を選ぶ。

## 4. Repository構成契約

```text
.
├─ .agents/skills/
│  ├─ initialize-project/SKILL.md
│  ├─ prepare-mvp/SKILL.md
│  └─ review-mvp-spec/SKILL.md
├─ .devcontainer/devcontainer.json
├─ .github/workflow-templates/deploy-pages.yml.template
├─ deploy-templates/vercel.json.template
├─ docs/
│  ├─ method.md
│  ├─ quality-gates.md
│  ├─ mvp-spec.md
│  ├─ implementation-plan.md
│  ├─ decision-log.md
│  ├─ status.md
│  ├─ development-retrospective.md
│  └─ prompt-templates/
│     ├─ implementation-goal.md
│     ├─ merge-readiness-review.md
│     ├─ blocker-fix-goal.md
│     ├─ blocker-resolution-review.md
│     ├─ conditional-content-review.md
│     ├─ retrospective-goal.md
│     └─ publication-goal.md
├─ profiles/
│  ├─ static-basic/PROFILE.md
│  ├─ daily-local-app/PROFILE.md
│  └─ on-local-data-use-ai-app/PROFILE.md
├─ scripts/
│  ├─ validate-template.mjs
│  └─ validate-template.d.ts
├─ src/
│  ├─ App.tsx
│  ├─ App.test.tsx
│  ├─ main.tsx
│  ├─ styles.css
│  └─ test/setup.ts
├─ tests/template/
│  ├─ fixtures/template-fixture.ts
│  ├─ validate-template.test.ts
│  ├─ app-shell-placeholders.test.tsx
│  └─ initialize-project.test.ts
├─ AGENTS.md
├─ CLAUDE.md
├─ README.md
├─ TEMPLATE_CHANGELOG.md
├─ LICENSE
├─ index.html
├─ package.json
├─ package-lock.json
├─ vite.config.ts
├─ eslint.config.js
├─ tsconfig.json
├─ tsconfig.app.json
└─ tsconfig.node.json
```

`.gitignore` も保持し、依存物、build成果物、一時ファイルを複製対象から除外する。App Shellの自動検証に `src/App.test.tsx` と `src/test/setup.ts`、Viteの実行入口に `index.html` が必要である。これらは24時間MVPの品質GateをTemplate自身で成立させるための最小追加である。

## 4-A. Test責務分界契約

Testは、Template保守専用と派生Project向けの2種類へ分離する。

Template保守専用Testは `tests/template/` に置く。未初期化Placeholder、両Deployment雛形、3 Profile切替、2 Agent切替、初期化変換そのものを前提とするため、初期化後の派生Projectでは前提が成立せず実行できない。対象は次の4件だけとする。

- `tests/template/fixtures/template-fixture.ts`（Template保守専用Test Fixture）
- `tests/template/validate-template.test.ts`（Validatorの検査）
- `tests/template/app-shell-placeholders.test.tsx`（未初期化Placeholder表示の検査）
- `tests/template/initialize-project.test.ts`（初期化変換の回帰検査）

派生Projectにも必要なTest資産は次とし、初期化で削除しない。

- Test Runner設定 `vitest.config.ts` と `src/test/setup.ts`
- 最小App Shell Test `src/App.test.tsx`
- Validator本体 `scripts/validate-template.mjs` と `scripts/validate-template.d.ts`

`src/App.test.tsx` は初期化前後の双方で成立させる。許可Placeholder、特定のアプリ名、Profile固有仕様に依存させず、Landmark、空でない見出し、空でない説明、keyboardで到達できる主要操作だけを検証する。Placeholderが残っていることの検証はTemplate保守専用Testの責務とする。

`$initialize-project` は上記4件のpathだけを名指しで削除し、`tests/template/fixtures`、`tests/template`、`tests` を空の場合に限りこの順で削除する。Directory glob、拡張子pattern、名前patternによる一括削除は禁止し、派生Projectが後から `tests/` へ追加するアプリ固有Testを削除しない。`npm run test` は初期化後も実際のTestを実行し、`--passWithNoTests` を追加しない。

## 5. Rootアプリ契約

Rootには、初期化前でもローカルで検証できる1画面の汎用App Shellを置く。

- Template自身で `npm ci`、lint、test、buildが成功する。
- `header`、`main`、見出し、説明、主要操作をsemantic HTMLで表現する。
- すべての操作がkeyboardで利用でき、`:focus-visible` が視認できる。
- 狭幅・広幅の双方で横方向に破綻しない最小CSSを持つ。
- 初期表示は未初期化であることと、初期化手順を一般語で案内する。
- アプリ固有UI、アプリ固有データ、永続化、日付処理、Router、UIライブラリを含めない。
- テストは汎用Shellの主要見出しとkeyboardで利用可能な主要操作を検証し、初期化前後の双方で成立するようPlaceholderへ依存しない。

Rootアプリは削除前提の使い捨てコードではなく、初期化時に名称と説明を置換して最初のgreen buildを維持する安全網とする。

## 6. Profile契約

Profileは実装コードではなく、`prepare-mvp` が仕様を詰めるための質問、制約、受け入れ条件候補を記載する文書である。初期化時に1件を選び、選択結果をdecision-logとstatusへ記録する。Profile間のコード合成はしない。正式なProfile IDは `static-basic`、`daily-local-app`、`on-local-data-use-ai-app` の3件だけであり、別名や自動正規化を許可しない。

### `static-basic`

- 単一または少数画面
- 一時的なReact state
- 計算、入力、表示
- 永続保存を必須としない
- 主要操作、入力境界、空状態、responsive表示、keyboard操作を受け入れ条件として確定する

### `daily-local-app`

- 日次コンテンツの選択規則と利用者が認識する日の境界を仕様で決める
- localStorageのキー、schema version、検証、破損時の安全な回復を仕様で決める
- 同一日の再実行で記録が増殖・上書きされない冪等契約を決める
- 最小統計の名称、計算式、0件時表示を決める
- 端末依存、非同期、ブラウザデータ削除時の消失をUIとREADMEに明記する
- 日付選択、保存の冪等性、破損回復、統計を純粋関数または境界分離されたmoduleとして自動テストする

### `on-local-data-use-ai-app`

ブラウザ内のローカルデータを正本とし、秘密情報を必要とするAI処理だけを最小限のServer API経由で利用するWebアプリ向けProfileである。

Frontendは既存Templateどおり Vite、React、TypeScript とし、App Shellを維持する。新しいFrontend Frameworkへ変更しない。

Local Dataの契約は次とする。

- Runtimeデータの正本は利用者のブラウザ内に置く。
- 小規模なJSONだけならlocalStorageを許可する。
- 複数Record、構造化データ、画像Blobを扱う場合はIndexedDBを許可する。
- 保存方式は承認済みMVP仕様で一つに確定する。
- Server DBへ利用者データを保存しない。

AIの契約は次とする。

- Browserから秘密API Keyを直接利用しない。
- AI処理はServer API経由とする。
- API KeyはServer Environment Variableのみに置く。
- API KeyをClient Bundle、HTML、ログ、Export Dataへ含めない。
- Server APIはAI処理に必要な最小限の責務に限定する。
- Serverは画像、利用者Record、AI応答を永続保存しない。
- Request Method、Request Size、Content-Type、Timeout、Rate LimitをMVP仕様で固定する。
- AI失敗時のRetry、Error表示、または手入力FallbackをMVP仕様で定義する。

対象外は、Server Database、認証、複数ユーザー、端末間同期、Backend中心の業務システム、Queue、Batch、常駐Server、課金前提のInfrastructure、AI Agent Orchestrationである。

Deployment先はVercelとし、固定費0円かつVercel Free相当で成立する構成に限る。ViteのProduction Build結果は `dist` とし、Vercel用の最小構成だけを使用する。GitHub Pages向けの `base: /<repository_name>/` を使用せず、Vite baseは `/` とする。Vercel向けのDependencyを追加しない。

Profileは具体的なtime zone、基準日、周期、保存キー、schema、統計項目、Server APIのEndpoint、Environment Variable名、AI Providerを既定しない。それらはアプリのMVP仕様で、実装前に検証可能な値として確定する。

## 7. Skill責務

### `$initialize-project`

GitHub Templateから作成されたRepositoryを特定アプリ向けの開発開始状態へ初期化する。Repository情報の取得、入力検証、名称・説明・slugの反映、Profile・Primary Implementation Agent・deadline・作業時間予算・固定費制約の記録、package情報とVite baseの更新、選択Profileに対応するDeployment設定の有効化、初期化文書の更新、Placeholder残存検査、全Gate、初期化Commitを担当する。

製品要件、画面・機能、MVP仕様、アプリ固有機能、Profile固有機能の実装、公開、Pagesの動作確認、push、Merge、brainstorming bundleの解釈は担当しない。brainstorming bundleは入力にせず、後続の `$prepare-mvp` が仕様正本へ変換する。

### `$prepare-mvp`

実装前の製品判断を閉じる。

- `docs/method.md` と選択Profileを読み、目的、利用者、完成体験、制約、非対象を確定する。
- 画面・状態・データ・主要フロー・異常系・アクセシビリティ・公開条件を必要な範囲で定義する。
- 各受け入れ条件を自動テスト、コマンド、または明示した手動確認へ対応づける。
- `docs/mvp-spec.md`、`docs/implementation-plan.md`、`docs/decision-log.md`、`docs/status.md` だけを更新し、アプリコードを変更しない。
- 重大な製品判断が未決定なら実装可能と判定しない。

### `$review-mvp-spec`

仕様正本を変更せず独立レビューする。

- MVP仕様、実装計画、decision log、選択Profileを照合する。
- 判定は `APPROVED` または `BLOCKED` とする。
- 実装不能、検証不能、正本間矛盾、固定費違反、重大な未決定、24時間制約への明確な過剰だけをBLOCKERとする。
- 結果はレビュー専用文書へ保存し、アプリコードと仕様正本を変更しない。

Merge前のコードレビューはCodex標準 `/review` を使い、Skillを追加しない。条件付き内容レビュー、BLOCKER修正、BLOCKER解消確認、公開、振り返りは `docs/prompt-templates/` の明示的プロンプトで行う。各責務を重複させない。

3件のSkillはCodex用であり、Primary Implementation Agentの選択に関わらずCodexで実行する。Claude Code用へ書き換えず、削除もしない。

## 7-A. Primary Implementation Agent契約

初期化時に `primary_implementation_agent` を1件選ぶ。許可値は `codex` と `claude-code` だけであり、正規化や別名許可を行わない。値は `docs/decision-log.md`、`docs/status.md`、初期化完了報告へ記録する。

`codex` を選んだ場合は、既存のCodex `/goal` 工程をそのまま使う。

`claude-code` を選んだ場合は、承認済みMVP仕様をClaude Codeの `/goal` へ渡して実装する。lint、test、build、画面確認、主要動線確認までを同じGoalに含めてよい。独立コードレビューは別Sessionで行い、BLOCKER修正は新しい修正Goalで行う。AgentShieldとProduction公開は、独立レビューAPPROVED後のPublication Goalで行う。実装開始後にPrimary Implementation Agentを変更しない。

いずれのAgentでも次を維持する。

- 実装Session自身が最終APPROVEDを出さない。
- 独立した別Sessionでレビューする。
- 同じ製品のAgentを使う場合でもSessionを分離する。
- BLOCKERが0件になるまで公開しない。

Claude Codeで実装する派生Project向けの契約は `CLAUDE.md` に置き、`AGENTS.md` と正本Documentを上書きしない。`CLAUDE.md` はECCの `frontend-patterns` をProject-local Skillとして1件だけ参考利用できる条件と禁止事項、および導入時に取得元・Revision・配置Path・導入日時を `docs/decision-log.md` へ記録する契約を定義する。Template RepositoryへECC Plugin全体や `frontend-patterns` 本体を導入しない。

## 8. 文書正本と開発フロー

1. GitHub Templateから新規Repositoryを作る。
2. `$initialize-project` を実行し、機械的初期化と全Gateを完了する。
3. `$prepare-mvp` で仕様、非対象、実装順序、受け入れ条件を確定する。
4. 新しいセッションで `$review-mvp-spec` を実行する。`APPROVED` まで実装しない。
5. Goal 1として `implementation-goal.md` を選択済みPrimary Implementation Agentの `/goal` へ渡し、承認済み計画の順序で実装する。実装中に製品判断が発生した場合は停止し、仕様工程へ戻る。AgentShieldとProduction公開はこのGoalに含めない。
6. lint、test、buildを各milestoneで実行する。
7. 別Sessionで `/review` と `merge-readiness-review.md` によりMerge readinessを確認する。
8. BLOCKERがあればGoal 2として修正用プロンプトを使い、解消確認は別プロンプト・別Sessionで行う。
9. 独立レビューが `APPROVED` になった後、Goal 3として `publication-goal.md` に従い、AgentShieldを1回実行してから選択Profileに対応する公開を行い、公開URLを実際に確認する。
10. 振り返りを記録する。Templateへの変更候補は、複数事例で再現した証拠が得られるまで採用しない。

Goalは Implementation、Independent Review、Blocker Fix、Publication の順に分離し、責務を混在させない。必須Gateの一覧とAgentShield契約の参照正本は `docs/quality-gates.md` とする。

製品仕様の正本は `docs/mvp-spec.md`、実装順序の正本は `docs/implementation-plan.md`、初期化時の入力・導出値を含む判断の正本は `docs/decision-log.md`、工程状態と検証結果の正本は `docs/status.md` とする。prompt templateは正本ではなく実行手順である。

## 9. 初期化入力・導出契約

### 必須入力

- `app_name`: 表示用アプリ名。前後の空白を除去した後、1文字以上80文字以下とし、空文字と改行を拒否する。
- `app_description`: アプリを1文で表す説明。前後の空白を除去した後、1文字以上200文字以下とし、空文字と複数段落を拒否する。
- `selected_profile`: `static-basic`、`daily-local-app`、`on-local-data-use-ai-app` だけを許可する。未知の値は自動補正せず停止する。
- `primary_implementation_agent`: `codex` または `claude-code` だけを許可する。未知の値、別名、大文字小文字の揺れを自動補正せず停止する。

### 任意入力

- `deadline_at`: timezone offsetを含むISO 8601日時。Skill開始時の `initialized_at` より後、かつ24時間以内でなければ停止する。timezoneなし、24時間超を拒否する。未指定時は `initialized_at` の24時間後とし、導出方法を `default`、指定時は `explicit` と記録する。
- `app_slug`: Repository名をそのまま使用できない場合だけ指定する。`^[a-z0-9]+(?:-[a-z0-9]+)*$` を満たす値だけを許可し、小文字化、記号除去、ハイフン補正をしない。不正な値は停止する。

### Repository情報と自動導出値

`github_owner` と `repository_name` は利用者入力ではなく `origin` remoteから取得する。対応形式は次の3種類とする。

```text
https://github.com/<owner>/<repository>.git
https://github.com/<owner>/<repository>
git@github.com:<owner>/<repository>.git
```

`.git` はRepository名から除去する。`origin` 不在、GitHub以外、解析不能、ownerまたはRepository名が空、複数解釈可能な場合は停止する。手入力でremote情報を上書きしない。`nu-ma-elmas` はTemplate開発元であり、派生Projectの固定ownerにしない。

`app_slug` は、明示入力があれば検証して採用し、なければ `repository_name` を同じ規則で検証して、適合時だけそのまま採用する。不適合時は自動変換せず、明示的な `app_slug` が必要と報告して停止する。導出方法はそれぞれ `explicit` または `repository_name` と記録する。

`initialized_at` はSkill開始時に取得し、timezone付きISO 8601形式で記録する。`human_work_budget_hours` は `3`、`max_monthly_fixed_cost_jpy` は全Profileで `0` に固定し、有料サービスを許可する入力は設けない。

## 10. Placeholder・構造更新契約

許可するPlaceholderは次の5件だけとする。

- `__APP_NAME__`
- `__APP_SLUG__`
- `__APP_DESCRIPTION__`
- `__REPOSITORY_NAME__`
- `__GITHUB_OWNER__`

Deadline、Profile、Primary Implementation Agent、作業時間予算、固定費のPlaceholderは追加せず、文書を構造的に更新して記録する。Project向けファイルの置換対象は次だけとし、この一覧外へPlaceholderを追加しない。

| ファイル | 使用可能なPlaceholder |
|---|---|
| `README.md` | `__APP_NAME__`, `__APP_SLUG__`, `__APP_DESCRIPTION__`, `__REPOSITORY_NAME__`, `__GITHUB_OWNER__` |
| `index.html` | `__APP_NAME__` |
| `src/App.tsx` | `__APP_NAME__`, `__APP_DESCRIPTION__` |
| `docs/decision-log.md` | 5種類すべて |
| `docs/status.md` | `__APP_NAME__`, `__APP_SLUG__`, `__REPOSITORY_NAME__`, `__GITHUB_OWNER__` |

説明・検査用allowlistは `docs/template-spec.md`、`docs/template-acceptance-criteria.md`、`.agents/skills/initialize-project/SKILL.md`、`scripts/validate-template.mjs` だけとする。初期化後もこれらには説明用tokenが残ってよいが、それ以外に許可Placeholderまたは未知の `__[A-Z0-9_]+__` tokenが残れば失敗とする。

`package.json` はPlaceholderを使わず、`name` を確定した `app_slug` へ構造的に更新する。`package-lock.json` は `npm install --package-lock-only` 等のnpm正規コマンドで同期し、手書き置換を正本にしない。

`vite.config.ts` のbaseはProfileで分岐する。`static-basic` と `daily-local-app` は `/<repository_name>/` とし、GitHub Project Pagesだけを対象として `<owner>.github.io` のUser Pagesは非対応として停止する。`on-local-data-use-ai-app` はVercelへ公開するため `/` のままとし、`/<repository_name>/` へ変更しない。

## 11. 初期化記録契約

`docs/decision-log.md` は初期化Decisionの正本であり、`app_name`、`app_slug`、`app_description`、`github_owner`、`repository_name`、`selected_profile`、`primary_implementation_agent`、`initialized_at`、`deadline_at`、`human_work_budget_hours`、`max_monthly_fixed_cost_jpy`、deadline derivation、slug derivationを記録する。後続の `$prepare-mvp` はこれらを変更せず参照し、変更が必要なら新しいDecisionとして追記する。

`docs/status.md` は初期化工程と検証結果の正本である。完了状態を `INITIALIZED_AWAITING_MVP_SPEC` とし、initialization status、selected profile、primary implementation agent、両日時、作業時間予算、固定費上限、origin owner/repository、Placeholder検査、`npm ci`、lint、test、build、initialized-mode検査、`git diff --check`、次工程 `$prepare-mvp` を記録する。`selected_profile` と `primary_implementation_agent` はdecision-logとstatusで同じ値でなければならない。

`docs/mvp-spec.md` は `$initialize-project` では製品仕様を記述せず、`NOT_PREPARED` のままとする。READMEは人間向け概要であり、初期化Decisionの正本ではない。ProfileとPrimary Implementation Agentは名前だけをdecision-logとstatusへ記録し、`daily-local-app` を選んでも日付処理、localStorage、集計を実装せず、`on-local-data-use-ai-app` を選んでもServer API、Endpoint、Environment Variable名、AI連携コードを実装しない。

## 12. Deployment契約

Template Repositoryには、いずれのProfileのActiveなDeployment設定も置かない。GitHub Pages用は `.github/workflow-templates/deploy-pages.yml.template`、Vercel用は `deploy-templates/vercel.json.template` として非Active状態で保持する。そのためTemplateから作成しただけではPlaceholderアプリを公開しない。Template状態では `.github/workflows/deploy-pages.yml` と root の `vercel.json` のいずれも存在しない。

初期化時は選択Profileに対応する雛形だけを有効化し、両方の雛形を削除する。設定へownerやRepository名をハードコードしない。

### `static-basic` / `daily-local-app`

雛形を `.github/workflows/deploy-pages.yml` へ有効化し、Vite baseを `/<repository_name>/` に設定する。初期化後のActive workflowは次を満たす。

- `main` pushと `workflow_dispatch` で起動する。
- permissionsは `contents: read`、`pages: write`、`id-token: write` のみにする。
- npm cacheを使い、Templateが指定するNode major versionで `npm ci` を実行する。
- lint、test、buildをすべて通過した後だけ `dist` をPages artifactとしてdeployする。
- GitHub公式Actionsと標準hosted runnerを使う。
- concurrencyで重複deployを制御する。
- `vite.config.ts` のbaseと初期化後Repository名が一致する。

GitHub側でPages SourceをGitHub Actionsに設定する操作は自動化の前提にせず、公開プロンプトに手順と確認項目を明記する。

### `on-local-data-use-ai-app`

`deploy-templates/vercel.json.template` を root の `vercel.json` へ有効化し、両方の雛形を削除する。ActiveなGitHub Pages workflowを生成せず、Pages workflow templateも初期化後のRepositoryへ残さない。Vite baseは `/` のままとする。

Vercel設定はVercel公式仕様と既存Vite構成に適合する最小構成だけとし、`framework` を `vite`、`buildCommand` を `npm run build`、`outputDirectory` を `dist` として固定する。Vercel向けのDependencyを追加しない。

初期化ではApp固有のAPI Endpoint、Environment Variable名、秘密情報を作らない。Server APIの実コードは承認済みMVP仕様の実装時に追加する。初期化直後もlint、test、buildがgreenであること、および `docs/status.md` と `docs/decision-log.md` へProfile選択が記録されていることを要求する。

Vercel側でRepositoryを接続し、Production Environment Variableを設定する操作は自動化の前提にせず、公開プロンプトに手順と確認項目を明記する。

## 13. 初期化手順・検証・Commit契約

変更前に、Git Repository内、clean working tree、解析可能なGitHub `origin`、全入力、Profile、Primary Implementation Agent、Deadline、slug、未初期化状態、Active Deployment設定不在、両Deployment雛形の存在を検証する。失敗時はファイルを変更せず、Commitせず、自動補正せず、停止理由と必要な入力だけを報告する。

前提条件成功後、(1) `pre_initialization_head` 保持、(2) Repository情報導出、(3) 入力検証、(4) Deadline確定、(5) slug確定、(6) Project向けPlaceholder置換、(7) package更新、(8) lockfile同期、(9) Profileに応じたVite base更新、(10) Profileに応じたDeployment設定有効化と未使用雛形の削除、(11) 4-Aで名指しされたTemplate保守専用Testの削除、(12) ProfileとPrimary Implementation Agentの記録、(13) 初期化Decision記録、(14) status更新、(15) README更新、(16) 検証、(17) 成功時だけCommit、の順で行う。途中失敗時はCommitせず、可能なら変更前へ戻し、戻せない場合は変更ファイルを報告して部分状態を完了扱いしない。

初期化後は次をすべて実行する。

```bash
npm ci
npm run lint
npm run test
npm run build
npm run template:validate -- --mode initialized
git diff --check
```

`template:validate` は `template` と `initialized` の2モードを持ち、どちらもProfile awareである。`template` は許可Placeholderの必要箇所、3 Profileの契約、必須Document、READMEの必須日本語section、`CLAUDE.md`、`docs/quality-gates.md`、Version固定されたAgentShield Command、ActiveなDeployment設定の不在、両Deployment雛形と必須ファイルの存在、4-Aで名指しされたTemplate保守専用Test 4件の存在を検査する。

`initialized` は、共通項目としてProject向けPlaceholder残存0件、allowlist外残存0件、`selected_profile` が3つの許可値のいずれか、`primary_implementation_agent` が2つの許可値のいずれか、decision-logとstatusで両値が一致、package nameとslug、decision-logの必須Decision、status、mvp-specの `NOT_PREPARED`、抽出元固有要素やTemplate開発元ownerがRuntime値として残っていないこと、Template保守専用Test 4件と `tests/template` の不在、最小App Shell TestとTest Runner設定とValidator本体の存在を検査する。

Profile別には次を検査する。GitHub Pages系はActive Pages workflow存在、Pages雛形不在、Vite baseが `/<repository_name>/`、`vercel.json` 不在。`on-local-data-use-ai-app` はActive Pages workflow不在、Pages雛形不在、Vite baseが `/`、`vercel.json` 存在かつ最小構成、Repositoryに秘密情報の実値がないこと、初期化だけでApp固有のServer APIを作成していないこと。

全検証成功時だけ、Skillが変更した初期化関連ファイルだけを対象に `chore: initialize project for <app_slug>` というCommitを1件作成する。アプリ固有機能を含めず、pushと公開をしない。Commit SHAは自己参照を避けてstatusには書かず、Commit後の最終報告に含める。

完了には、入力・owner/repository導出・slug・Deadlineの確定、固定費0円・作業予算3時間・Profile・Primary Implementation Agentの記録、Project向けPlaceholder残存0件、package・Vite・Deployment設定・decision-log・statusの更新、mvp-spec未準備、全6検証の成功、`pre_initialization_head` 直後の初期化Commit1件、Commit後clean working tree、pushなし、アプリ機能なしをすべて要求する。

最終報告は `app_name`、`app_slug`、`github_owner`、`repository_name`、`selected_profile`、`primary_implementation_agent`、`initialized_at`、`deadline_at`、両予算値、`pre_initialization_head`、初期化Commit SHA、変更ファイル、検証結果、working tree、次工程 `$prepare-mvp` を含む。

## 14. Template全体の検証契約

`package.json` は `dev`、`lint`、`test`、`build`、`template:validate` scriptsを提供する。`template:validate` は少なくとも次を機械検証する。

- 必須Skill 3件とProfile 3件が存在する
- `CLAUDE.md` と `docs/quality-gates.md` が存在する
- READMEに必須の日本語section（目的、Deadline First、Scope Before Code）が存在する
- AgentShield Commandが `ecc-agentshield@1.4.0` としてVersion固定で記載されている
- 許可外Placeholderが存在しない
- Template状態ではActiveなPages workflowと `vercel.json` のいずれも存在しない
- Pages雛形とVercel雛形が存在し、初期化後の出力先が契約どおりである
- Rootアプリに禁止された依存、永続化、日付処理、Router、UI libraryがない
- 追跡対象ファイルに秘密情報らしい値、個人情報、環境依存の絶対pathがない
- 抽出元のアプリ固有語彙・URL・履歴識別子が混入していない

検証は単純な文字列検査だけに依存せず、JSON parse、filesystem構造、package dependency setなど、機械判定可能な対象は構造として検査する。誤検知を避ける説明用allowlistは最小かつ明示的にする。

自動Testは少なくとも、3 Profileすべての初期化正常系、不正Profileの拒否、`codex` と `claude-code` の正常系、不正Implementation Agentの拒否、Pages Profileの従来動作維持、AI ProfileでPages workflowが生成されないこと、AI ProfileのVite baseが `/` であること、AI ProfileでVercel構成が生成されること、READMEの必須日本語section、AgentShield Command、Placeholder契約、ProfileとAgentの記録不一致検出を対象とする。

加えて、`selected_profile` が `on-local-data-use-ai-app`、`primary_implementation_agent` が `claude-code` の代表構成で、一時Directoryへ複製して初期化変換を適用した後、Template保守専用Test 4件とFixtureの削除、Validator本体の残存、最小App Shell Testの残存、`npm run test`・`npm run build`・`npm run template:validate -- --mode initialized` の成功、Placeholder残存0件、Vercel契約の維持、`claude-code` の記録を回帰Testとして検証する。子ProcessでCommandを実行する場合は、失敗時にstdoutとstderrをassertion messageへ含める。

## 14-A. AgentShield契約

`docs/quality-gates.md` を必須Gate一覧とAgentShield契約の参照正本とする。AgentShieldは、アプリ実装完了後、lint・test・build成功後、独立コードレビューAPPROVED後、Production公開前に1回だけ実行する。通常の実装GoalやTemplate初期化中には実行しない。

実行Commandは次で固定し、Versionを省略しない。

```bash
npx -y ecc-agentshield@1.4.0 scan --path .
```

自動修正 `--fix` は使用しない。AgentShieldをDependencyへ追加せず、`npx` による一時実行だけを使う。

秘密情報またはAPI Keyの漏洩、危険なHook、過剰なTool権限、不審または危険なMCP設定、Project-local Skill内の危険な命令、Critical相当、実害のあるHigh相当は公開BLOCKERとする。一般的な改善提案、Style、MVP後に対応できるHardeningは公開BLOCKERにしない。

## 15. Versioningと進化

`TEMPLATE_CHANGELOG.md` にTemplateの変更理由と、採用根拠となった複数の再現事例を記録する。単一アプリの都合、個人的な好み、将来予測だけでは標準を増やさない。新機能追加時は、24時間MVPの所要時間、Skill責務、全品質Gateへの影響を確認し、不要な仕組みを削除できない場合は追加しない。
