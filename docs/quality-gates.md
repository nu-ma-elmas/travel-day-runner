# Quality Gates

このDocumentは、Templateと派生Projectで必須となるGateを一か所へ集約した参照である。正本は `docs/template-spec.md` と `docs/template-acceptance-criteria.md` であり、両者と矛盾する場合は正本を優先する。

## 1. 必須Gate

Template開発でも派生Projectの実装Goalでも、次をこの順で実行し、すべて終了code 0であることを確認する。

```bash
npm ci
npm run lint
npm run test
npm run build
npm run template:validate
git diff --check
```

初期化直後の状態は、Template状態ではなく初期化後状態として検証する。

```bash
npm run template:validate -- --mode initialized
```

`initialized` modeは `$initialize-project` が作る状態（`docs/status.md` が `INITIALIZED_AWAITING_MVP_SPEC`、`docs/mvp-spec.md` が `NOT_PREPARED`）を対象とする。`$prepare-mvp` 以降の派生Projectでは、この2つのmodeは初期化契約の検査用であり、実装Goalの必須GateはRepositoryが提供する `npm run lint`、`npm run test`、`npm run build` と差分検査である。

`npm run test` の対象は工程で異なる。Template開発では `tests/template/` のTemplate保守用Testと `src/App.test.tsx` の両方を実行する。派生Projectでは `$initialize-project` がTemplate保守用Testを削除するため、`src/App.test.tsx` と以降に追加するアプリ固有Testを実行する。詳細は `docs/template-spec.md` の4-Aを参照する。Validator本体とTest Runner設定は派生Projectにも残るため、`npm run template:validate -- --mode initialized` は初期化後も実行できる。

変更をStageした後は、次も実行する。

```bash
git diff --cached --check
```

Gateは時間不足を理由に省略しない。超過が予想される場合に削るのは製品機能であり、lint、test、build、template validation、独立レビュー、公開確認ではない。

## 2. Type Check

独立したType Check Commandは追加しない。`npm run build` は `tsc -b && vite build` であり、TypeScript project buildがProduction buildの前段として必ず実行されるため、`npm run typecheck` を別に用意しても同じ検査を二重に走らせるだけになる。Type errorは `npm run build` の失敗として検出する。

## 3. 工程ごとのGate

| 工程 | 実行者 | 必須Gate |
|---|---|---|
| `$initialize-project` | Codex | 上記6件（`template:validate` は `--mode initialized`）＋初期化Commit 1件 |
| `$prepare-mvp` | Codex | `git diff --check` |
| `$review-mvp-spec` | 別Session | 変更なし。判定は `APPROVED` または `BLOCKED` |
| Goal 1: Implementation | `primary_implementation_agent` | `npm ci`、lint、test、build、`git diff --check`、`git diff --cached --check`＋Figma比較＋ローカル主要動線確認 |
| Independent Review | 別Session | 文書化されたGateと対象検査。判定は `APPROVED` または `BLOCKED` |
| Goal 2: Blocker Fix | `primary_implementation_agent` | lint、test、build＋解消Evidence |
| Goal 3: Publication | 公開担当Session | AgentShield 1回＋公開先の実URL確認 |

実装Session自身が最終APPROVEDを出さない。独立レビューは必ず別Sessionで行い、同じ製品のAgentを使う場合でもSessionを分離する。BLOCKERが0件になるまで公開しない。

## 4. AgentShield

AgentShieldは、Repositoryに含まれるAgent構成（秘密情報、Hook、Tool権限、MCP設定、Project-local Skill）の安全性を公開前に確認するための検査である。

### 4.1 実行時期

次をすべて満たしたときに、1回だけ実行する。

- アプリ実装が完了している
- lint、test、buildが成功している
- 独立コードレビューが `APPROVED` である
- Production公開の直前である

通常の実装GoalやTemplate初期化中には実行しない。

### 4.2 実行Command

```bash
npx -y ecc-agentshield@1.4.0 scan --path .
```

Versionを省略しない。AgentShieldをProjectのDependencyへ追加せず、`npx` による一時実行だけを使う。

### 4.3 禁止Command

自動修正は使用しない。

```bash
npx -y ecc-agentshield@1.4.0 scan --path . --fix
```

検出内容は人間とレビューSessionが判断し、修正は通常の修正Goalとして明示的に行う。

### 4.4 公開BLOCKER

次は公開BLOCKERであり、解消するまで公開しない。

- 秘密情報またはAPI Keyの漏洩
- 危険なHook
- 過剰なTool権限
- 不審または危険なMCP設定
- Project-local Skill内の危険な命令
- Critical相当の指摘
- 実害のあるHigh相当の指摘

次は公開BLOCKERにしない。未対応の理由を報告へ記載し、必要なら振り返りで扱う。

- 一般的な改善提案
- Style上の指摘
- MVP公開後に対応できるHardening

### 4.5 Publication Goalとの関係

`docs/prompt-templates/publication-goal.md` は、独立レビューAPPROVED後、Deploy前にこのCommandを1回実行することを求める。実行結果と公開BLOCKERの有無は `docs/status.md` と公開報告へ記録する。

## 5. Profileごとの公開確認

| Profile | 公開先 | Vite base | 公開確認 |
|---|---|---|---|
| `static-basic` | GitHub Pages | `/<repository_name>/` | Pages SourceがGitHub Actions、Workflow成功、実URLのHTML/JS/CSS取得、主要動線 |
| `daily-local-app` | GitHub Pages | `/<repository_name>/` | 同上。加えてローカル保存の主要動線 |
| `on-local-data-use-ai-app` | Vercel | `/` | Vercel Deployment成功、実URLのHTML/JS/CSS取得、主要動線、AI失敗時挙動、Client Bundleへ秘密情報が含まれないこと |

いずれのProfileでも、公開URLを実際に開いて確認するまで公開完了としない。
