# Travel Day Runner — Retry 1 Implementation Steering

## 0. Purpose

このSteeringは、Travel Day Runner の DDL-SDD Stage 3 Retry 1 におけるClaude Code実装工程を制御する。

目的は、新しい仕様を考えることではない。

すでにRepository内で凍結されたMVP仕様を、Scopeを増やさず実装し、必須Quality Gateを通過させ、独立Code Reviewへ渡せる状態まで完成させることである。

---

# 1. Process override

現在Repository上ではRetry 1の独立MVP仕様レビューは `NOT_RUN`、`Ready to implement: NO` である。

しかし今回、人間利用者が明示的に以下を決定した。

> Retry 1では独立MVP仕様レビューより先にClaude CodeによるMVP実装を開始する。

これは仕様レビューをAPPROVED扱いするものではない。

以下を厳守する。

* Specification reviewをAPPROVEDへ変更しない
* `Ready to implement: YES` と偽装しない
* 過去のBLOCKED review artifactを書き換えない
* Attempt 1 FAILを書き換えない
* この順序変更を成功扱い・正規Template順序扱いしない
* 必要ならdecision-log/statusへ「human-authorized process deviation」として事実のみ記録する
* Product Specification自体は変更しない

このOverrideが許可するのは、**実装開始順序だけ**である。

Scope、Acceptance Criteria、Deadline、Quality Gateを変更する権限は与えない。

---

# 2. Retry metadata

* Project: Travel Day Runner
* Stage: DDL-SDD Stage 3
* Attempt 1: `FAIL`
* Retry: `Retry 1`
* Retry started: `2026-08-08T09:32:00+09:00`
* Formal deadline: `2026-08-09T09:32:00+09:00`
* Timezone: `Asia/Tokyo`
* Profile: `daily-local-app`
* Primary implementation agent: `claude-code`

Deadlineは延長禁止。

---

# 3. Authority order

判断材料の優先順位は以下。

1. `docs/mvp-spec.md`
2. Repository内Template / Profile / Quality Gate契約
3. `docs/implementation-plan.md`
4. `docs/decision-log.md`
5. `docs/status.md`
6. このSteering

このSteeringと `docs/mvp-spec.md` が競合した場合は、Product Behaviorについて `docs/mvp-spec.md` を優先する。

Obsidianは今回利用しない。

Obsidian接続問題を解決するために時間を使わない。

---

# 4. Scope freeze

MVP Scopeは完全に凍結する。

実装中に新しいProduct Decisionを行ってはならない。

「簡単だから」「便利だから」「すぐ作れるから」という理由でScopeを追加してはならない。

---

# 5. MVPに実装するもの

以下だけを実装する。

## Data

* 正式9項目Seed
* `Itinerary`
* `ItineraryItem`
* Zod validation

Data contractは `docs/mvp-spec.md` を正本とする。

主要shape:

```ts
type Itinerary = {
  id: string;
  title: string;
  date: string;
  items: ItineraryItem[];
};

type ItineraryItem = {
  id: string;
  startTime: string;
  endTime?: string;
  title: string;
  location: string;
  note: string;
  completed: boolean;
  critical: boolean;
  criticalTime?: string;
};
```

---

## IndexedDB

固定契約:

* DB name: `travel-day-runner`
* version: `1`
* object store: `itineraries`
* keyPath: `id`
* indexなし

初回のみSeed投入する。

対象Itineraryがすでに存在する場合、Seedで上書きしない。

Runtime source of truthはIndexedDB。

保存対象はMVPでは主にcompleted状態。

---

## Schedule order

予定順:

1. `startTime` 昇順
2. 同じ `startTime` の場合、永続化された `items` 配列index昇順

id、title、endTime等をtie-breakerにしない。

---

## NOW

NOWは、

* `startTime <= currentTime`
* `completed === false`

を満たす予定のうち、schedule orderで最初のもの。

時刻が進んでも未完了予定を自動skipしない。

---

## NEXT

NOWが存在する場合:

schedule order上でNOWより後にある未完了予定の最初。

NOWが存在しない旅行開始前:

schedule order上の最初の未完了予定。

NOWとNEXTが同じstartTimeでもよい。

---

## endTime

`endTime` は表示用途。

NOW/NEXT判定には使用しない。

endTimeを過ぎても自動completedにしない。

---

## Completion

状態:

`未完了 ⇄ 完了`

だけ。

完了操作後:

* IndexedDBへ保存
* NOW再計算
* NEXT再計算
* CRITICAL再計算

完了取消も可能。

---

## Critical

