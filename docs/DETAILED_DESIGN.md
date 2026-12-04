# AWS SAA 完全学習システム — 詳細設計書兼開発指示書

（ユーザー提供の原文を保存。開発は本設計書に従い自律的に進める。）

> **2026-12-03 追加要件（この節が原文より優先）**
> - 読者は小学6年生。漢字・背景知識の不足を補う説明を入れる。
> - メニューは5画面（ホーム / 攻略ノート / 問題演習 / 模擬試験 / マイページ）に削減。
> - 全画面スクロールなし。重要点は赤太字・黄色マーカー・下線で強調。
> - 出典・関連教材は学習画面に出さない（データには保持）。
> - 保存は IndexedDB ではなく localStorage（Mac対応）。
> - 停止アイコン・停止操作は不要。ブラウザを閉じると自動停止。
> - 「この15ノートと330問をくり返せば80%に届く」内容を目指す。

> **2026-12-03 追加要件 v2（この節が上記より優先）**
> - 画面は「ノート一覧」と「ノート」の2つだけ。問題演習・模擬試験・マイページ・直前暗記は廃止。
> - 「覚えるべきポイント」ごとにチェックを付け、学習の進み具合を記録・表示する。
> - 1ポイント＝1画面。why（なぜ必要）/ what（何か）/ how（どう動く）/ example（たとえ）/ exam（試験での問われ方）で説明。
> - 権限・MFA・Condition などの用語は、意味・背景・必要性・動作まで小学6年生にわかる言葉で書く。
> - チェック状態は localStorage（`awsSaaStudy.v2`）に保存する。

> **2026-12-03 追加要件 v3（この節が上記より優先）**
> - 情報を多くのページへ分散せず、1ページにまとめられるものはまとめる。開くページ数を減らし、学習量は減らさない。
> - メニューから多数のページを開く形ではなく、左側にメニューバーを置き、分野 → ノート → ページ の階層を見せる。
> - タイトルは並列語の羅列にせず、「何を覚えるべきか」「機能の何が重要か」「なぜそのキーワードが出るのか」が伝わる表現にする。
> - 1ページには複数ポイントを載せ、ポイントごとのチェックと why / what / how / example / exam は維持する。

## 概要
AWS Certified Solutions Architect – Associate (SAA-C03) 合格を目指す日本語学習システム。
HTML/CSS/JS + Python標準ライブラリ、ローカル動作、オフライン利用可。

## 絶対ルール
- 既存環境を破壊しない
- Work配下に新規ディレクトリを作成
- 追加料金・有料API禁止
- AIクレジット最大1,500
- ローカルで完結、外部公開しない
- AGENTS.md / PROJECT_STATUS.md / TODO.md / DEVELOPMENT_LOG.md / HANDOVER.md / DECISIONS.md を維持
- GitHub Privateリポジトリにpush

## 画面
ダッシュボード、AWS基礎、試験分野別学習、サービス辞典、サービス比較、アーキテクチャ、用語辞典、問題演習、間違えた問題、模擬試験、苦手分野復習、ブックマーク、学習履歴、設定・データ管理

## 試験範囲
SAA-C03公式ガイドに従う。重点サービス: EC2, Auto Scaling, ELB, Lambda, ECS/EKS/Fargate, S3, EBS, EFS, FSx, RDS, Aurora, DynamoDB, VPC, Route53, CloudFront, IAM, KMS, SQS, SNS, EventBridge, Kinesis, Step Functions, CloudWatch, CloudTrail, Config, Organizations, Cost Explorer, Budgets, DMS, DataSync, Snow Family, WAF, Shield, ACM, GuardDuty, Inspector, Security Hub, Systems Manager, Secrets Manager, Parameter Store, Direct Connect, VPN, Transit Gateway, VPC Endpoint/PrivateLink, Global Accelerator, Redshift, ElastiCache, DocumentDB, Neptune, MQ, Backup, Trusted Advisor, Health Dashboard, Control Tower, Migration Hub, Application Migration Service, Transfer Family, Elastic Beanstalk, Lightsail, Storage Gateway, Snow Family

