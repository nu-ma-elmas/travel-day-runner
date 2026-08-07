# Template Specification Review

## Review Metadata

- Reviewed commit: `1f001e481a48d1557afbefef2d64c589c0d9f739`
- Review date: 2026-08-03
- Reviewer session: Session 2 — independent specification review
- Review scope: `docs/template-spec.md`、`docs/template-acceptance-criteria.md`、`docs/extraction-plan.md`、`docs/status.md`、Repository root、commit `1f001e4` の変更内容

## Verdict

BLOCKED

## Executive Summary

Template V1の対象範囲、汎用App Shell、2 Profileの文書責務、3 Skillの分離、非ActiveなPages雛形、品質Gate、固定費0円、セキュリティおよび可搬性の方針は、Deadline-Driven Lightweight SDDの原則と整合している。Poker固有の実装をTemplate Runtimeへ持ち込む設計、過剰な生成framework、Source Repositoryの履歴または絶対pathへの依存も仕様上は要求されていない。

ただし、Templateの中核である `$initialize-project` について、5 Placeholderそれぞれの意味、入力制約、値の導出規則、app nameとslugの関係、正確な置換対象が現仕様では確定していない。仕様はこれらを将来作成するSkillへ明記するよう要求するだけであり、Skill実装者が製品初期化契約を新たに決めなければならない。また、deadline・人間作業上限・固定費条件を派生Repositoryのどこへ記録するか、および初期Commitを含む初期化完了状態も定義されていない。これらは一つの初期化契約BLOCKERであり、実装開始前に仕様正本で確定する必要がある。

## Verification Results

| Check | Result | Evidence |
|---|---|---|
| Working tree before review | PASS | `git status --short` は出力なし |
| Recent history | PASS | `git log --oneline --decorate -5` は `1f001e4 (HEAD -> main)` のみ |
| Reviewed commit identity and scope | PASS | `git show --stat --oneline 1f001e4` は指定4文書、483 insertions |
| Requested commit whitespace check | NOT RUN — root commit has no parent | `git diff --check 1f001e4^..1f001e4` は親revision不在で実行不能 |
| Equivalent root-commit whitespace check | PASS | `git diff-tree --root --check 1f001e4` 終了code 0 |
| Review documents discovered | PASS | `find docs -maxdepth 2 -type f -print \| sort` で指定4文書を確認 |
| Canonical document review | PASS | 優先順位どおり4文書の全内容を照合 |
| Repository root inspection | PASS | 追跡対象は仕様4文書のみで、Template本体は未実装 |
| Genericity and prohibited-term search | PASS WITH CONTEXT | 指定 `rg` patternの一致は抽出禁止・検査対象・review metadata等の説明文脈だけで、Template Runtimeへの採用要求ではない |
| Canonical-source consistency | PASS | 直接矛盾は検出しなかった。ただし初期化契約の未確定事項はB-01 |
| npm install / lint / test / build / template validation | NOT RUN — Template not implemented | Session 1仕様のみのRepositoryで `package.json` とTemplate本体が存在しないため |

## Blockers

### B-01 — Template初期化契約が実装前に閉じていない

- ID: B-01
- 対象ファイル・箇所: `docs/template-spec.md` §7 `$initialize-project`、§9 Placeholder・初期化契約、§8 開発フロー、`docs/template-acceptance-criteria.md` §7 Template初期化契約
- 問題: 仕様は「Placeholderの意味、入力制約、対象ファイルを `$initialize-project` に明記する」と将来のSkillへ委ねているが、現時点では5 Placeholderごとの意味と正確な置換対象が列挙されていない。app nameからslugを導出するのか独立入力とするのか、導出する場合の正規化・衝突・確認規則、GitHub ownerとRepository名をRepository情報から取得できない場合の扱い、Profileの選択規則も確定していない。さらに、24時間deadline・人間作業3時間上限・固定費0円を派生Repositoryのどの正本へ記録するか、初期Commitを誰がどのGate成功後にどの変更範囲で作成して初期化完了とするかが定義されていない。
- なぜ実装を止めるのか: Skill実装者が入力UI、既定値、正規化、置換範囲、記録先、Commit境界を独自決定する必要がある。これはBLOCKER条件3「`$initialize-project` 完了後も重大な初期化判断が残る」、4「実装開始時にCodexが製品判断を行う必要がある」、6「Placeholderを安全に置換・検証できない」、10「受け入れ条件が検証不能」に該当する。特に置換対象の実体が確定しなければ、allowlistを含む `template:validate` の期待値と複製スモークテストを一意に実装できない。
- 必要な修正状態: 仕様正本で、必須入力とRepository metadataからの導出可否、5 Placeholderそれぞれの意味・validation・正確な対象ファイル、app nameとslugの関係、owner・Repository名・特殊Pages名の判定、Profile選択規則、deadline・人間作業上限・固定費条件の記録先、workflow有効化時点、全Gate・残存検査・初期Commitを含む完了条件を一意に定義する。通常値、不正値、metadata取得不能、特殊Pages名、二回実行を、実装者の追加判断なしに期待結果へ落とせる状態が必要である。仕様の修正文自体は本reviewでは作成しない。

