# MVP Specification

Status: `MVP_SPEC_APPROVED`

Attempt 1 specification reviews: `BLOCKED`（履歴として維持）。Retry 1 specification review: `APPROVED`（`docs/mvp-spec-review-3.md`、reviewed at `2026-08-08T12:46:57+09:00`、BLOCKER 0件、FOLLOW_UP 1件）。Ready to implement: `YES`。

## Outcome and constraints

### User

個人利用者。2026年8月9日の秩父聖地巡礼で、自分自身がスマートフォンから使用する。

### Problem and product goal

旅行計画自体はGoogle Docsとして作成済みだが、旅行中に長いDocumentを読みながら、今・次の行動、遅延、絶対期限を判断する負荷が高い。Travel Day Runnerは旅行計画を作成せず、既存の1日旅行計画を当日迷わず実行するリアルタイム行動支援Webアプリとする。

スマートフォンで `NOW`、`NEXT`、`CRITICAL` を確認するだけで、「今何をすればよいか」を数秒以内に判断できることをProduct goalとする。

### DDL-SDD第3段階としての目的

本MVPはDeadline-Driven Lightweight SDDによる3回目の0→1開発検証でもある。Poker Decision Trainer（学習・判断支援）、Cantina Bianca（記録・コレクション）に続き、Travel Day Runner（リアルタイム行動支援）という異なるジャンルでも短期間のMVP開発を再現できるか確認する。この副次目的は製品ScopeやMVP完成条件を拡張しない。

### Stage 3 attempt history and Retry purpose

- Stage 3 Attempt 1: `FAIL`。正式Deadline `2026-08-08T10:47:12+09:00` は変更・延長せず、仕様準備と独立レビュー後に、実装、全Mandatory Gate、独立Code Review、AgentShield、GitHub Pages publication、Production smartphone Human Verificationまでを期限内に完走できる時間を確保できなかったため失敗として確定する。
- Attempt 1の初回review `BLOCKED`、blocker解消、deadline不足によるreview `BLOCKED`、scope縮小、再review `BLOCKED`、Attempt 1 `FAIL` は履歴として保持し、review artifactを変更・削除・上書きしない。
- Stage 3 Retry 1: `IN_PROGRESS`。Attempt 1とは独立した新しい24時間の実験枠であり、Attempt 1の結果を遡及して変更しない。
- Retry検証目的: 一度`PREPARED`まで到達し、独立レビューで仕様上の実質的な曖昧さを解消した縮小済みMVP仕様を再利用した場合、Deadline-Driven Lightweight SDDで24時間以内に実装、Mandatory Gates、独立レビュー、security gate、publication、Production smartphone Human Verificationまで完走できるかを検証する。
- 最終結果は `Stage 3 Attempt 1: FAIL` と `Stage 3 Retry 1: PASS / FAIL` を分離して記録する。

### Deadline

- Retry開始時刻: `2026-08-08T09:32:00+09:00`
- Retry正式Deadline: `2026-08-09T09:32:00+09:00`
- Timezone: `Asia/Tokyo`
- 本番公開、必須Quality Gate、Human VerificationまでをRetry正式Deadline以前に完了する。
- Initialization Decisionsの `deadline_at` とAttempt 1正式Deadline `2026-08-08T10:47:12+09:00` は履歴値として変更しない。Retry正式Deadlineはその延長ではない。
- 旧表現 `2026-08-08 10:50 JST` は破棄済みであり使用しない。

### Smallest complete experience

利用者がスマートフォンで本番URLを開くと、現在時刻とcompleted状態からCRITICAL、NOW、NEXTが表示される。利用者はNOWを実行し、`完了` を押す。completed状態がIndexedDBへ保存され、NOW/NEXTが再計算される。ページを再読み込みしてもcompleted状態が保持される。これだけをMVPのSmallest Complete Experienceとする。

### Fixed cost, Profile, and implementation agent