## 比較教材
S3/EBS/EFS, S3ストレージクラス, RDS/Aurora/DynamoDB, RDS Multi-AZ vs Read Replica, SQS/SNS/EventBridge, ALB/NLB/GWLB, IGW/NAT GW, SG/NACL, VPC Peering/TGW, VPC Endpoint/PrivateLink, CloudFront/Global Accelerator, Route53ルーティング, Lambda/EC2/ECS/EKS, ECS/EKS, VPN/Direct Connect, Secrets Manager/Parameter Store, CloudWatch/CloudTrail/Config, WAF/Shield

## アーキテクチャ教材
Webアプリ基本、高可用性、複数AZ、DR、静的サイト配信、大量アクセス、非同期処理、メッセージング、サーバーレス、DB可用性、オンプレ接続、安全なファイル保存、バックアップ復元、大容量データ転送、コスト最適化

## 用語辞典
Availability, Durability, Scalability, Elasticity, Fault Tolerance, High Availability, RTO, RPO, Multi-AZ, Multi-Region, Replication, Encryption, Authentication, Authorization, Stateless, Stateful, Throughput, Latency, IOPS, CIDR, DNS, TLS, NAT, Failover, Disaster Recovery, Event-driven Architecture ほか

## 問題集
初期目標300問以上。単一選択・複数選択。各問題に正解・全選択肢解説・関連教材・関連サービス・関連用語・出典・最終確認日・レビュー状態。

## 学習管理
教材進捗(未学習/学習中/学習済み/復習必要)、正答率(全体/分野別/サービス別/難易度別)、苦手分野、復習、ブックマーク、模擬試験、データエクスポート/インポート (IndexedDB)

## データ設計 (JSON)
lessons: id,title,category,subcategory,difficulty,introduction,basic_explanation,detailed_explanation,examples,exam_points,common_mistakes,related_services,related_terms,related_lessons,sources,last_verified,review_status
services: id,name,official_name,abbreviation,category,overview,use_cases,features,limitations,security,availability,performance,cost,integrations,comparisons,exam_points,related_lessons,related_terms,sources,last_verified,review_status
questions: id,domain,category,difficulty,question_type,question,choices,correct_answers,explanation,choice_explanations,related_lessons,related_services,related_terms,sources,last_verified,review_status
terms: id,term,reading,translation,simple_explanation,detailed_explanation,examples,related_services,related_terms,sources,last_verified,review_status

## 品質レビュー
技術的正確性、初心者向け説明、網羅性、問題正確性、出典妥当性。状態: draft/researched/reviewed/verified/needs_revision

## UI
日本語、PC基本、読みやすさ優先。横断検索。関連情報への移動。

## 起動
デスクトップアイコンから起動、ローカルWebサーバー、ブラウザ自動起動、二重起動防止。

## GitHub
Privateリポジトリ、クレジット最大1500、AGENTS.md/PROJECT_STATUS.md/TODO.md/DEVELOPMENT_LOG.md/HANDOVER.md/DECISIONS.md/EXAM_COVERAGE.md を維持。

## 開発フェーズ
Phase0環境調査 → Phase1リポジトリ作成 → Phase2設計 → Phase3基盤 → Phase4教材 → Phase5問題集 → Phase6学習管理・模擬試験 → Phase7品質レビュー → Phase8最終テスト

## 完成条件
Ubuntuからダブルクリック起動、オフライン学習、学習データ保存/バックアップ、GitHub保存。教材・サービス辞典・比較・アーキテクチャ・用語辞典・300問以上・各問題に正解と解説・出典・レビュー結果。AGENTS.md/PROJECT_STATUS.md/TODO.md/DEVELOPMENT_LOG.md/HANDOVER.md 最新。別のAIエージェントがリポジトリを読むだけで再開可能。