## Follow-ups

- F-01: `KEEP_AS_PATTERN` の説明にある「一般化せず再利用できる」は、表の内容と意図が読み取りにくい。実装を止める矛盾ではないため、将来の表現改善として扱う。
- F-02: 禁止語検査は説明文書の正当な言及を誤検知し得るため、実装時にpathだけでなく用途が限定された最小allowlistと、構造検査を優先する。仕様には既にその方向性があり、詳細は実装・testで確定可能である。
- F-03: 実装後のGitHub UIによるTemplate複製、workflow dispatch、実URL asset解決、狭幅・広幅表示は外部状態を要する。自動Gateとは分け、担当者・証跡・実施時点をstatusへ記録するとよい。

## Genericity Assessment

V1はサーバーなしのVite Staticに限定され、Rootはdomain logicを持たない1画面App Shellである。`static-basic` と `daily-local-app` はコードを生成せず、仕様準備の質問・制約・AC候補だけを提供する。後者もtime zone、基準日、storage key、schema、統計を既定しないため、Poker固有設計や特定アプリ構造の強制はない。Vite Staticの適用条件と、backend・DB・auth・同期・秘密API keyが必要な場合の非適用条件も明確である。

## Deadline Alignment

Deadline First、Scope Before Code、No Product Decisions During Implementation、Reduce Scope Not Quality、Evidence-Based Evolutionの5原則は明記されている。24時間公開、人間作業3時間以内、機能を削ってもlint・test・build・独立review・公開確認を削らない方針も一貫する。標準搭載物は小さい。ただし派生Repositoryへのdeadline等の記録契約はB-01の解消が必要である。

## Template Initialization Assessment

初期化が機械的置換、Profile記録、Vite base設定、Pages雛形有効化、全Gateに限定され、製品機能を実装しない境界は適切である。workflowはTemplate複製時ではなく `$initialize-project` 時に有効化される。残存token、未知token、危険値、再実行も検査対象に含まれる。一方、入力・導出・置換mapping・記録・初期Commitの契約が仕様から一意に決まらず、B-01により実装可能とは判定できない。

## Skill Responsibility Assessment

`$initialize-project` はRepository初期化、`$prepare-mvp` はコードを変更しない製品仕様確定、`$review-mvp-spec` は正本を変更しない独立判定を担当する。Merge前コードreviewは `/review`、その他の限定作業はprompt templateであり、`/goal` や `/review` の再実装は要求されていない。循環もない。独立reviewを新しいsessionで行うため、同一成果物の自己承認を避ける設計も明示されている。

## GitHub Template Assessment

SourceのGit履歴、submodule、LFS、private package、secret、絶対pathを必要とせず、Templateから新しい履歴で複製する方針である。Active workflowをTemplateに置かず、初期化時に非Active雛形から生成する設計は、未初期化Shellの自動公開を防ぐ。通常project Pagesは `/<repository-name>/`、user/organization Pagesは `/` とする契約があり、Repository名変更へ追随可能である。React/DOM以外のproduction dependencyを持たないRootアプリ自身が全Gateを通す設計も妥当である。成立性の実証は実装後Gateであり、現Sessionでは未実施である。

## Placeholder Assessment

許可tokenは5種類に限定され、未知token拒否、空値・危険値・token形式値の拒否、説明用path allowlist、初期化前後の状態分離が要求される。同義tokenの明白な重複はない。しかし意味・入力制約・置換先の具体的mappingが正本に存在しないため、安全な実装と機械的期待結果が確定せず、B-01である。

## Acceptance Criteria Assessment

`npm ci`、lint、test、build、`template:validate`、`git diff --check` が必須で、Template状態と初期化後状態、複数名の一時複製、不正値、二回実行、Pages、秘密情報、個人情報、絶対pathを検査する。自動GateとGitHub UI・実URL・目視確認も区別されている。Session 1でnpm系Gateを実施しなかった判断はTemplate未実装のため妥当だが、成功扱いにはできない。B-01以外は機械検査または明確な人間確認へ落とせる。

## Security and Portability Assessment

