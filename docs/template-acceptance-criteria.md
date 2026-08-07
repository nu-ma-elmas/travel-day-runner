# Template V1 受け入れ条件

## 1. 判定方法

全項目を満たした場合だけTemplate V1を完成とする。時間不足は未達項目を免除する理由にせず、機能または文書scopeを削減する。各コマンドの結果と手動確認結果を `docs/status.md` に記録する。

## 2. 自動Gate

クリーンなcheckoutで、記載順に次が終了code 0となる。

```sh
npm ci
npm run lint
npm run test
npm run build
npm run template:validate
git diff --check
```

- `npm ci` は `package.json` と `package-lock.json` の整合を検証し、対話入力を要求しない。
- lintはsource、test、設定、検証scriptを対象とし、エラーを無視しない。
- testは少なくとも汎用App Shellの主要表示、semanticな主要操作、初期化・Template検証の重要分岐を検証する。
- testはTemplate保守専用（`tests/template/`）と派生Projectにも残す最小App Shell Test（`src/App.test.tsx`）へ分離され、後者はPlaceholderへ依存しない。
- buildはTypeScript project buildとVite production buildを含む。
- `template:validate` はTemplate状態と初期化後状態を引数またはfixtureで区別して検証できる。
- `git diff --check` にwhitespace errorがない。

## 3. Genericity・安全性

- 追跡対象に抽出元アプリ固有の名称、文章、データ、domain型、UI、保存schema、統計、日付固定値、公開先、履歴識別子がない。
- 第三者ブランド、転載物、個人メールアドレス、認証情報、token、秘密のAPI keyがない。
- source、設定、文書、workflowに開発環境固有の絶対pathがない。
- `.git/`、build成果物、dependency directory、個人用Codex設定をTemplate内容として複製しない。
- secret scanning相当の検査と目視reviewを行い、検出時は値を置換するだけでなく履歴へ入っていないことを確認する。

検証方法: `npm run template:validate`、`git grep` による禁止pattern検査、追跡ファイル一覧の目視確認。説明のためにPlaceholder名を記載する許可fileはpath allowlistで限定する。

## 4. 必須Skillと責務

- `.agents/skills/initialize-project/SKILL.md` が存在し、機械的初期化、base設定、Pages有効化、残存検証だけを担当する。
- `.agents/skills/prepare-mvp/SKILL.md` が存在し、実装前の仕様・計画・判断・statusだけを担当し、コードを変更しない。
- `.agents/skills/review-mvp-spec/SKILL.md` が存在し、仕様正本を変更せず独立判定だけを担当する。
- 基本Skillは上記3件だけであり、いずれもCodex用として維持される。Claude Code用へ書き換えず、削除しない。
- Merge前コードレビューはCodex標準 `/review` を使うことが文書化されている。
- 条件付き内容レビュー、BLOCKER修正、BLOCKER解消確認、公開、振り返りは7件のprompt templateへ分離され、Skillと責務が競合しない。

検証方法: `template:validate` でpathとfront matterを検査し、3 Skillの入力、出力、禁止事項を相互reviewする。

## 4-A. Primary Implementation Agent

- 初期化必須入力に `primary_implementation_agent` があり、許可値は `codex` と `claude-code` だけである。
- 正規化、別名、大文字小文字の揺れを自動補正せず、不正値では停止する。
- 値が `docs/decision-log.md`、`docs/status.md`、初期化完了報告へ記録され、両文書で一致する。
- `codex` は既存のCodex `/goal` 工程を維持する。
- `claude-code` は承認済みMVP仕様をClaude Codeの `/goal` へ渡して実装し、lint、test、build、画面確認、主要動線確認を同じGoalに含められる。
- どちらでも、実装Session自身が最終APPROVEDを出さず、独立レビューを別Sessionで行い、BLOCKER 0件まで公開しない。
- 実装開始後にPrimary Implementation Agentを変更しない。
- `CLAUDE.md` が存在し、正本優先順位、実装原則、Goal分離、ECC `frontend-patterns` の利用条件と禁止事項、導入記録契約を含む。
- Template RepositoryへECC Plugin全体、`frontend-patterns` 本体、AgentShield packageを導入しない。

検証方法: `template:validate` による `CLAUDE.md` 存在検査、initialized-mode fixtureによる許可値・不一致検出のtest、文書の相互review。