- MVPの追加固定費は0円。有料API、有料DB、有料地図API、独自Backend Hostingを導入しない。
- PublicationにはGitHub Pagesを使用する。
- Selected Profile: `daily-local-app`。単一利用者、ローカルデータ中心、AI・Backend・認証不要の旅行当日アプリであるため適合する。
- Primary implementation agent: `claude-code`。

## Scope

### Required capabilities

- **One-day timeline:** 1日分をschedule order（`startTime` 昇順、同一なら現在永続化されている `items` 配列index昇順）で表示する。
- **NOW:** `startTime <= currentTime` かつ未完了の予定のうち、schedule orderで最初の予定を表示する。
- **NEXT:** NOWがある場合、schedule order上でNOWより後にある未完了予定のうち最初の予定を表示する。同一 `startTime` のNOW/NEXTを許可する。
- **Before trip:** NOWはなく、schedule orderで最初の未完了予定をNEXTにし、開始までの残り時間を表示可能とする。
- **All complete:** 通常のNOW/NEXTに代えて `TODAY COMPLETE` と `すべての予定が完了しました` 等の完了状態を表示する。
- **Delay:** NOWの開始時刻を過ぎた時間を分単位で表示するが、後続予定を自動変更しない。
- **Completion:** 状態は未完了と完了だけで、`未完了 ⇄ 完了` を許可し、変更のたびにIndexedDBへ永続化してNOW/NEXT/CRITICALを再計算する。
- **Critical:** `criticalTime ?? startTime` を判定時刻とし、NOW/NEXTとは独立評価する。30分前ちょうどからactiveとし、Active CriticalはすべてCRITICAL領域へdeadline昇順、同deadlineなら現在の `items` 配列index昇順で表示する。CriticalはNOWを強制変更しない。
- **Time simulation:** Human Verification用に厳密な `?now=YYYY-MM-DDTHH:mm` を受理する。一般ユーザー向け時刻変更UIは作らない。
- **Persistence:** 初回SeedとRuntimeデータをIndexedDBへ保存し、Seed後はIndexedDBを正本とする。
- **Responsive UI:** スマートフォンをPrimary viewportとし、横スクロールを発生させない。
- **Publication:** GitHub Pagesへ公開する。

### Explicit exclusions

予定編集、編集Modal / Bottom Sheet、`startTime` / `endTime` / `title` / `location` / `note` 編集、保存 / キャンセル、編集内容のIndexedDB永続化、Google Maps外部起動、noteの折りたたみ / 展開UI、編集によって同じ`startTime`が生じるケース、Figma作成、Obsidian Read / Use / Write-back検証、実旅行Real-world VerificationはPost-MVPへ移す。

また、Googleログイン、Google OAuth、Drive/Docs API、RuntimeでのGoogle Docs取得、自動Docs-to-JSON変換、AI旅行計画生成・Document解析・AI API、Maps API、アプリ内地図、GPS、Navigation/経路検索、渋滞情報、所要時間自動算出、後続時刻自動調整、Push/Background通知、Backend、PostgreSQLその他Server DB、認証・アカウント・複数ユーザー、新規予定追加、予定削除、Drag & Drop並び替え、複数旅行・複数日、写真保存/Upload、共有、履歴分析、Skip/Cancel状態、完了日時履歴、Audit log、IndexedDB reset UI、高度なcorruption recovery、schema migration v2以降、VercelをMVPから除外する。

除外項目が必要になった場合は追加せずStop Conditionとして扱う。

### Screens and states

- 基本1画面とし、ページ遷移を増やさない。
- 情報順序は旅行タイトル、日付、CRITICAL、NOW、NEXT、Timeline。
- 必須状態はBefore trip、Normal progress、Delayed、Critical within 30 minutes、Critical exact time、Critical overdue、All complete、Loading、Read failure、Completion-save failure。

### Primary flow

