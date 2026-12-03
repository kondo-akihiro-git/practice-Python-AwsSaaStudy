/* 合格ノート: 14タスクの「絶対に覚える要点」と直前暗記 */
const NOTES = {
  "1.1": {
    title: "安全なアクセスを設計する",
    lead: "だれに、どの操作を、どの範囲で許すかを決める。",
    must: [
      "人には **IAMユーザー＋グループ**（IAM＝だれに何を許すかを決める仕組み）、アプリには **IAMロール**。**キーをコードに埋めない**。",
      "**最小権限**（必要な分だけ許す）は Action と Resource を必要な分だけ。**明示的Denyが最優先**（「禁止」は「許可」より強い）。",
      "複数アカウントは **Organizations＋SCP**（SCP＝アカウント全体の許可の上限）。SCPは許可をあたえない。",
      "外部の人のログインは **IAM Identity Center / SAML / Cognito**。",
      "監査（だれが何をしたか）は **CloudTrail**、設定の記録は **AWS Config**。",
      "権限の上限は **Permissions Boundary**。MFAは **Condition** で要求する。"
    ],
    traps: [
      "SCPを付ければ権限が付く、は誤り。許可はIAMポリシーで与える。",
      "グループにロールを付けることはできない。ロールは主体に付ける。",
      "アクセスキーをAMIやソースコードに埋めない。"
    ],
    phrase: "人→グループ、アプリ→ロール、監査→CloudTrail"
  },
  "1.2": {
    title: "安全なワークロードを設計する",
    lead: "入口をせばめ、秘密を守り、攻撃を見つける。",
    must: [
      "**セキュリティグループ**（サーバーの門番）はステートフル（戻りは自動）で許可のみ。**NACL**（サブネットの門番）はステートレス（戻りも確認）で許可と拒否。",
      "公開は **ALB＋WAF＋Shield**。プライベートから外へは **NAT Gateway**。",
      "秘密情報は **Secrets Manager**（自動ローテーション）か **Parameter Store**（安い）。",
      "脆弱性は **Inspector**、脅威検知は **GuardDuty**、集約は **Security Hub**。",
      "暗号化は **KMS**（鍵の保管庫）。S3・EBS・RDS の保存時暗号化に使う。",
      "DDoSは **Shield**、SQLインジェクションなどは **WAF**（Webへの攻撃を防ぐ）。"
    ],
    traps: [
      "NACLはステートレス。戻りの通信も許可が必要。",
      "セキュリティグループに「拒否」ルールは書けない。",
      "Secrets ManagerとParameter Storeの違い（回転・料金）を混同しない。"
    ],
    phrase: "入口はWAF、中はSG、秘密はSecrets Manager"
  },
  "1.3": {
    title: "データのセキュリティを決める",
    lead: "保存中・転送中・バックアップの3つで考える。",
    must: [
      "保存中は **KMS**、転送中は **TLS/ACM**。",
      "S3は **ブロックパブリックアクセス** をON。共有は **署名付きURL** を短時間だけ。",
      "監査は **CloudTrail**、S3のアクセス記録は **サーバーアクセスログ**。",
      "個人情報や機密データの検出は **Macie**。",
      "鍵は **カスタマー管理キー** と **AWS管理キー**。削除には待機期間がある。",
      "バックアップは **AWS Backup**。改ざん防止は **Object Lock / MFA Delete**。"
    ],
    traps: [
      "KMSはデータを保存しない。保存するのは鍵。",
      "S3の暗号化は「保存時」。転送時はTLS。",
      "Object LockはWORM。保持モードと期間を間違えない。"
    ],
    phrase: "保存はKMS、転送はTLS、見つけるのはMacie"
  },
  "2.1": {
    title: "スケールする・疎結合にする",
    lead: "部品を分けて、つなぎ方を選ぶ。",
    must: [
      "同期（その場で返事を待つ）は **ALB / API Gateway**、非同期（あとで処理）は **SQS**、イベントは **EventBridge / SNS**。",
      "**SQS**（行列）は1つの消費者、**SNS**（放送）は多数に配信、**EventBridge**（仕分け）はルールで振り分け。",
      "キューは **バッファ**。処理を分けると障害が広がりにくい。",
      "**Auto Scaling**は台数を変える。**ELB**は通信を分散する。",
      "複雑な順番は **Step Functions**。",
      "短い処理は **Lambda**、コンテナは **ECS/Fargate**、バッチは **Batch**。"
    ],
    traps: [
      "SQSとSNSを逆に覚える。SQSは「ためる」、SNSは「広める」。",
      "EventBridgeはイベントの内容で振り分ける。",
      "同期呼び出しは相手の障害に弱い。"
    ],
    phrase: "ためるSQS、広めるSNS、分けるEventBridge"
  },
  "2.2": {
    title: "高可用性・耐障害性を設計する",
    lead: "どこが壊れても続くように、AZと地域で分ける。",
    must: [
      "**マルチAZ**（AZ＝データセンターのまとまり）は1つのAZ障害に耐える。**マルチリージョン**は地域障害に耐える。",
      "**RDS Multi-AZ**は自動フェイルオーバー。**リードレプリカ**は読み取り分散で別物。",
      "**S3**は複数AZに自動保存。**EBS**は1AZ、スナップショットで別AZへ。",
      "**Route 53**のヘルスチェック＋フェイルオーバーで切り替える。",
      "DRは **バックアップ&リストア < パイロットライト < ウォームスタンバイ < マルチサイト**。コストは逆順。",
      "**RTO**は復旧までの時間、**RPO**は失ってよいデータの時間。"
    ],
    traps: [
      "Multi-AZは性能向上ではない。可用性のため。",
      "リードレプリカは自動で昇格しない。手動で昇格する。",
      "RTO・RPOが小さいほどコストは高い。"
    ],
    phrase: "AZ障害はMulti-AZ、地域障害はMulti-Region"
  },
  "3.1": {
    title: "ストレージを選ぶ",
    lead: "オブジェクト・ブロック・ファイルの3種類で考える。",
    must: [
      "**S3**はオブジェクト、**EBS**はEC2のディスク（1AZ）、**EFS**は共有ファイル（複数AZ）。",
      "**Glacier**は安いが取り出しに時間。**Intelligent-Tiering**は自動で階層移動。",
      "**EBS gp3**は性能と容量を別々に設定。**io2**は高いIOPS（1秒あたりの読み書き回数）。",
      "**FSx**はWindows(SMB)・Lustre(HPC)・NetApp・OpenZFS。",
      "**Storage Gateway**はオンプレとAWSをつなぐ。",
      "**Snow Family**は大量データを物理搬送する。"
    ],
    traps: [
      "EBSを複数のAZから同時に付けられない。",
      "S3はファイルシステムではない。共有ファイルはEFS。",
      "Glacierは即時読み出しではない。"
    ],
    phrase: "オブジェクトS3、ディスクEBS、共有EFS"
  },
  "3.2": {
    title: "コンピューティングを選ぶ",
    lead: "処理の長さ・起動頻度・運用の重さで選ぶ。",
    must: [
      "**EC2**は自由、**Lambda**はサーバーなし、**Fargate**はコンテナ、**Batch**はバッチ。",
      "**Spot**（空き容量を安く借りる）は安いが中断あり。**リザーブド / Savings Plans** は長期割引。",
      "**Auto Scaling**は需要に合わせて台数を変える。**ELB**は振り分け。",
      "**Graviton**はArmで価格性能が良い。",
      "**Outposts**はAWSのハードをオンプレに置く。",
      "**Lightsail**は小規模向けで、SAAの試験範囲外。"
    ],
    traps: [
      "Lambdaは1回15分まで。長い処理はECS/Batch。",
      "Spotは中断前提。常時稼働やDBに向かない。",
      "Fargateはサーバー管理不要だが、GPUなどに制約がある。"
    ],
    phrase: "短い処理はLambda、長い処理はBatch/ECS"
  },
  "3.3": {
    title: "データベースを選ぶ",
    lead: "SQLかNoSQLか、分析か通常業務かで選ぶ。",
    must: [
      "**RDS**はマネージドSQL、**Aurora**は高性能、**DynamoDB**はNoSQL（表とキーで扱うDB）で大きくスケール。",
      "**RDS Multi-AZ**は可用性、**リードレプリカ**は読み取り性能。",
      "**Aurora Serverless v2**は自動で容量を調整。",
      "**ElastiCache**はキャッシュ（Redis/Memcached）。",
      "分析は **Redshift**、S3をSQLで調べるなら **Athena**。",
      "**DocumentDB**はMongoDB互換、**Neptune**はグラフDB。"
    ],
    traps: [
      "DynamoDBはJOINが苦手。分析はRedshift/Athena。",
      "ElastiCacheは永続DBではない。",
      "RDS Proxyは接続プール。DB本体ではない。"
    ],
    phrase: "定番SQLはRDS/Aurora、超スケールはDynamoDB、分析はRedshift"
  },
  "3.4": {
    title: "ネットワークを設計する",
    lead: "箱・入口・道・名前・速さの5つで考える。",
    must: [
      "**VPC**はネットワークの箱。**サブネット**はその中をAZごとに分けた区画。",
      "**IGW**はインターネットの入口、**NAT Gateway**は内側から外へ出るための出口。",
      "**ALB**はHTTP/HTTPS、**NLB**はTCP/UDPと固定IP、**GWLB**はアプライアンス。",
      "**Route 53**はDNS、**CloudFront**はCDN、**Global Accelerator**は速い経路。",
      "**Direct Connect**は専用線、**VPN**はインターネット経由。",
      "**Transit Gateway**は多数のVPC/オンプレを集約する。"
    ],
    traps: [
      "NAT Gatewayは外から始まる通信は通さない。",
      "ALBは固定IPを持たない。固定IPはNLB。",
      "CloudFrontはキャッシュ、Global Acceleratorは経路最適化。"
    ],
    phrase: "HTTPはALB、TCPはNLB、速い経路はGlobal Accelerator"
  },
  "3.5": {
    title: "データの取り込み・変換を選ぶ",
    lead: "流す・配る・変換する・分析するを分ける。",
    must: [
      "**Kinesis Data Streams**はリアルタイム、**Firehose**はS3/Redshiftへ配信。",
      "**MSK**はKafka。**SQS**はキュー。",
      "**Glue**はETL、**Athena**はS3をSQL、**EMR**はSpark/Hadoop。",
      "**DataSync**はファイル転送、**DMS**はDB移行。",
      "**Transfer Family**はSFTP/FTPS。",
      "**QuickSight**はBIの可視化。"
    ],
    traps: [
      "Kinesis Data Streamsは自分で消費者を作る。Firehoseは配送。",
      "Glueは変換、Athenaは分析。",
      "DMSはスキーマ変換ツール（SCT）とセットで使う。"
    ],
    phrase: "流すKinesis、配るFirehose、変換するGlue"
  },
  "4.1": {
    title: "ストレージのコストを下げる",
    lead: "アクセス頻度と保存期間でクラスを選ぶ。",
    must: [
      "**S3**はアクセス頻度でクラスを選ぶ。**Intelligent-Tiering**は自動。",
      "**Glacier**は長期保存。取り出し料金と時間がかかる。",
      "**EBS**は使っていない間も料金がかかる。不要なら削除。",
      "**スナップショット**は差分。古いものは削除する。",
      "**EFS**は使った分だけ。**FSx**は種類で料金が変わる。",
      "**Storage Gateway**でオンプレのバックアップをS3へ。"
    ],
    traps: [
      "Glacierには最小保存期間がある（90日など）。",
      "よく読むデータをGlacierに置くと高くつく。",
      "スナップショットは差分でも、保持数が増えると費用が増える。"
    ],
    phrase: "よく読むStandard、たまにIA、ほぼ読まないGlacier"
  },
  "4.2": {
    title: "コンピューティングのコストを下げる",
    lead: "買い方・台数・サイズを見直す。",
    must: [
      "**Spot**は最大90%安いが中断あり。**リザーブド**は1/3年、**Savings Plans**は柔軟。",
      "**Auto Scaling**で不要な台数を止める。**スケジュール**も使う。",
      "**Lambda**は実行時間課金。**Fargate**はコンテナ単位。",
      "**Graviton**で価格性能を改善。",
      "**Compute Optimizer**で適正なサイズを確認。",
      "**Trusted Advisor**で無駄を確認する。"
    ],
    traps: [
      "Spotを常時稼働に使うと中断で困る。",
      "リザーブドは柔軟性が低い。Savings Plansは柔軟。",
      "アイドル状態のEC2を放置しない。"
    ],
    phrase: "中断OKはSpot、長期安定はSavings Plans"
  },
  "4.3": {
    title: "データベースのコストを下げる",
    lead: "容量の買い方と、読み取りの分離で下げる。",
    must: [
      "**Aurora Serverless v2**は使った分だけ。",
      "**DynamoDB On-Demand**はアクセス量、**Provisioned**は事前容量。",
      "**RDS**はインスタンス料金＋ストレージ。**リザーブド**で割引。",
      "**ElastiCache**でDBの負荷を減らす。",
      "**Redshift Serverless**は使った分だけ。",
      "古いスナップショットを削除する。"
    ],
    traps: [
      "On-Demandは高くなりやすい。予測できるならProvisioned。",
      "マルチAZはコスト増だが可用性のため。",
      "読み取りレプリカはコスト増。"
    ],
    phrase: "予測できるならProvisioned、読めないならOn-Demand"
  },
  "4.4": {
    title: "ネットワークのコストを下げる",
    lead: "どこからどこへ、どれだけデータが動くかを見る。",
    must: [
      "**同じAZ内**は安い。**AZ間・リージョン間**は転送料金。",
      "**CloudFront**はキャッシュでオリジン転送を減らす。",
      "**VPCエンドポイント**（AWS内の専用出口）でNAT Gatewayを通さずS3/DynamoDBへ。",
      "**NAT Gateway**は時間＋転送料金。**Gateway型**は無料。",
      "**Direct Connect**は帯域固定で割安になることがある。",
      "データ転送は「出る方向」に料金がかかる。"
    ],
    traps: [
      "NAT Gateway経由のS3アクセスは高い。Gatewayエンドポイントを使う。",
      "リージョン間レプリケーションは転送料金。",
      "CloudFrontはキャッシュできないものもある。"
    ],
    phrase: "S3/DynamoDBはGatewayエンドポイント、配信はCloudFront"
  }
};

