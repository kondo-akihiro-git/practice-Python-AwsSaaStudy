# データ設計・コンテンツ作成規約

学習コンテンツはすべて `content/` 配下の JSON で管理する。HTML に埋め込まない。
各 `content/<種別>/*.json` は **オブジェクトの配列** であり、サーバーが種別ごとに結合して配信する。
ID 計画は `content/exam/plan.json`（作成すべき ID の一覧）、試験ガイドは `content/exam/exam_guide.json`。

## 共通ルール

- ID は `plan.json` の ID をそのまま使う（`svc-` サービス / `les-` 教材 / `trm-` 用語 / `cmp-` 比較 / `arc-` 構成 / `q-` 問題）。
- 関連 ID（`related_*`）は **存在する ID のみ**。plan.json にない ID を作らない。
- 文字は日本語。**小中学生が読んでも意味がわかる**平易な文章にしつつ、技術的な正確性は落とさない。
  1) 一言でいうと 2) 何のため 3) 身近な例 4) 仕組み 5) 専門的詳細 6) 試験ポイント の順。
- 比喩は「たとえ」と明示し、実際の仕様と混同させない。専門用語は初出で説明するか `[[trm-...]]` でリンクする。
- 公式情報で確認できないことは断定しない。数値（上限・料金・日数）は確実なものだけ書き、不確かなら「最新の公式ドキュメントで確認」と書く。
- `sources`: `[{"title","url","type","note"}]`。`type` は `docs|faq|service-page|whitepaper|well-architected|blog`。AWS 公式ドメイン（docs.aws.amazon.com / aws.amazon.com）のみ。存在を確認できた URL か、サービスの公式ドキュメント入口ページだけを使う。
- `review_status`: `draft|researched|reviewed|verified|needs_revision`。作成者が自己申告できるのは `draft` か `researched`（公式情報を実際に確認した場合のみ）まで。`reviewed` は別レビュー工程、`verified` は出典と内容の突合後のみ。
- `last_verified`: 公式情報を確認した日（`YYYY-MM-DD`）。確認していなければ `null`。

## テキストの書式（軽量Markdown）

文字列フィールド内で使える記法: 空行で段落、`**太字**`、`` `コード` ``、行頭 `- ` の箇条書き、行頭 `1. ` の番号リスト、
`|` 区切りの表（1行目ヘッダ、2行目 `|---|---|`）、リンク `[[id]]` または `[[id|表示名]]`（id は trm-/svc-/les-/cmp-/arc-）。
HTML は書かない。

## 教材 (`content/fundamentals/*.json`, `content/domains/*.json`)

```json
{
 "id":"les-f-rto-rpo","title":"…","category":"fundamentals|domain1|domain2|domain3|domain4",
 "subcategory":"…","difficulty":"beginner|intermediate|advanced",
 "exam_tasks":["2.2"],
 "reason":"この内容を学ぶ理由",
 "key_points":["最初に覚えるべきこと(3〜5個)"],
 "introduction":"一言でいうと…",
 "basic_explanation":"初心者向けの説明（身近な例を含む）",
 "detailed_explanation":"詳細な技術説明（軽量Markdown。見出し的な行は **太字** を使う）",
 "examples":["具体例"],"use_cases":["実際の利用場面"],
 "comparison_notes":"他サービス・概念との違い",
 "exam_points":["試験で重要なポイント"],"common_mistakes":["間違えやすいポイント"],
 "related_services":["svc-…"],"related_terms":["trm-…"],"related_lessons":["les-…"],
 "sources":[…],"last_verified":null,"review_status":"draft"}
```
`exam_tasks` は `exam_guide.json` のタスク ID。fundamentals は関連タスクを入れる（空でも可）。

## サービス (`content/services/*.json`)

```json
{
 "id":"svc-s3","name":"Amazon S3","official_name":"Amazon Simple Storage Service","abbreviation":"S3","reading":"アマゾン エスサン",
 "category":"storage|compute|database|network|security|integration|management|analytics|migration|cost|ml|other",
 "overview":"何をするサービスか（一言＋平易な説明）","problems_solved":["解決できる問題"],
 "use_cases":[…],"how_it_works":"基本的な仕組み","features":[…],"benefits":[…],"limitations":[…],
 "availability":"…","durability":"…","security":"…","performance":"…","scaling":"…","cost":"…",
 "integrations":["連携するサービスと連携方法"],"comparisons":["類似サービスとの違い"],
 "exam_points":[…],"common_mistakes":[…],"example_architecture":"具体的な構成例",
 "related_comparisons":["cmp-…"],"related_lessons":["les-…"],"related_terms":["trm-…"],
 "sources":[…],"last_verified":null,"review_status":"draft"}
```
`depth: light` のサービスは各フィールドを短く（1〜2文／2〜3項目）してよいが、**全フィールドを埋める**。
試験範囲外のサービス（Lightsail 等）は `overview` 冒頭に「試験範囲外」と明記する。