1. GitHub Pagesの本番URLをスマートフォンで開く。
2. IndexedDBをopenし、対象Itineraryの有無を確認する。
3. 対象がなければ同梱Seedを検証し、成功時だけ投入する。既存recordがあればSeedを使わずIndexedDBから読む。
4. 通常は実際の現在Instantを取得し、validな `?now=` がある場合だけtest timeを使う。
5. 時刻をAsia/Tokyoへ正規化し、NOW、NEXT、Criticalを独立算出する。
6. NOWを実行し、行動終了後に `完了` を押す。
7. completed状態をIndexedDBへ保存してNOW/NEXT/Criticalを再計算する。
8. 再読み込み後もcompleted状態が保持されることを確認する。

## Data and persistence

### Source of truth

旅行計画の原資料はGoogle Docs `https://docs.google.com/document/d/1LD8R5HHhHP52ikJd5wzm-pcr8JB5_DxHialGKGSXxmY/edit?tab=t.0`（`8月9日 秩父聖地巡礼ルート`）である。ただしRuntime dependencyまたはRuntime source of truthにはしない。

データフローは `Google Docs → 開発時に1回だけJSON化 → Repository内Seed JSON → 初回起動時のみIndexedDB → 以後IndexedDB` とする。下記 `itinerary.json` が承認済みMVP Seedであり、対象recordが存在しない場合だけ使用する。

### IndexedDB contract

- DB name: `travel-day-runner`
- DB version: `1`
- Object store: `itineraries`
- `keyPath`: `id`
- Indexes: 作成しない
- Record granularity: 1つの完全な `Itinerary` aggregateを1 recordとして保存する
- Runtime source of truth: 現在のbrowser/deviceのIndexedDB
- Browser dataを削除すると変更は失われる。Backupと端末間同期はない。
- Itinerary ID単位でSeed投入を冪等にする。再起動は既存recordを重複・上書きせず、item更新も同一aggregateを書き戻して論理itemを重複させない。
- 履歴・分析aggregateはMVPにないため、Profileの履歴metricとzero-history表示は非該当。完了summaryはAll complete状態だけとする。

```ts
type Itinerary = {
  id: string
  title: string
  date: string
  items: ItineraryItem[]
}

type ItineraryItem = {
  id: string
  startTime: string
  endTime?: string
  title: string
  location: string
  note: string
  completed: boolean
  critical: boolean
  criticalTime?: string
}
```

### Initial Seed（正式9項目）