const FOUNDATION = {
  title: "はじめに知るAWSの基礎",
  lead: "クラウドの考え方と、AWSの地図を先に知る。",
  must: [
    "AWSは **リージョン** の中に **AZ** があり、AZは物理的に離れたデータセンター。",
    "**責任共有モデル**: AWSは「クラウドの安全」、利用者は「クラウドの中の安全」を担当。",
    "**Well-Architected** の6本柱: 運用・セキュリティ・信頼性・性能・コスト・持続可能性。",
    "**スケール**は台数を増やす（水平）と、性能を上げる（垂直）の2つ。",
    "**可用性**は「止まりにくさ」、**耐久性**は「データが消えにくさ」。"
  ],
  traps: [
    "AZとリージョンを混同する。AZはリージョンの中。",
    "可用性と耐久性を混同する。",
    "AWSが全部守ってくれる、は誤り。設定は利用者の責任。"
  ],
  phrase: "リージョンの中にAZ、安全は分担"
};

const CRAM = [
  ["IAM", "**明示的Deny** が最優先。許可より拒否が強い。"],
  ["IAM", "**SCP** は許可の上限。許可はIAMポリシーで与える。"],
  ["IAM", "人にはグループ、アプリには **ロール**。キーを埋めない。"],
  ["ネットワーク", "**SG** はステートフル、**NACL** はステートレス。"],
  ["可用性", "**Multi-AZ** は可用性、**リードレプリカ** は読み取り性能。"],
  ["DR", "**RTO** は復旧時間、**RPO** は失うデータの時間。"],
  ["DR", "DRは バックアップ < パイロット < ウォーム < マルチサイト。コストは逆順。"],
  ["ストレージ", "**S3** はオブジェクト、**EBS** は1AZのディスク、**EFS** は共有ファイル。"],
  ["ストレージ", "**Glacier** は安いが遅い。頻繁に読むデータには使わない。"],
  ["コンピューティング", "**Lambda** は1回15分まで。長い処理はECS/Batch。"],
  ["コスト", "**Spot** は中断あり。長期安定は **Savings Plans**。"],
  ["データベース", "**DynamoDB** はNoSQLでスケール。分析は **Redshift/Athena**。"],
  ["ネットワーク", "**ALB** はL7、**NLB** はL4、**GWLB** はアプライアンス。"],
  ["ネットワーク", "**NAT Gateway** は内向きから外への通信だけ。"],
  ["ネットワーク", "**CloudFront** はCDN、**Global Accelerator** は経路最適化。"],
  ["ストリーム", "**Kinesis Data Streams** はリアルタイム、**Firehose** は配信。"],
  ["非同期", "**SQS** は1対1、**SNS** は1対多、**EventBridge** はルール。"],
  ["秘密", "**Secrets Manager** は回転、**Parameter Store** は安い。"],
  ["VPC", "**Gatewayエンドポイント** はS3とDynamoDB。"],
  ["コスト", "**使った分** と **待機分** を分けて考える。"]
];