`.codex/config.toml`、認証情報、token、API key、個人メール、Sourceの絶対path・履歴・author情報を除外する。特定ownerをRuntimeへ固定せず、許可されたGitHub owner用tokenで初期化し、標準GitHub Actions、hosted runner、public Repository、npm registry、GitHub Pagesの無償範囲だけを使う。sandbox無効化や特定PC固有状態をTemplate既定にする要求もない。

## Overengineering Assessment

Backend、DB、Auth、Next.js、PWA、CLI generator、自動計測、複数Agent orchestration、Workflow Engine、高度なE2E、Profileコード合成、将来向け抽象化はV1の非対象である。3 Skill、2文書Profile、薄いRoot Shell、7 prompt templateは責務分離に使われ、現時点で24時間MVPに対して明確な過剰とは判定しない。

## Implementation Readiness

- Ready to implement: NO
- Required action before implementation: B-01を仕様正本で解消し、再度独立仕様reviewを行って `APPROVED` を得る。

---

# Revision 1 Review

## Review Metadata

- Reviewed commit: `248bac9651961a7a1e0defe780e73daf35df4102`
- Previous review commit: `6a3df81`
- Original blocker: `B-01`（本RevisionでいうBLOCKER-01）— Template初期化契約が実装前に閉じていない
- Review date: 2026-08-03
- Review scope: `docs/template-spec.md`、`docs/template-acceptance-criteria.md`、`docs/extraction-plan.md`、`docs/status.md`、`docs/template-spec-review.md` の初回レビュー履歴、commit `248bac9651961a7a1e0defe780e73daf35df4102` の変更内容、commit `6a3df81` のBLOCKER-01、Repository rootの現在状態

## Verdict

APPROVED

## Executive Summary

BLOCKER-01は完全に解消された。必須・任意入力、GitHub `origin` からのRepository情報導出、slugとDeadlineの決定規則、5 Placeholderのファイル別置換範囲、固定制約の正本、構造的更新、初期化前提条件、失敗時挙動、2つのvalidation mode、初期化Commitと完了状態が仕様正本で一意に定義された。`$initialize-project` は製品判断、Profile固有実装、push、公開を行わず、`$prepare-mvp` および実装工程との責務境界も維持している。

修正後の4正本に、入力・導出・Placeholder・Profile・workflow path・Deadline・Commit条件・工程状態の直接矛盾はない。Template自身は有効なpackage nameを持ち、初期化時にpackageとlockfileを構造的に同期するため、初期化前後いずれかのnpm GateをPlaceholderが構造的に破壊する設計でもない。Backend、DB、Auth、generator、orchestrator、rollback/recovery engine等の新しい過剰設計は追加されていない。Template本体は未実装であるためnpm系Gateは実行せず、成功とも扱っていない。

## BLOCKER-01 Resolution

### Input Contract

RESOLVED。必須入力は `app_name`、`app_description`、`selected_profile`、任意入力は `deadline_at`、`app_slug` に確定した。表示文字列のtrim後の長さ、空値・改行または複数段落の拒否、Profileの列挙値、timezone付きISO 8601、Deadline範囲、slug正規表現、不正値を自動補正せず停止する規則が定義されている。

### Repository Derivation

RESOLVED。`github_owner` と `repository_name` はGitHub `origin` のHTTPSまたはSSH URLからのみ導出し、`.git` を除去する。origin不在、GitHub以外、解析不能、空値、複数解釈を拒否し、手入力上書きを許可しない。`nu-ma-elmas` は開発元の説明でありRuntime固定値ではなく、旧ownerへの依存もない。

### Slug Derivation

RESOLVED。明示 `app_slug` を優先し、未指定時だけ `repository_name` を同一の `^[a-z0-9]+(?:-[a-z0-9]+)*$` で検証する。不適合時は小文字化・記号除去・ハイフン変換をせず、明示入力を要求して停止する。package nameはslug、Project PagesのVite baseはRepository名を使うため、両値を分ける条件と責務が明確である。

### Placeholder Contract

RESOLVED。許可tokenは5件だけで、`README.md`、`index.html`、`src/App.tsx`、`docs/decision-log.md`、`docs/status.md` のファイル別mappingが定義された。packageとlockfileはPlaceholder置換対象にせず、説明・検査用allowlistとProject向け残存tokenを区別してinitialized modeで検査できる。

### Constraint Recording

RESOLVED。`initialized_at` とDeadline導出、`human_work_budget_hours = 3`、`max_monthly_fixed_cost_jpy = 0`、選択Profile、origin情報の記録先がdecision-logとstatusの役割に応じて確定した。固定値を入力で上書きせず、有料サービスやProfile固有機能を初期化時に選択・実装しない。