```json
{
  "id": "chichibu-2026-08-09",
  "title": "8月9日 秩父聖地巡礼ルート",
  "date": "2026-08-09",
  "items": [
    {
      "id": "item-001",
      "startTime": "10:00",
      "endTime": "10:15",
      "title": "レンタカー受取",
      "location": "北戸田駅前店",
      "note": "車両説明・傷確認・スマホ接続を行う。10:15までに出発する。",
      "completed": false,
      "critical": false
    },
    {
      "id": "item-002",
      "startTime": "12:00",
      "title": "長瀞到着",
      "location": "長瀞駅",
      "note": "長瀞駅周辺の有料駐車場を利用する。最初に長瀞町観光案内所で公式「舞台探訪マップ」を入手する。",
      "completed": false,
      "critical": false
    },
    {
      "id": "item-003",
      "startTime": "12:10",
      "endTime": "13:25",
      "title": "長瀞駅〜岩畳の撮影",
      "location": "長瀞駅",
      "note": "第2話の主要カットを回収する。必撮：長瀞駅駅舎・駅名看板、駅前通り〜踏切、岩畳通り入口、岩畳出入口、船着場方向。余裕があれば豆の大沢屋前→とよしま商店→見晴、岩畳の小橋付近も撮影する。時間が押した場合は店舗前の細かいカットを減らす。線路内や立入禁止区域には入らない。",
      "completed": false,
      "critical": false
    },
    {
      "id": "item-004",
      "startTime": "13:25",
      "endTime": "13:50",
      "title": "短い昼食・休憩",
      "location": "長瀞",
      "note": "撮影を優先する。混雑している場合はテイクアウトへ切り替える。",
      "completed": false,
      "critical": false
    },
    {
      "id": "item-005",
      "startTime": "14:20",
      "endTime": "15:10",
      "title": "秩父神社・番場通り",
      "location": "秩父神社",
      "note": "第2話の撮影地点を回る。必撮：秩父神社境内の観光看板、秩父神社前交差点。余裕があれば番場通り、秩父あさひや周辺も撮影する。神社前・番場通りは徒歩でまとめて回る。参拝者・歩行者・店舗営業を優先する。",
      "completed": false,
      "critical": false
    },
    {
      "id": "item-006",
      "startTime": "15:20",
      "endTime": "15:40",
      "title": "西武秩父駅前",
      "location": "西武秩父駅",
      "note": "アニメ登場地点は秩父鉄道の秩父駅ではなく西武秩父駅。駅舎正面と駅前広場を撮影する。長瀞で舞台探訪マップを入手できなかった場合は秩父観光情報館を予備とする。ここは短時間で済ませ、羊山公園の時間を削らない。30分程度遅れている場合は10分へ短縮、45分以上遅れている場合は省略して羊山公園へ向かう。",
      "completed": false,
      "critical": false
    },
    {
      "id": "item-007",
      "startTime": "15:50",
      "endTime": "16:40",
      "title": "羊山公園・芝桜の丘",
      "location": "羊山公園 芝桜の丘",
      "note": "第1話冒頭の主舞台。最重要は芝桜エリア正面通路＋武甲山。余裕があれば先輩たちが座るベンチ付近、入口付近のぼたん背景カット、マルシェ・野球場ベンチ付近も確認する。8月は芝桜がないため、地形・通路・武甲山の重なりを優先する。16:40で撮影終了する。",
      "completed": false,
      "critical": false
    },
    {
      "id": "item-008",
      "startTime": "16:45",
      "title": "羊山公園を必ず出発",
      "location": "羊山公園",
      "note": "途中でも撮影を切り上げて北戸田へ出発する。日曜夕方の渋滞バッファを確保する。寄り道・夕食・給油探しで時間を使わない。",
      "completed": false,
      "critical": true
    },
    {
      "id": "item-009",
      "startTime": "19:15",
      "endTime": "19:30",
      "title": "レンタカー返却",
      "location": "北戸田駅前店",
      "note": "19:15〜19:30の返却を目標とする。給油条件を確認する。店舗の絶対返却期限は20:00。",
      "completed": false,
      "critical": true,
      "criticalTime": "20:00"
    }
  ]
}
```

20:00を独立した10件目の擬似予定にしてはならない。返却済みでも期限だけが未完了予定としてTimelineに残る不自然な状態を避けるため、item-009の `criticalTime` として表現する。item-008は16:45、item-009は20:00にCritical評価するが、item-009のNOW/NEXT用時刻は19:15のままである。

### Initial persistence behavior

初回起動ではDB `travel-day-runner` version 1をopenし、新規DBなら `itineraries` storeを作る。`chichibu-2026-08-09` が存在しない場合だけSeedをZodで検証し、成功後に保存する。2回目以降はIndexedDBを直接読み、Seedでcompleted状態を戻さない。

Seedと全IndexedDB read結果をZodで検証する。Zodは独立仕様レビューAPPROVED後の実装工程でproduction dependencyとして追加し、このDocument同期ではinstallしない。

### Persistence failure

IndexedDB read failure、object store欠落、unsupported schema/version、Zod validation failure、不正record、Seed validation failureでは推測修正、自動DB削除、自動Seed上書きを行わない。`旅程を読み込めませんでした。` とkeyboard操作可能な `再読み込み` を表示する。保存失敗を成功に見せない。自動repair、reset、migration、recovery wizardは実装せず、version 2以上は将来の仕様変更後に設計する。

### Time and timezone contract

- 正本timezoneは `Asia/Tokyo`。
- `date` は厳密な `YYYY-MM-DD`、`startTime`、`endTime`、`criticalTime` は厳密な `HH:mm` のJST wall-clock time。
- 比較時は `itinerary.date + time` をAsia/Tokyo（UTC+09:00）の絶対時刻へ正規化し、端末timezoneに依存しない。
- 通常利用では現在Instantを取得してAsia/Tokyoとして判定・表示する。
- 旅行日は2026-08-09 00:00から23:59:59.999 JSTまで。日付後も未完了の最古予定はNOWに残る。

