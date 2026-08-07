# Claude Code Project契約

このRepositoryは、24時間以内に小さなWebアプリを公開するためのTemplateである。Claude Codeは、`primary_implementation_agent` に `claude-code` が選択された派生Projectで、承認済みMVP仕様の実装Agentとして働く。

このファイルは `AGENTS.md` と既存の正本Documentを置き換えない。競合する独自フローを作らず、Template既定の工程と必須Gateに従う。

## 1. 正本優先順位

```text
1. 承認済みMVP仕様
2. Figmaおよび正式Asset
3. Templateの正本Documentと必須Gate
4. Project固有のCLAUDE.md
5. 外部Skill
```

上位が下位を上書きする。正本間に矛盾がある場合は、推測で解決せず停止して報告する。

## 2. 実装原則

- 期限とScopeを優先する
- 承認済み仕様にない機能を追加しない
- 実装中にPrimary Implementation Agentを変更しない
- 必須Gateを削らない
- 将来拡張目的の過剰設計をしない
- 既存Dependencyで実装できる場合は新規Libraryを追加しない
- Figmaを独自に再設計しない
- 秘密情報やローカル絶対PathをCommitしない

新しいProduction Dependencyを追加する場合は、追加前に理由と影響を `docs/decision-log.md` へ記録する。

## 3. Goalの分離

Claude Codeを選んだ場合も、工程の分離は変更しない。

1. **Goal 1: Implementation** — 承認済み仕様の実装、lint、test、build、Figma比較、ローカル主要動線確認、Evidence報告。AgentShieldとProduction公開は含めない。
2. **Independent Review** — 実装Sessionとは別のSessionで実施する。実装Session自身が最終APPROVEDを出さない。
3. **Goal 2: Blocker Fix** — BLOCKERがある場合だけ、確認済みBLOCKERのみを修正する。
4. **Goal 3: Publication** — 独立レビューAPPROVED後に、AgentShieldを1回実行し、選択Profileに対応した公開を行う。

詳細な工程とCommandは `docs/quality-gates.md` と `docs/prompt-templates/` を参照する。

## 4. 品質Gate

`docs/quality-gates.md` を正本とする。実装Goal完了前に、少なくとも次を実行して結果を報告する。

```bash
npm ci
npm run lint
npm run test
npm run build
npm run template:validate
git diff --check
```

`npm run template:validate` はTemplate自身の検査Commandであり、初期化直後の状態は `npm run template:validate -- --mode initialized` で検証する。仕様準備以降の派生Projectでは、必須Gateは `npm ci`、lint、test、build、差分検査である。Gateの失敗を成功として報告しない。

## ECC frontend-patternsの利用契約

派生ProjectでPrimary Implementation AgentにClaude Codeを選択した場合、
ECCの`frontend-patterns`をProject-local Skillとして1つだけ使用できる。

Template Repository自体にはECC Plugin全体を導入しない。
Global Install、Hooks、Rules一式、Memory、MCP、Orchestratorは導入しない。

`frontend-patterns`は次の品質向上の参考としてのみ使用する。

- React Componentの分割
- 状態管理
- Form設計
- Accessibility
- Responsive UI
- Error Handling
- 不要な再描画の回避

次は禁止する。

- 承認済みMVP仕様の変更
- Figma仕様の再解釈
- 新機能の追加
- 新しい状態管理Libraryの追加
- Data Fetching Libraryの追加
- UI Frameworkの追加
- 1日MVPに不要な抽象化
- 将来拡張を目的とした過剰設計
- Templateの必須Gateの置き換え

外部Skillより、承認済み仕様とTemplate契約を常に優先する。

### 導入手順の記録契約

`frontend-patterns` を派生Projectへ導入する場合は、導入時に次を `docs/decision-log.md` のProduct Decisionとして記録する。

- Project-local配置Path
- 取得元
- Revision
- 導入日時

Template Repositoryへは `frontend-patterns` 本体をCopyしない。Template自身の開発時にはこのSkillを使用しない。

## 5. Profileごとの注意

- `static-basic` / `daily-local-app`: GitHub Pagesへ公開する。Vite baseは `/<repository_name>/` である。
- `on-local-data-use-ai-app`: Vercelへ公開する。Vite baseは `/` である。秘密API KeyはServer Environment Variableだけに置き、Client Bundle、HTML、ログ、Export Dataへ含めない。Server APIはAI処理の最小責務に限定し、利用者データを永続保存しない。

Profileの契約は `profiles/<selected_profile>/PROFILE.md` と `docs/template-spec.md` を正本とする。

## 6. 停止条件

次の場合は実装を続けず停止して報告する。

- 承認済み仕様に必要な製品判断が欠けている、または正本が矛盾している
- 仕様外の機能追加、Scope拡大、固定費超過が必要になる
- 秘密情報の取り扱いを仕様が定義していない
- Gateが製品判断なしには通らない