## 5. Profile

- `profiles/static-basic/PROFILE.md`、`profiles/daily-local-app/PROFILE.md`、`profiles/on-local-data-use-ai-app/PROFILE.md` の3件が存在する。
- `static-basic` は少数画面、一時state、計算・入力・表示、保存非必須の条件と検証可能なAC候補を持つ。
- `daily-local-app` は日次境界、localStorage、同日冪等保存、最小統計、破損回復について、実装前に決める項目とAC候補を持つ。
- `on-local-data-use-ai-app` は、ブラウザ内データの正本性、localStorageとIndexedDBの選択条件、Server DBへ保存しないこと、秘密API KeyをBrowserから使わないこと、Server Environment Variableのみに置くこと、Client Bundle・HTML・ログ・Export Dataへ含めないこと、Server APIの最小責務、Serverが画像・利用者Record・AI応答を永続保存しないこと、Request Method・Size・Content-Type・Timeout・Rate LimitをMVP仕様で固定すること、AI失敗時のRetry・Error表示・手入力Fallbackを定義することを含む。
- `on-local-data-use-ai-app` の公開先はVercelであり、固定費0円、`dist` 出力、Vite base `/`、Vercel用最小構成だけを使うことが明記されている。
- Profileはコード、具体的time zone、基準日、周期、storage key、schema、統計名、Endpoint、Environment Variable名、AI Providerを既定しない。
- 初期化時にProfileを1件選んでもアプリコードを自動生成・合成しない。
- 3 Profileのいずれにも当てはまらない企画は、Templateを拡張せず別基盤を選ぶことが明記されている。

検証方法: `template:validate` による件数・path検査と、Profile内容の目視review。

## 6. Rootアプリ

- 1画面の汎用App Shellで、アプリ固有UIがない。
- semantic HTMLを使い、主要操作がkeyboardで利用できる。
- `:focus-visible` があり、狭幅・広幅で主要内容と操作がoverflowしない。
- localStorage、日付logic、Router、UI libraryを含まない。
- production dependencyはReactとReact DOMだけである。
- 初期化前後の双方でlint、test、buildが成功する。
- `src/App.test.tsx` はPlaceholder、特定のアプリ名、Profile固有仕様に依存せず、初期化後もそのまま成立する。

検証方法: unit/component test、package dependency検査、source pattern検査、狭幅と広幅の手動表示確認。

## 7. Template初期化契約

### 仕様段階

- 許可Placeholderは `__APP_NAME__`、`__APP_SLUG__`、`__APP_DESCRIPTION__`、`__REPOSITORY_NAME__`、`__GITHUB_OWNER__` の5件だけである。
- 必須入力 `app_name`、`app_description`、`selected_profile`、`primary_implementation_agent` と任意入力 `deadline_at`、`app_slug` が列挙され、各validation規則がある。
- ownerとRepository名の導出元はGitHub `origin` に固定され、手入力で上書きしない。
- slugは明示入力、Repository名の順に確定し、自動正規化しない。
- Deadlineのdefault（開始から24時間後）とexplicit（開始後かつ24時間以内）規則がある。
- 作業時間予算は3時間、固定費上限は0円に確定している。
- brainstorming bundleは初期化入力から除外され、`$prepare-mvp` の責務である。
- Project向けPlaceholderの実置換対象がファイル単位で確定している。
- Template保守専用Testと派生Projectへ残すTest資産が、path単位で確定している。
- package、lockfile、Vite baseはPlaceholderでなく構造的に更新し、Vite baseはProfileで分岐する。
- 初期化Decisionの正本はdecision-log、工程状態と検証結果の正本はstatusである。
- `$initialize-project` はmvp-specを編集せず `NOT_PREPARED` を維持する。
- Commit message、初期化Commitが1件であること、push禁止が明記されている。
- 初期化は製品機能、利用者、画面、データ、デザインを決定・実装しない。

### 実装後