### `?now=` contract

Human Verification用test hookは、完全一致する実在日時 `YYYY-MM-DDTHH:mm` だけをAsia/Tokyo wall-clock timeとして受理する。hourは00〜23、minuteは00〜59。`Z`、offset、seconds、不正日付・時分、部分一致はinvalidとし、Errorにせずqueryを無視してreal current timeへfallbackする。

### NOW, NEXT, endTime, and Critical contracts

- `schedule order` は `startTime` 昇順とし、`startTime` が同一なら現在永続化されている `items` 配列内のindex昇順をtie-breakerとする。`endTime`、title、idその他の値はtie-breakerに使わない。新しい `order` / `sortOrder` フィールドと予定並び替え機能は追加しない。
- Seedまたは将来の承認済みデータに複数の同一`startTime`予定が存在する場合も、現在永続化されている`items`配列index昇順をtie-breakerに使う。MVPでは編集による同一時刻生成を扱わない。
- NOWは `startTime <= currentTime && completed === false` の予定のうちschedule orderで最初のもの。時刻経過だけで次へ自動移動しない。
- NOWがある場合、NEXTはschedule order上でNOWより後にある未完了予定のうち最初のもの。同一 `startTime` の予定がNOWとNEXTになることを許可する。
- NOWがない旅行開始前は、schedule orderで最初の未完了予定をNEXTにする。
- 全予定完了時は通常NOW/NEXTの代わりに完了状態を表示する。
- `endTime` は表示専用でNOW/NEXT判定に使わず、終了時刻後も自動完了しない。終了超過時間は表示可能とする。
- `criticalDeadline = criticalTime ?? startTime` とする。`criticalTime` はNOW/NEXTに使わない。
- Active Criticalは `critical === true && completed === false && currentTime >= criticalDeadline - 30 minutes` を満たす予定とする。
- CRITICAL領域にはActive Criticalを1件に絞らず、すべて表示する。表示順は `criticalDeadline` 昇順、同deadlineなら現在の `items` 配列index昇順とし、新しいCritical priorityフィールドは追加しない。過去Criticalが未完了かつoverdueでも、後続のActive Criticalを隠さない。
- deadline前は `あと○分`、deadlineちょうどは期限時刻に到達したことが明確に分かる表示、deadline超過後は `○分超過` と表示する。
- Critical予定を完了すると、その予定だけが即座にActive Critical対象外となりCRITICAL領域から消える。CriticalはNOW/NEXTと独立評価し、NOW/NEXTを置換または強制変更しない。
- Critical時刻まで31分以上はActive Criticalではなく、30分前ちょうどからactiveになる。

## Experience quality

### Information priority and semantics

スマートフォンでの優先順位は `CRITICAL → NOW → NEXT → Timeline → Detail`。Timeline全体を読まずに今の行動を理解できる構造とする。適切なheading hierarchyと明示的なlabel/textを使い、NOW/NEXT/CRITICAL、完了、遅延を色だけで区別しない。

### Controls and responsive behavior

操作にはsemantic HTMLを使い、clickable divだけでbutton actionを作らない。完了、未完了へ戻す、再読み込みをkeyboard accessibleにする。

Primary viewportはスマートフォン。横スクロールを禁止し、tap targetを押しやすい大きさにする。Desktopでも利用不能にはしない。

### User-visible errors

読込失敗は `旅程を読み込めませんでした。` と `再読み込み` を表示する。completed状態の保存失敗を成功に見せない。invalid `?now=` はError画面にせずreal timeへfallbackする。

## Publication

- 正式Publication: GitHub Pages
- Base path / primary route: `/travel-day-runner/`
- Expected production URL: `https://nu-ma-elmas.github.io/travel-day-runner/`
- Vercelは使用しない。
- Retry正式Deadline前にPages SourceをGitHub Actionsへ設定してdeployし、本番HTML/JS/CSS、base path、主要動線を確認する。

### Human Verification