## 用語 (`content/glossary/*.json`)

`id, term, reading, translation, simple_explanation, detailed_explanation, examples[], related_services[], related_terms[], sources[], last_verified, review_status`

## 比較 (`content/comparisons/*.json`)

```json
{"id":"cmp-…","title":"…","services":["svc-…"],"summary":"一言でいうと",
 "table":{"columns":["観点","A","B"],"rows":[["役割","…","…"]]},
 "common_points":[…],"differences":[…],"best_for":{"A":"得意","B":"得意"},"weak_for":{"A":"苦手","B":"苦手"},
 "selection_criteria":["選択基準"],"how_to_spot_in_exam":["試験問題での見分け方"],
 "misconceptions":[…],"examples":["具体例"],
 "related_lessons":[…],"related_terms":[…],"sources":[…],"last_verified":null,"review_status":"draft"}
```
`table.rows` の各行の列数は `columns` と一致させる。表は最低6行。

## アーキテクチャ (`content/architectures/*.json`)

```json
{"id":"arc-…","title":"…","summary":"…",
 "diagram":{"layers":[{"name":"ユーザー","nodes":[{"id":"n1","label":"ブラウザ","service":null}]},{"name":"配信","nodes":[{"id":"n2","label":"CloudFront","service":"svc-cloudfront"}]}],
            "flows":[{"from":"n1","to":"n2","label":"HTTPS"}]},
 "services_used":[{"service":"svc-…","role":"役割"}],
 "data_flow":"データの流れ","traffic_flow":"通信の流れ",
 "availability":"…","security":"…","cost":"…","why_this_design":"採用理由",
 "alternatives":"他の構成との違い","exam_judgement":["試験での判断ポイント"],
 "related_lessons":[…],"related_terms":[…],"sources":[…],"last_verified":null,"review_status":"draft"}
```
`diagram.layers` は上から下へ並ぶ層（各層は 1〜5 ノード）。node の `id` は図内で一意、`flows` はノード ID を参照。層は 3〜6 個、flows は 4〜14 本。

## 問題 (`content/questions/*.json`)

```json
{"id":"q-d1-001","domain":1,"task":"1.1","category":"IAM","difficulty":"beginner|intermediate|advanced",
 "question_type":"single|multiple","question":"…（multiple は「2つ選択してください」と明記）",
 "choices":[{"id":"A","text":"…"},{"id":"B","text":"…"},{"id":"C","text":"…"},{"id":"D","text":"…"}],
 "correct_answers":["B"],
 "explanation":"正解の理由・判断方法・重要な条件を含む詳細解説",
 "choice_explanations":{"A":"なぜ誤り/正しいか","B":"…","C":"…","D":"…"},
 "key_conditions":["問題文の重要な条件"],
 "related_lessons":["les-…"],"related_services":["svc-…"],"related_terms":["trm-…"],
 "sources":[…],"last_verified":null,"review_status":"draft"}
```
- 単一選択は選択肢 4 個・正解 1 個。複数選択は選択肢 5 個以上・正解 2〜3 個（問題文に個数明記）。
- 全選択肢に解説を書く（正解の選択肢にも「なぜ正しいか」を書く）。
- 判断に必要な条件（コスト優先/可用性/運用負荷最小/取り出し時間など）を問題文に **明記** する。条件不足で複数正解になる問題は禁止。
- すべて **オリジナル**。実際の試験問題や流出問題は使わない。
- ID は `q-d<ドメイン>-<3桁連番>`（担当範囲は割り当てられた連番）。
- 難易度: beginner=用語/基本、intermediate=複数サービス比較、advanced=複数条件のシナリオ判断。
- 正解位置（A〜E）を偏らせない。

## 設定 (`content/exam/`)

- `exam_guide.json` 公式試験ガイド（SAA-C03 v1.1）。構成（出題数・時間・配点・ドメイン比率）はここから読み込む。
- `plan.json` 作成すべき ID の計画。