- 有効な入力で初期化でき、不正入力時、`origin` 不在時、初期化済み状態では変更・Commitせず停止する。
- Repository名がslug規則に不適合なら自動変換せず停止し、明示 `app_slug` で再実行できる。
- Deadline未指定時は24時間後となり、24時間超またはtimezoneなしの指定を拒否する。
- package nameが `app_slug` と一致する。
- Vite baseは、Pages系Profileで `/<repository_name>/`、`on-local-data-use-ai-app` で `/` である。
- Project向けPlaceholder残存が0件で、説明・検査用allowlist以外にも残存がない。
- Pages系Profileでは、Active Pages workflowが存在し、両Deployment雛形が削除され、`vercel.json` が存在しない。
- `on-local-data-use-ai-app` では、ActiveなPages workflowが存在せず、Pages workflow雛形が残らず、`vercel.json` が最小構成で存在し、Vercel雛形が削除されている。
- `on-local-data-use-ai-app` の初期化直後に、App固有のServer API、Endpoint、Environment Variable名、秘密情報の実値がRepositoryへ作られていない。
- decision-logに全必須Decision、statusに全検証結果があり、statusは `INITIALIZED_AWAITING_MVP_SPEC` である。
- `selected_profile` と `primary_implementation_agent` が許可値であり、decision-logとstatusで一致する。
- mvp-specは `NOT_PREPARED` である。
- Template保守専用Test 4件とFixtureが削除され、`tests/template` が残らない。
- Validator本体、Test Runner設定、最小App Shell Testが残り、`npm run test` が実際のTestを実行する。`--passWithNoTests` を追加しない。
- `npm ci`、lint、test、build、initialized-mode validation、`git diff --check` が成功する。
- 初期化Commitは変更前HEADの直後に1件だけ作られ、pushされず、Commit後のworking treeがcleanである。
- Profile名だけが記録され、Profile固有またはその他のアプリ機能が実装されない。

検証方法: 仕様の相互review、および一時directoryへのTemplate複製で、3 Profileすべての正常系、不正Profile拒否、`codex` と `claude-code` の正常系、不正Implementation Agent拒否、ProfileとAgentの記録不一致、異なるRepository名、origin不在、不正Repository名、明示slug、Deadline default/explicit/超過、二回実行、残存token、Commit件数を自動検証する。加えて `on-local-data-use-ai-app` と `claude-code` の代表構成で、初期化後の一時複製に対して `npm run test`、`npm run build`、`npm run template:validate -- --mode initialized` を実行し、Test責務分離の回帰を検出する。

## 8. Deployment

- Template状態では `.github/workflows/` にActiveなPages workflowがなく、root に `vercel.json` もない。
- `.github/workflow-templates/deploy-pages.yml.template` と `deploy-templates/vercel.json.template` が存在する。
- Templateを複製しただけではPlaceholderアプリが自動公開されない。
- Pages系Profileの初期化後に `.github/workflows/deploy-pages.yml` が生成される。
- `on-local-data-use-ai-app` の初期化後に root `vercel.json` が生成され、ActiveなPages workflowは生成されない。
- `vercel.json` は `framework` が `vite`、`buildCommand` が `npm run build`、`outputDirectory` が `dist` の最小構成であり、Vercel向けDependencyを追加しない。
- Active workflowは `main` pushと `workflow_dispatch` に対応する。
- Active workflowは `npm ci`、lint、test、build成功後だけ `dist` をdeployする。
- 権限は読み取りとPages deployに必要な最小権限で、GitHub公式Actionsと標準runnerだけを使う。
- Pages系Profileはproject Pagesだけを対象とし、Vite baseが初期化後Repository名に追随する。
- `<owner>.github.io` のUser Pagesは非対応として停止する。
- GitHub側のPages Source設定、Vercel側のRepository接続とProduction Environment Variable設定、公開URLの実確認がpublication promptに含まれる。

検証方法: 少なくとも名前が異なる2つの一時複製で生成物を構造検査し、3 Profileそれぞれの生成物を自動検証する。実装完了時に検証用Repositoryでworkflow dispatchと公開asset解決を確認する。

## 8-A. 必須GateとAgentShield