本番GitHub Pagesを実スマートフォンで開き、旅行開始前、通常NOW/NEXT、遅延未完了、Critical 30分前、Critical超過、複数Active Critical、item-009の20:00 Critical、完了、完了取消、completed状態のreload persistence、valid/invalid `?now=`、all complete、横スクロールなし、数秒以内の行動判断を確認する。すべてPASSでMVP Human Verification成功とする。

### Real-world Verification boundary

2026年8月9日の実旅行は `Post-MVP Real-world Verification` とし、MVP完成条件にもrelease blockerにも含めない。実旅行日までMVP完成判定を保留しない。

## Acceptance criteria

| ID | Observable result | Automated test / command / explicit manual check |
|---|---|---|
| AC-01 | Mandatory Quality Gates、独立仕様レビュー、独立Code Review、公開前AgentShield 1回、Production公開確認がすべて成功し、BLOCKERが0件である。 | `npm ci`、`npm run lint`、`npm run test`、`npm run build`、`git diff --check`、stage後の`git diff --cached --check`、各独立review artifact、AgentShield結果、Production verification記録。initialized validatorと存在しない `npm run validate` は使用しない。 |
| AC-02 | 対象旅程がない場合だけ正式9項目Seedを投入し、既存recordを上書きしない。 | Automated persistence initialization/idempotency test。 |
| AC-03 | `?now=2026-08-09T09:00` でNOWなし、NEXTは10:00レンタカー受取。 | Automated test + production manual check。 |
| AC-04 | 開始済み未完了の最古予定がNOW、その後の最初の未完了予定がNEXT。 | Unit test + representative manual check。 |
| AC-05 | 未完了予定を自動skipせず遅延時間を表示する。 | Unit/component test + `?now=` manual check。 |
| AC-06 | Criticalの31分前は強調警告しない。 | Boundary unit test。 |
| AC-07 | Criticalの30分前ちょうどに警告を開始する。 | Boundary unit test。 |
| AC-08 | Criticalの1分前に警告と残り1分を表示する。 | Boundary unit test。 |
| AC-09 | Critical時刻ちょうどを期限到達として明確に表示する。 | Boundary unit test。 |
| AC-10 | `?now=2026-08-09T16:50` でitem-008を5分超過表示し、別予定がNOWでも消えない。 | Unit test + production manual check。 |
| AC-11 | item-009のCritical判定は19:15ではなく20:00。 | Unit test。 |
| AC-12 | 未完了から完了にでき、NOW/NEXTを再計算する。 | Component/integration test + manual check。 |
| AC-13 | 完了から未完了へ戻せ、NOW/NEXTを再計算する。 | Component/integration test。 |
| AC-14 | completion/undo後のcompleted状態をreload後も保持する。 | Automated persistence test + production explicit reload check。 |
| AC-15 | validな `?now=2026-08-09T16:17` をAsia/Tokyo wall-clockとして使う。 | Unit/integration test。 |
| AC-16 | 不正日付・hour・minute、suffix、seconds、malformed形式で壊れずreal current timeへfallbackする。 | Parameterized automated test。 |
| AC-17 | read/validation failureで指定ErrorとReloadを表示し、既存DBを自動削除・上書きしない。 | Failure-mock component/repository integration test。 |
| AC-18 | 全項目completedなら通常NOW/NEXTでなく完了状態を表示する。 | Unit/component test。 |
| AC-19 | 本番スマートフォンでCRITICAL/NOW/NEXTを即座に理解し、数秒以内に今の行動を判断でき、主要操作が可能で横スクロールしない。 | Explicit Human Verification on real smartphone。 |
| AC-20 | `https://nu-ma-elmas.github.io/travel-day-runner/` でbase pathやasset failureなく利用できる。 | Production smoke check + smartphone manual confirmation。 |
| AC-21 | Seedまたはfixtureに2件以上の未完了予定が同じ `startTime` で存在する場合、現在の `items` 配列index昇順でNOW/NEXTが決まり、NOWとNEXTが同時刻でもよい。 | Parameterized selector unit test。 |
| AC-22 | 同じ `startTime` を持つ先頭のNOWを完了すると、`items` 配列上で次の同時刻未完了予定が即座にNOWになる。 | Selector unit test + completion component/integration test。 |
| AC-23 | 2件のCriticalが同時にactiveなら両方をCRITICAL領域に表示し、`criticalDeadline` 昇順に並べる。過去Criticalがoverdueでも後続Active Criticalを隠さない。 | Selector/component test using overdue item-008 and active item-009。 |
| AC-24 | 複数Active Criticalのdeadlineが同一なら、現在の `items` 配列index昇順で表示する。 | Selector/component unit test。 |
| AC-25 | 複数Active Criticalの一方をcompletedにすると、その予定だけが即座にCRITICAL領域から消え、他方は表示され続ける。 | Completion component/integration test。 |
| AC-26 | completion/undoのIndexedDB write failureを成功として表示せず、再読み込み後の永続状態と画面表示を矛盾させない。 | Failure-mock repository/component integration test。 |