Critical deadline:

```ts
criticalTime ?? startTime
```

Active Critical:

* `critical === true`
* `completed === false`
* `currentTime >= criticalDeadline - 30 minutes`

複数Active Criticalが存在する場合、**全件表示する**。

表示順:

1. criticalDeadline昇順
2. 同deadlineならitems配列index昇順

deadline超過Criticalが、後続Criticalを隠してはならない。

completedになったCriticalだけActive対象から除外する。

---

## Critical states

31分前:

強調警告なし。

30分前:

警告開始。

1分前:

残り1分。

deadlineちょうど:

期限到達が明確に分かる。

deadline超過:

`○分超過`

を表示。

---

## Timezone

Runtime timezone:

`Asia/Tokyo`

Stored values:

* date: `YYYY-MM-DD`
* startTime: `HH:mm`
* endTime: `HH:mm`
* criticalTime: `HH:mm`

端末timezoneに依存して判定しない。

---

## `?now=` test hook

Human Verification用。

valid format:

```text
YYYY-MM-DDTHH:mm
```

例:

```text
?now=2026-08-09T16:17
```

Asia/Tokyo wall-clock timeとして解釈する。

以下を厳密にvalidationする。

* format
* real calendar date
* hour 00–23
* minute 00–59

以下はinvalid。

* `Z`
* `+09:00`
* seconds
* invalid date
* invalid hour
* invalid minute
* malformed string

invalidならErrorにせずreal current timeへfallbackする。

---

# 6. UI

MVPは1画面。

Primary viewportはスマートフォン。

情報優先順位:

1. CRITICAL
2. NOW
3. NEXT
4. Timeline

最低限以下を表示する。

* Trip title
* Date
* Active Critical
* NOW
* NEXT
* Timeline
* completed状態
* completion / undo操作
* Loading
* Read failure
* All complete

スマートフォンで横スクロールを発生させない。

Critical / NOW / NEXTは色だけで区別しない。

semantic labelを持つ。

操作要素にはbutton等のsemantic HTMLを使用する。

---

# 7. Error behavior

## Read failure

IndexedDB read、Seed validation、record validation等に失敗した場合:

```text
旅程を読み込めませんでした。
```

と再読み込み操作を表示する。

以下は禁止。

* DB自動削除
* Seedによる既存データ上書き
* 推測修復
* successとして見せる

## Write failure

completed状態の保存に失敗した場合:

* 成功したように表示しない
* user-visible errorを表示
* persistence failureを隠さない

---

# 8. Explicit exclusions

以下は絶対に実装しない。

* 予定編集
* startTime編集
* endTime編集
* title編集
* location編集
* note編集
* Modal
* Bottom Sheet
* Save / Cancel edit flow
* Google Maps
* note折りたたみ
* note展開UI
* Figma
* Obsidian連携
* GPS
* AI
* Backend
* Server DB
* User authentication
* 複数ユーザー
* 新規予定追加
* 予定削除
* 並び替えUI
* 複数旅行
* 複数日
* Push notification
* Background notification
* 写真
* share
* history analytics
* reset UI
* IndexedDB migration v2
* 自動schedule調整

Scope外機能が必要に見えたら実装せず報告する。

---

# 9. Dependency policy

新規production dependencyとして許可されているのはZodのみ。

Zod追加時:

* 実際にinstallされたversionを確認
* `docs/decision-log.md` の既存契約に従い記録

Zod以外のproduction dependencyは追加禁止。

既存ライブラリで実装する。

---

# 10. Implementation strategy

UIから作り始めない。

以下の順に進める。

## Milestone 1 — Domain / Time

最初にpure logicを完成させる。

対象:

* Seed schema
* Zod schemas
* schedule order
* JST time conversion
* strict `?now=` parser
* NOW selector
* NEXT selector
* delay calculation
* criticalDeadline
* active Critical selector
* Critical ordering
* boundary conditions

このMilestoneではDOM/UIに依存させない。

必要なunit testを同時に作成する。

完了時:

```bash
npm run test
```

を実行。

---

## Milestone 2 — Persistence

対象:

* IndexedDB open
* DB version 1
* itineraries store
* initial Seed
* existing Seed non-overwrite
* read validation
* completed write
* completion undo persistence
* read error
* write error

できるだけstorage accessを明確なboundaryに閉じ込める。

完了時:

```bash
npm run test
```

を実行。

---

## Milestone 3 — Application UI

対象:

* loading
* trip title/date
* Critical section
* NOW
* NEXT
* Timeline
* completion
* completion undo
* all complete
* error state
* smartphone responsive layout