### Initialization Commit Contract

RESOLVED。変更前HEADを保持し、前提条件を変更前に検査し、全6検証の成功後だけ `chore: initialize project for <app_slug>` を1件作る。Commitは変更前HEADの直後で、push・公開・アプリ機能を含めない。SHAはstatusへ自己参照させずCommit後の最終報告に出し、完了状態は `INITIALIZED_AWAITING_MVP_SPEC`、mvp-specは `NOT_PREPARED` として機械検証可能である。

## Regression Verification

| Check | Result | Evidence |
|---|---|---|
| Working tree before review | PASS | `git status --short` は出力なし |
| Reviewed history and commit | PASS | HEADは `248bac9`、直前は初回レビュー `6a3df81`、その前は初回仕様 `1f001e4` |
| Revision scope | PASS | `git show --stat` は仕様正本4文書のみ、125 insertions / 33 deletions |
| Revision whitespace | PASS | `git diff --check 6a3df81..248bac9` は終了code 0 |
| Skill responsibility | PASS | 初期化はRepository初期化に限定し、製品判断、brainstorming解釈、MVP仕様、機能実装、push、公開を明示的に除外 |
| Required and optional inputs | PASS | 3必須入力と2任意入力、validation、default、停止条件を `template-spec.md` §9で確定 |
| Repository and slug derivation | PASS | GitHub origin 3形式、`.git` 除去、拒否条件、明示slug優先、無補正を定義 |
| Deadline and fixed constraints | PASS | initialized_at基準の24時間以内、timezone必須、3時間・0円固定、decision-log/status記録を定義 |
| Placeholder consistency | PASS | 5 tokenだけを許可し、正本間に異なるallowlistなし。Project向け5ファイルと説明用4ファイルを区別 |
| Structural package updates | PASS | Templateは有効なnameを持ち、初期化後はpackage nameをslugへ更新しnpm正規コマンドでlockfile同期 |
| Vite and Pages contract | PASS | baseは `/<repository_name>/`、Project Pagesのみ、User Pagesは停止。workflow template pathとActive pathが正本間で一致 |
| Decision, status, MVP state | PASS | 必須Decision、全Gate結果、`INITIALIZED_AWAITING_MVP_SPEC`、`NOT_PREPARED` を定義 |
| Profile behavior | PASS | 許可Profileは2件だけで、初期化時は名前の記録だけ。Profileコード合成なし |
| Preconditions and failure behavior | PASS | clean tree等を変更前検査し、失敗時は無変更・無Commit。途中失敗は完了扱いせず部分状態を報告 |
| Initialization sequence | PASS | 16段階を明示。可能なrollbackだけを求め、Transaction/Recovery engineは要求しない |
| Validation modes | PASS | template / initializedの対象、Placeholder、workflow、package、base、文書状態を判定可能 |
| Commit and completion | PASS | 全Gate後の単一Commit、固定message、親HEAD、clean tree、push禁止、SHA自己参照回避を定義 |
| Canonical-source consistency | PASS | 入力、対象ファイル、工程状態、Placeholder、Profile、workflow path、Deadline、Commit条件に直接矛盾なし |
| Overengineering regression | PASS | Backend、DB、Auth、Next.js、generator、engine、orchestrator、高度E2E、GitHub API管理を追加していない |
| Runtime owner portability | PASS | `nu-ma-elmas` は固定禁止の説明文脈だけ。`s-suganuma-milabo` とSource絶対pathの依存なし |
| npm-related Gates | NOT RUN — Template not implemented | 仕様専用Repositoryでpackage.jsonとTemplate本体がまだ存在せず、本Sessionの禁止事項でもある。PASS扱いしていない |

## Remaining Blockers

None

## Follow-ups

- F-01
  - Status: CONTINUES
  - Reason: `KEEP_AS_PATTERN` の表現改善は今回の初期化契約修正対象外であり、実装判断やV1開始を妨げない。
- F-02
  - Status: RESOLVED
  - Reason: 説明・検査用Placeholder allowlistが4 pathへ限定され、Project向け残存と未知tokenをinitialized modeで区別して検査する契約が確定した。
- F-03
  - Status: CONTINUES
  - Reason: GitHub UI、workflow dispatch、実URL asset解決、狭幅・広幅表示は実装後の外部・手動検証事項であり、仕様実装の開始を止めない。実装後にstatusへ証跡を残す必要がある。

## Implementation Readiness

- Ready to implement: YES
- Required action before implementation: None。仕様どおりTemplate V1を実装し、未実施のnpm系および実装後Gateを実際に成功させること。