全ACのPASSがMVP完成条件である。実旅行での評価は含めない。

## Conditional reviews

- Attempt 1の独立仕様レビュー `docs/mvp-spec-review.md` と `docs/mvp-spec-review-2.md` は `BLOCKED` のまま履歴として保持する。Retry 1のcurrent reviewは、別セッションの `$review-mvp-spec` が新規artifact `docs/mvp-spec-review-3.md` に `APPROVED` かつ `Ready to implement: YES`（BLOCKER 0件、FOLLOW_UP 1件）を記録済みである。ただし実装は、Decision MVP-013のhuman-authorized process deviationにより、この独立仕様レビューより先に開始された。この順序逸脱は正規Template順序として扱わず、最終報告まで保持する。
- APPROVED後は `実装 → Mandatory Quality Gates → 独立Code Review → AgentShield 1回 → GitHub Pages → Production smartphone Human Verification` の順で進める。Figmaは実装前必須工程にもrelease requirementにも含めず、`docs/quality-gates.md`のGoal 1にあるFigma比較は本Projectでは対象artifactがないため非該当とする。他のGateはすべて維持する。
- lint/test/build/diffを含むMandatory Quality Gates、全必須AC、Production、smartphone Human Verificationの失敗はrelease blocker。
- Baseline accessibility、responsive behavior、data integrity、dependency/securityを独立Code Reviewで確認する。別の専門Reviewは不要。

### Post-MVP verification work

Figma作成、Obsidian Read / Use / Write-back検証、実旅行Real-world VerificationはすべてMVP完了後へ延期し、DDL-SDD第3段階MVPのrelease blockerにしない。

## Stop conditions

次の場合はScopeを変えず停止して仕様へ戻す: NOW/NEXT/Critical定義の変更、`criticalTime ?? startTime` での要件不足、Post-MVP機能のMVP再追加、Google Docs Runtime取得、OAuth、Backend、Server DB、Maps API、GPS、予定追加/削除、複数旅行/複数日、新規有料サービス、固定費0円違反、GitHub Pages公開不能、`daily-local-app` 契約との矛盾、Seedと原資料の重大矛盾、Human Verificationのための情報構造再設計、IndexedDB version 2以上またはmigrationの必要。

Retry 1の新しい独立仕様レビュー時点で、残時間が実装と全Mandatory Gateの完走に不足すると判断された場合、Retry正式Deadlineを延長せず、Stage 3 Retry 1を`FAIL`として記録して停止する。Attempt 1の`FAIL`は変更しない。

## Unresolved blockers

承認済み判断束に未解決のproduct/specification blockerは0件。Attempt 1のレビュー結果は `BLOCKED` のまま履歴として維持する。Retry 1のcurrent reviewは `docs/mvp-spec-review-3.md` で `APPROVED` / `Ready to implement: YES` であり、specification blockerは0件である。次の必須Gateは別セッションの独立Merge Readiness Reviewであり、その最新結果は `BLOCKED` である（`docs/status.md` を参照）。AgentShieldと公開はそのReviewが `APPROVED` になるまで実施しない。