UIはSmallest Complete Experienceを優先する。

視覚的な作り込みは行わない。

完了時:

```bash
npm run test
```

を実行。

---

## Milestone 4 — Acceptance / Regression

`docs/mvp-spec.md` のAC-01〜AC-26を1件ずつ確認する。

既存ACの意味を実装都合で変更してはならない。

不足testがあれば追加する。

Scope外挙動をtestする必要はない。

---

# 11. Mandatory quality gates

実装完成後、Repositoryの正式Gateを確認したうえで最低限以下を実行する。

```bash
npm ci
npm run lint
npm run test
npm run build
git diff --check
```

stagingを行うWorkflowの場合は、stage後:

```bash
git diff --cached --check
```

も実行する。

存在しない:

```text
npm run validate
```

は使用しない。

initialized validatorもこの工程では使用しない。

失敗したGateを削除・skip・無効化してPASSにしてはならない。

---

# 12. Testing priorities

最低限以下を自動testで守る。

* Seed 9件
* unique ids
* Seed non-overwrite
* Before trip
* NOW
* NEXT
* same startTime ordering
* delayed incomplete
* endTime does not auto-complete
* Critical 31 minutes before
* Critical 30 minutes before
* Critical 1 minute before
* exact deadline
* overdue
* item-009 uses 20:00 criticalTime
* multiple active Critical
* same Critical deadline ordering
* completed Critical removal
* completion
* completion undo
* completion persistence
* valid `?now=`
* invalid `?now=`
* read failure
* write failure
* all complete

Test名はRepository既存規約へ合わせる。

---

# 13. Publication boundary

このGoalでは原則として、**アプリ実装＋Quality Gate＋独立Code Reviewへ渡せる状態**までを目的とする。

以下を自己完了しない。

* independent Code Review
* AgentShield
* final security approval
* GitHub Pages final publication approval
* production smartphone Human Verification

Template上、実装Goal自身がDeploy準備まで行うことが明示されている場合はその契約に従うが、自己APPROVEDしてはならない。

---

# 14. Deadline safety

各Milestone開始時に残時間を確認する。

Formal deadline:

`2026-08-09T09:32:00+09:00`

残時間で、

* implementation
* mandatory gates
* independent Code Review
* AgentShield
* GitHub Pages publication
* production smartphone Human Verification

を完遂できないことが明白になった場合:

* deadlineを延長しない
* Gateを削らない
* Qualityを下げない
* Scope外shortcutを入れない

Retry 1 FAIL条件として報告する。

---

# 15. No speculative product decisions

実装中に仕様不明点が出た場合:

既存Documentから解決できるか確認する。

解決不能でProduct Decisionが必要なら、勝手に決めない。

以下を報告して停止する。

```text
PRODUCT_DECISION_REQUIRED
```

ただし純粋な内部実装詳細で、外部挙動・Scope・Acceptance Criteriaを変えないものは通常のengineering judgmentで決定してよい。

---

# 16. Documentation updates

実装結果に応じ、Templateで要求される範囲のみ正式Documentを同期する。

Product Specificationの意味は変更しない。

記録対象例:

* actual Zod version
* implementation progress
* Gate evidence
* unresolved implementation blockers
* process deviation: implementation started before Retry 1 independent spec review

Attempt 1の履歴を変更しない。

---

# 17. Definition of implementation done

このGoalのImplementation Doneは以下。

* MVP Scope実装済み
* AC-01〜AC-26に対応
* Scope外機能なし
* lint PASS
* test PASS
* build PASS
* diff checks PASS
* unresolved implementation blocker 0
* independent Code Reviewへ渡せる状態

これはRelease Doneではない。

---

# 18. Final report

Goal終了時、以下を必ず報告する。

1. Result

   * `IMPLEMENTATION_COMPLETE`
   * `BLOCKED`
   * `RETRY_FAIL`
     のいずれか

2. 実装した機能

3. 変更ファイル

4. AC-01〜AC-26の結果

5. Test件数

6. Quality Gates

   * npm ci
   * lint
   * test
   * build
   * git diff --check
   * git diff --cached --check（該当時）

7. Zodの実際のversion

8. Scope外機能を追加していないこと

9. unresolved implementation blockers

10. Formal deadlineまでの残工程

11. Ready for independent Code Review

    * YES / NO

12. Process deviation

    * Retry 1 independent specification reviewより先に、人間の明示的指示で実装を開始したこと

Implementation完了後、独立Code Reviewやreleaseを自己承認せず停止する。
