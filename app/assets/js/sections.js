/* ページ割り: ノート内のポイントを「開くページ（節）」にまとめる。
   points は notes.js の points 配列の添字。1ページに4〜5ポイントを載せ、
   ページ数を56まで減らしても学習量は変えない。 */
const SECTIONS = {
  "0": [
    { title: "AWSの土台：借りる・分ける・守る・止まらない", points: [0, 1, 2, 3] },
    { title: "設計のものさし：伸びる・安い・点検する・場所を選ぶ", points: [4, 5, 6, 7] },
    { title: "つなぎ方・任せ方・問題の読み方", points: [8, 9, 10, 11, 12] },
  ],
  "1.1": [
    { title: "誰を認めるか：認証・認可・IAM・境界・条件", points: [0, 1, 2, 3, 4] },
    { title: "アカウントをまたぐ：フェデレーション・監査・ポリシー評価", points: [5, 6, 7, 8] },
    { title: "入口と分け方：クロスアカウント・Identity Center・Cognito・SCP", points: [9, 10, 11, 12, 13, 14] },
    { title: "事故を防ぐ：ルート保護・鍵よりロール・トラブル対処・連携方式", points: [15, 16, 17, 18] },
    { title: "ポリシーを仕上げる：期限・文法・世界共通", points: [19, 20, 21] },
  ],
  "1.2": [
    { title: "入口と秘密を守る：SG・NACL・DDoS・秘密情報・分離", points: [0, 1, 2, 3, 4] },
    { title: "暗号化と通信制御：TLS・SG参照・NACL・フローログ・WAF", points: [5, 6, 7, 8, 9] },
    { title: "守りを重ねる：Shield・ローテーション・Parameter Store・エンドポイント・S3公開防止", points: [10, 11, 12, 13, 14] },
    { title: "証明書・経路の暗号化・多層防御", points: [15, 16, 17] },
  ],
  "1.3": [
    { title: "暗号化の基本と公開制御：3状態・KMS・署名URL・監査", points: [0, 1, 2, 3] },
    { title: "消さない・変えない：バックアップ・分類・S3暗号化・EBS/RDS", points: [4, 5, 6, 7] },
    { title: "鍵と証明書の運用：キーポリシー・マルチリージョン・更新・Object Lock", points: [8, 9, 10, 11] },
    { title: "長期保存と共有：3-2-1・監査ログ・ガバナンス・CloudHSM", points: [12, 13, 14, 15] },
  ],
  "2.1": [
    { title: "負荷と部品を分ける：スケール・疎結合・SQS・SNS・EventBridge", points: [0, 1, 2, 3, 4] },
    { title: "流れと実行基盤：Step Functions・サーバーレス・API・ステートレス・イベント駆動", points: [5, 6, 7, 8, 9] },
    { title: "非同期を固める：SQS設定・SNSフィルタ・EventBridge・Step Functions・Lambda同時実行", points: [10, 11, 12, 13, 14] },
    { title: "壊れない部品：コンテナ・キャッシュ・再試行・バックプレッシャー・分割", points: [15, 16, 17, 18, 19] },
    { title: "定番構成1〜4：エッジ・3層Web・サーバーレスAPI・画像処理・コンテナWeb", points: [20, 21, 22, 23, 24] },
    { title: "定番構成5〜8：イベント・バッチ・SaaS・移行", points: [25, 26, 27, 28] },
  ],
  "2.2": [
    { title: "落ちる前提：単一障害点・RDS冗長化・ヘルスチェック・RTO/RPO・DR", points: [0, 1, 2, 3, 4] },
    { title: "遠くと均等：マルチリージョン・クロスゾーン・Route53・RDS Proxy・S3複製", points: [5, 6, 7, 8, 9] },
    { title: "戻せる・広げない：DynamoDB復旧・バックアップ・閉じ込め・クォータ・X-Ray", points: [10, 11, 12, 13, 14] },
    { title: "現実の制約：レガシー・限界・IaC・Health Dashboard", points: [15, 16, 17, 18] },
  ],
  "3.1": [
    { title: "3つの保存形式：オブジェクト・ブロック・ファイル・共有ファイル", points: [0, 1, 2, 3] },
    { title: "目的別と転送：FSx・移行・S3性能・一貫性", points: [4, 5, 6, 7] },
    { title: "ディスクの性能：EBS種類・マルチアタッチ・インスタンスストア・EFS性能", points: [8, 9, 10, 11] },
    { title: "ハイブリッド：FSx種類・Storage Gateway・DataSync/Snow・アクセスポイント", points: [12, 13, 14, 15, 16] },
  ],
  "3.2": [
    { title: "EC2とLambda：仮想サーバー・料金・Auto Scaling・サーバーレス・コンテナ", points: [0, 1, 2, 3, 4] },
    { title: "型と配置：その他・ファミリー・プレイスメント・ハイバネーション・ASポリシー", points: [5, 6, 7, 8, 9] },
    { title: "起動と実行：テンプレート・Lambda設定/起動元・コンテナ基盤・Batch/EMR", points: [10, 11, 12, 13, 14] },
    { title: "手軽な選択肢と運用：Beanstalk系・Outposts・スケーリング指標・Systems Manager", points: [15, 16, 17, 18] },
  ],
  "3.3": [
    { title: "DBの2大系統：RDB/NoSQL・RDS/Aurora・冗長化・DynamoDB", points: [0, 1, 2, 3] },
    { title: "読み取りと分析：キャッシュ・分析DB・その他DB・RDSエンジン", points: [4, 5, 6, 7] },
    { title: "AuroraとDynamoDB：特徴・PITR・キー設計・索引/ストリーム", points: [8, 9, 10, 11] },
    { title: "キャッシュ・分析・移行：ElastiCache・Redshift・Athena/Glue/EMR・目的別・DMS", points: [12, 13, 14, 15, 16] },
  ],
  "3.4": [
    { title: "VPCの地図と入口：サブネット・ルート・LB・Route53・CloudFront", points: [0, 1, 2, 3, 4] },
    { title: "外とつなぐ：Global Accelerator・VPN/DX・エンドポイント・CIDR・予約IP", points: [5, 6, 7, 8, 9] },
    { title: "経路を制御する：ルート優先・Peering/TGW・Site-to-Site VPN・DX冗長・PrivateLink", points: [10, 11, 12, 13, 14] },
    { title: "DNSと配信：ヘルスチェック・OAC・GA・ALB", points: [15, 16, 17, 18] },
    { title: "LBの種類・性能・調査：NLB/GWLB・ネットワーク性能・Reachability Analyzer", points: [19, 20, 21] },
  ],
  "3.5": [
    { title: "流れるデータと変換：Kinesis・Firehose・MSK・Glue・Athena/EMR", points: [0, 1, 2, 3, 4] },
    { title: "移行・可視化・データレイク：DMS系・QuickSight・データレイク・Kinesis4種・パーティション", points: [5, 6, 7, 8, 9] },
    { title: "ストリーミングの保証と活用：順序/重複・AI/ML・メディア・IoT", points: [10, 11, 12, 13] },
  ],
  "4.1": [
    { title: "S3とディスクの保管料金：クラス・期間・EBS・EFS/FSx", points: [0, 1, 2, 3] },
    { title: "無駄を減らす：可視化・Intelligent-Tiering・ライフサイクル・Requester Pays", points: [4, 5, 6, 7] },
    { title: "バックアップと転送：保持・転送基本・圧縮・アーカイブ", points: [8, 9, 10, 11] },
  ],
  "4.2": [
    { title: "EC2の買い方と使い方：購入・サイジング・AS・サーバーレス・Graviton", points: [0, 1, 2, 3, 4] },
    { title: "見える化と環境：通知・リージョン・Dedicated Hosts・自動停止", points: [5, 6, 7, 8] },
  ],
  "4.3": [
    { title: "DBの課金とキャパシティ：RDS/Aurora・Serverless・DynamoDB・読み取り分離", points: [0, 1, 2, 3] },
    { title: "分析と整理：Redshift Serverless・スナップショット・TTL・停止/削除保護", points: [4, 5, 6, 7] },
    { title: "割引とストレージ：長期割引・キャッシュ費用・ストレージタイプ", points: [8, 9, 10] },
  ],
  "4.4": [
    { title: "転送料金の基本とNAT：基本・NAT・エンドポイント・CloudFront・Direct Connect・リージョン間", points: [0, 1, 2, 3, 4, 5] },
    { title: "配置と接続で減らす：同一AZ・NATのAZ・Peering/TGW・DX帯域・監視", points: [6, 7, 8, 9, 10] },
  ],
};
window.SECTIONS = SECTIONS;