- `docs/quality-gates.md` が存在し、`npm ci`、`npm run lint`、`npm run test`、`npm run build`、`npm run template:validate`、`git diff --check` を一か所で確認できる。
- 初期化後に `npm run template:validate -- --mode initialized` を使うことが明記されている。
- 独立したType Check Commandを追加せず、`npm run build` 内の `tsc -b` で型検査が行われる事実が明記されている。
- AgentShieldの実行Commandが `npx -y ecc-agentshield@1.4.0 scan --path .` としてVersion固定で記載され、`--fix` が禁止と明記されている。
- 実行時期が、実装完了後、lint・test・build成功後、独立コードレビューAPPROVED後、Production公開前の1回だけと明記されている。
- 通常の実装GoalやTemplate初期化中には実行しないことが明記されている。
- 公開BLOCKERと、公開BLOCKERにしない指摘の区別が明記されている。
- `docs/prompt-templates/publication-goal.md` が、独立レビューAPPROVED後・Deploy前にAgentShieldを1回実行させる。
- Goalが Implementation、Independent Review、Blocker Fix、Publication に分離され、prompt templateとREADMEが一致している。

検証方法: `template:validate` によるfile存在とVersion固定文字列の検査、prompt templateの目視review。

## 9. GitHub Templateとしての成立

- GitHub上でTemplate Repository設定を有効にでき、`Use this template` で履歴を引き継がず新規Repositoryを作成できる。
- 複製後にTemplateのsubmodule、LFS object、private package、外部secret、環境固有fileを要求しない。
- public Repository、GitHub Pages、標準hosted runner、npm registryの無償利用範囲だけで構築・公開でき、固定費0円である。
- READMEは日本語で記述され、Repository名、Product名、Profile ID、Command名、Skill名、ファイル名、Code Block、Placeholder Token、Environment Variable名、GitHub固有のUI名は英語のまま維持される。
- README冒頭に、指定された目的（`## 1. 目的`）と最上位原則（`## 2. 最上位原則` の Deadline First と Scope Before Code）が意味を変えずに含まれる。
- READMEに、Templateの対象、`Use this template` による作成方法、Node.js 24とnpm、`$initialize-project`、3つのProfile、`primary_implementation_agent`、仕様準備、独立仕様レビュー、`/goal` による実装、独立コードレビュー、BLOCKER修正、AgentShield、公開、振り返り、必須Gate、Template開発と派生Projectの違いが記載される。
- READMEのPlaceholder置換契約が維持され、5件の許可Placeholderがすべて含まれる。

検証方法: GitHub UIから検証用Repositoryを1件作成し、clone後に初期化と全Gateを実行する。Git履歴に抽出元の履歴が含まれないことも確認する。

## 10. Deadline alignment

- 初期化から公開確認までのcritical pathが文書化されている。
- 人間が入力すべき情報は初期化値、製品判断、独立review結果への対応、公開設定・目視確認に限定される。
- 24時間MVPに不要なserver、DB、認証、同期、外部API、秘密管理、Router、UI library、E2E、code generator、workflow orchestrationを標準搭載しない。
- 品質Gate、独立review、公開確認は任意扱いにしない。
- 時間超過時に削る対象は製品機能であり、品質Gateではないことがmethod、Skill、promptのすべてで一貫する。

検証方法: 新規MVPの振り返りで経過時間、人間作業時間、scope削減、Gate結果を記録する。Templateへの改善は同じ問題が複数回再現した場合だけ採用する。

## 11. 完了判定checklist

- [ ] `npm ci` 成功
- [ ] `npm run lint` 成功
- [ ] `npm run test` 成功
- [ ] `npm run build` 成功
- [ ] `npm run template:validate` 成功
- [ ] `git diff --check` 成功
- [ ] 抽出元固有要素なし
- [ ] 秘密情報・個人情報なし
- [ ] 絶対pathなし
- [ ] 必須Skill 3件が有効で責務競合なし
- [ ] Profile 3件が文書として存在
- [ ] `primary_implementation_agent` の許可値と記録が検証済み
- [ ] `CLAUDE.md` と `docs/quality-gates.md` が存在
- [ ] AgentShield CommandがVersion固定で記載
- [ ] Template初期化契約が明確かつ検証済み
- [ ] Template保守専用Testと派生Project向けTestの責務分界が検証済み
- [ ] Template状態でActiveなDeployment設定なし
- [ ] Pages系Profileで初期化後にRepository名対応のPages workflowを有効化可能
- [ ] `on-local-data-use-ai-app` で初期化後に `vercel.json` を生成しPages workflowを生成しない
- [ ] GitHub Templateとして履歴なしで複製可能
- [ ] 固定費0円
- [ ] 24時間MVPに不要な仕組みなし
- [ ] 独立仕様reviewが `APPROVED`
- [ ] 公開後のHTML、JS、CSSを実URLで確認
