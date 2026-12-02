# コンテンツレビュー記録

品質方針は `docs/QUALITY_ASSURANCE.md` を参照。`verified` は出典を開いて突合したものだけに付ける。

## 2026-12-02 機械検証

| 項目 | 結果 |
|---|---|
| スキーマ・必須項目・ID 重複・参照整合 | `scripts/validate_content.py` エラー 0 / 警告 0 |
| 出典 URL の到達性 | 415 URL すべて HTTP 200（`reports/source_url_check.md`） |
| 問題数 | 330 問（複数選択 64 問） |
| 分野配分 | 30 / 26 / 24 / 20%（公式配点と一致） |
| 問題文の重複 | 0 |
| 出典ドメイン | `docs.aws.amazon.com` または `aws.amazon.com` のみ |
| `[[...]]` 内部リンク | 348 参照すべて解決 |

## 2026-12-02 目視サンプル

ランダムに選んだ 4 問について、問題文・正解・全選択肢解説の整合を確認した。

| 問題 ID | 内容 | 判定 |
|---|---|---|
| q-d1-043 | 3 層構成のサブネット分離（ALB/NAT/隔離 DB） | 正解 A、解説一致 |
| q-d2-033 | ALB の特長（複数選択） | 正解 A/C、NLB/GWLB との区別も一致 |
| q-d3-020 | AWS Batch と Spot の使い分け | 正解 A、Lambda の時間上限の説明も一致 |
| q-d3-056 | ゲートウェイ型 VPC エンドポイント（S3/DynamoDB） | 正解 B/D、他サービスはインターフェイス型の説明も一致 |

## 2026-12-02 公式情報と突合した項目

| ID | 確認内容 | 出典 | 状態 |
|---|---|---|---|
| svc-qldb | Amazon QLDB のサポート終了日 2025-07-31 | AWS General Reference「Services in Full Shutdown」 | researched |
| svc-elastic-transcoder | Amazon Elastic Transcoder のサポート終了日 2025-11-13、後継は MediaConvert | Elastic Transcoder Product Details | researched |
| svc-eks-distro | EKS Distro は EKS の Kubernetes コンポーネント配布物。セルフ管理で、AWS Support Plans の対象外 | EKS User Guide「Deploy Amazon EKS clusters across cloud and on-premises environments」 | researched |

## 未完了

- 上記以外の教材・サービス・用語・比較・構成・問題は `draft` のまま。
- 出典 URL は有効だが、本文の全記述と公式情報の突合は未完了。
- 問題の正解一意性・選択肢表現のレビューはサンプル確認のみ。

## 更新ルール

1. 出典を実際に開いて確認した項目だけ `researched` / `reviewed` にする。
2. `last_verified` に確認日（YYYY-MM-DD）を入れる。
3. 確認できなければ `draft` のままにする。
4. 誤りを見つけたら `needs_revision` にし、修正後に状態を戻す。
