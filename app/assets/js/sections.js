/* ページ割り: ノート内のポイントを「開くページ」にまとめる。
   points は notes.js の points 配列の添字。
   title はメニューに1行で出す「このページで何をするか」（コロンを使わない、全角18字以内が目安）。
   goal はページ上部に出す「読み終えたらできるようになること」。 */
const SECTIONS = {
  "0": [
    { title: "クラウドの基本の考え方を理解する", goal: "借りる利点、AZの意味、責任の分担、止まらないと消えないの違いを説明できる。", points: [0, 1, 2, 3] },
    { title: "良い設計を判断する基準を覚える", goal: "増やし方・料金・6本柱・リージョンの選び方で、選択肢の良し悪しを判断できる。", points: [4, 5, 6, 7] },
    { title: "任せ方と問題の解き方を身につける", goal: "利用者の近くで動かす手段と任せる範囲を選べ、問題文の条件から答えを絞れる。", points: [8, 9, 10, 11, 12] },
  ],
  "1.1": [
    { title: "IAMで権限を決める基本を理解する", goal: "ユーザー・ロール・ポリシー・境界・MFAの役割を区別して、最小権限の設定を選べる。", points: [0, 1, 2, 3, 4] },
    { title: "監査と権限の評価順を理解する", goal: "操作の記録の道具を区別し、許可と拒否がぶつかったときの結果を判断できる。", points: [5, 6, 7, 8] },
    { title: "アカウント間の権限の渡し方を覚える", goal: "別アカウント・社員・アプリ利用者それぞれに、正しいログインと権限の渡し方を選べる。", points: [9, 10, 11, 12, 13, 14] },
    { title: "認証情報の事故を防ぐ方法を覚える", goal: "ルートの保護、鍵よりロール、権限エラーの調べ方、外部IDとの連携方式を選べる。", points: [15, 16, 17, 18] },
    { title: "ポリシーの読み方とADとの連携を知る", goal: "一時的な鍵の期限、ポリシー文の読み方、IAMが全リージョン共通であること、Directory Serviceの使い分けを説明できる。", points: [19, 20, 21, 22] },
    { title: "タグと外部サーバーと組織の制限を知る", goal: "タグで権限を決めるABAC、AWSの外のサーバーの一時的な鍵、RCPとSCPの違いを選べる。", points: [23, 24, 25] },
  ],
  "1.2": [
    { title: "通信の入口と秘密情報の守り方を知る", goal: "SGとNACL、WAFとShield、秘密の保管、検知サービス、サブネットの分け方を選べる。", points: [0, 1, 2, 3, 4] },
    { title: "暗号化と通信の制限を使い分ける", goal: "TLS・ACM・KMSの役割、SGの参照、NACLの評価順、フローログ、WAFのルールを説明できる。", points: [5, 6, 7, 8, 9] },
    { title: "攻撃と漏えいへの備えを重ねる", goal: "Shield Advanced、秘密の自動入れ替え、Parameter Store、エンドポイント、S3の公開防止を選べる。", points: [10, 11, 12, 13, 14] },
    { title: "回線の保護と調査と監査の道具を知る", goal: "証明書の自動更新、VPNと専用線の違い、Client VPN、防御を重ねる道具、Detective、Artifactを選べる。", points: [15, 16, 17, 18, 19, 20] },
    { title: "踏み台なしの接続と自動修復を覚える", goal: "Session ManagerとInstance Connect Endpoint、Configの自動修復と適合パックを選べる。", points: [21, 22] },
    { title: "DBとロードバランサーの通信を守る", goal: "IAMデータベース認証と、ALBで複数ドメインの証明書を使うSNIを選べる。", points: [23, 24] },
  ],
  "1.3": [
    { title: "暗号化と公開防止の基本を覚える", goal: "保存時と転送時の暗号化、KMS、署名付きURL、記録とMacieを区別できる。", points: [0, 1, 2, 3] },
    { title: "消えない変わらない保存を理解する", goal: "改ざん防止のバックアップ、データ分類、S3の暗号化方式、既存DBの暗号化手順を選べる。", points: [4, 5, 6, 7] },
    { title: "鍵と証明書の管理方法を覚える", goal: "キーポリシー、マルチリージョンキー、証明書の更新、Object Lockのモードを区別できる。", points: [8, 9, 10, 11] },
    { title: "長期保存と記録の守り方を覚える", goal: "別の場所へのバックアップ、ログの改ざん防止、データ共有の権限、CloudHSMの出番を選べる。", points: [12, 13, 14, 15] },
    { title: "鍵の費用と入れ替えと所有者を知る", goal: "封筒型の暗号化とS3バケットキー、鍵の自動の入れ替え、ACLを無効にする理由を説明できる。", points: [16, 17, 18] },
    { title: "暗号化した複製の共有と一括処理を知る", goal: "暗号化したスナップショットの共有に必要な鍵と、S3の一括処理を選べる。", points: [19, 20] },
  ],
  "2.1": [
    { title: "部品をゆるくつなぐ道具を区別する", goal: "ELBとAuto Scaling、疎結合の意味、SQS・SNS・EventBridgeの違いを説明できる。", points: [0, 1, 2, 3, 4] },
    { title: "処理の流れと実行場所を選ぶ", goal: "Step Functions、Lambdaとコンテナ、API Gateway、状態を持たない設計、ファンアウトを選べる。", points: [5, 6, 7, 8, 9] },
    { title: "非同期処理の設定を覚える", goal: "SQSの重要な設定、SNSのフィルタ、EventBridgeの連携、Step Functionsの種類、Lambdaの同時実行を選べる。", points: [10, 11, 12, 13, 14] },
    { title: "壊れにくい部品の作り方を理解する", goal: "コンテナの選び方、キャッシュ、再試行の安全性、流量の調整、サービスの分け方、配信の違いを説明できる。", points: [15, 16, 17, 18, 19] },
    { title: "Webとサーバーレスの定番構成を覚える", goal: "配信、3層Web、サーバーレスAPI、非同期の画像処理、コンテナWebの構成図を思い描ける。", points: [20, 21, 22, 23, 24] },
    { title: "イベントと移行の定番構成を覚える", goal: "イベント連携、バッチ処理、マルチテナント、移行方式、Amazon MQ、移行計画の道具を選べる。", points: [25, 26, 27, 28, 29, 30] },
    { title: "キューの細かい使い方を区別する", goal: "FIFOの順番と重複排除、大きなデータの渡し方、SQSとKinesisの違いを選べる。", points: [31, 32, 33] },
    { title: "端での処理とコンテナの権限を覚える", goal: "CloudFront FunctionsとLambda@Edge、ECSのタスクロールと実行ロールを区別できる。", points: [34, 35] },
  ],
  "2.2": [
    { title: "障害に備える置き方と復旧目標を知る", goal: "単一障害点の見つけ方、Multi-AZとレプリカの違い、RTOとRPO、災害対策の4方式を選べる。", points: [0, 1, 2, 3, 4] },
    { title: "障害時の逃がし先と複製の方法を知る", goal: "リージョン間の複製、クロスゾーン、Route 53の振り分け、RDS Proxy、S3の複製を選べる。", points: [5, 6, 7, 8, 9] },
    { title: "復旧手段と被害を広げない工夫を知る", goal: "DynamoDBの復旧、バックアップ計画、障害の閉じ込め、上限の確認、X-Rayの使い方を選べる。", points: [10, 11, 12, 13, 14] },
    { title: "現実の制約の中で止めない工夫を知る", goal: "変更できないアプリの守り方、守る範囲の決め方、コードでの環境作成、AWS側の障害の知り方を選べる。", points: [15, 16, 17, 18] },
    { title: "サーバーと配信元の切り替えを覚える", goal: "Elastic Disaster Recovery、CloudFrontのオリジンフェイルオーバー、台数を変えるときの待ち時間を選べる。", points: [19, 20, 21] },
    { title: "RDSとS3を別リージョンへ逃がす", goal: "RDSの別リージョンのレプリカとバックアップ複製、S3マルチリージョンアクセスポイントを選べる。", points: [22, 23] },
    { title: "異常の自動対応と安全な切替を知る", goal: "CloudWatchアラームの動き方と、ブルー/グリーンとカナリアの切り替えを選べる。", points: [24, 25] },
  ],
  "3.1": [
    { title: "S3とEBSとEFSの違いを区別する", goal: "3つの保存形式と、S3・EBS・EFSがそれぞれ向いている使い方を説明できる。", points: [0, 1, 2, 3] },
    { title: "S3の性能と移行の方法を覚える", goal: "FSxの出番、大量データの運び方、S3を速くする工夫、バージョニングを選べる。", points: [4, 5, 6, 7] },
    { title: "ディスクの種類と性能を選び分ける", goal: "EBSの種類、マルチアタッチの条件、消える一時ディスク、EFSの設定を選べる。", points: [8, 9, 10, 11] },
    { title: "FSxと社内連携の保存先を選ぶ", goal: "FSxの4種類、Storage Gateway、DataSyncとSnow、アクセスポイント、ハイブリッド構成を選べる。", points: [12, 13, 14, 15, 16] },
    { title: "社内の装置と復元と高速な置き場を知る", goal: "ボリュームゲートウェイの2つの型、高速復元とごみ箱、FSx for Lustreの2つの型を選べる。", points: [17, 18, 19] },
  ],
  "3.2": [
    { title: "EC2とLambdaとコンテナを選び分ける", goal: "EC2の管理範囲と買い方、Auto Scaling、Lambdaの制限、コンテナの動かし方を選べる。", points: [0, 1, 2, 3, 4] },
    { title: "サーバーの種類と置き方を選ぶ", goal: "その他の計算サービス、インスタンスの型、配置の方法、休止、増減のルールを選べる。", points: [5, 6, 7, 8, 9] },
    { title: "起動方法と大量処理の基盤を選ぶ", goal: "起動テンプレート、Lambdaの設定と起動のきっかけ、コンテナの置き場所、BatchとEMRを選べる。", points: [10, 11, 12, 13, 14] },
    { title: "手軽な実行環境と運用の道具を知る", goal: "手軽な公開サービス、Outposts と Snowball Edge、増減の指標、Systems Manager、VMware Cloud on AWS、Service Catalog、Grafana、Prometheusを選べる。", points: [15, 16, 17, 18, 19, 20] },
    { title: "起動の確保と中断と監視の方法を覚える", goal: "容量の予約、スポットの中断への備え、ライフサイクルフック、メモリの監視を選べる。", points: [21, 22, 23, 24] },
    { title: "LambdaのVPC接続とAMIの複製を覚える", goal: "VPCにつないだLambdaの外向きの通信と、AMIの作成とリージョン間コピーを選べる。", points: [25, 26] },
  ],
  "3.3": [
    { title: "表のDBとキーのDBを選び分ける", goal: "RDBとNoSQLの違い、RDSとAurora、Multi-AZとレプリカ、DynamoDBの強みを説明できる。", points: [0, 1, 2, 3] },
    { title: "速くする工夫と特別なDBを覚える", goal: "キャッシュの種類、分析用DB、特別な形のデータ向けDB、RDSのエンジンを選べる。", points: [4, 5, 6, 7] },
    { title: "AuroraとDynamoDBの要点を覚える", goal: "Auroraの特徴、時点復旧、パーティションキーの設計、索引とストリームを選べる。", points: [8, 9, 10, 11] },
    { title: "キャッシュと分析と移行の道具を選ぶ", goal: "RedisとMemcached、Redshift、Athena・Glue・EMR、目的別DB、DMSとSCTを選べる。", points: [12, 13, 14, 15, 16] },
    { title: "DBの整合性と複製と書き出しを覚える", goal: "強い整合性とトランザクション、Auroraのクローンと巻き戻し、DynamoDBのバックアップと書き出しを選べる。", points: [17, 18, 19] },
  ],
  "3.4": [
    { title: "VPCの基本と利用者への届け方を知る", goal: "VPCとサブネット、経路とゲートウェイ、ロードバランサーの種類、Route 53、CloudFrontを選べる。", points: [0, 1, 2, 3, 4] },
    { title: "社外とのつなぎ方とIPの決め方を知る", goal: "Global Accelerator、VPNと専用線、エンドポイント、IPの範囲、使えないIPの数を答えられる。", points: [5, 6, 7, 8, 9] },
    { title: "VPC同士と社内との経路を決める", goal: "経路の優先順位、ピアリングとTransit Gateway、VPN、専用線の冗長化、PrivateLinkを選べる。", points: [10, 11, 12, 13, 14] },
    { title: "障害時の切替と配信の守り方を知る", goal: "ヘルスチェックでの切替、OAC、Global Acceleratorの出番、ALBの振り分けを選べる。", points: [15, 16, 17, 18] },
    { title: "ロードバランサーと通信調査を覚える", goal: "NLBとGWLB、通信性能を上げる工夫、届かない原因の調べ方を選べる。", points: [19, 20, 21] },
    { title: "名前解決とCloudFrontとIPv6を知る", goal: "社内とVPCの名前解決、署名付きURLとCookie、IPv6の外向きだけの通信を選べる。", points: [22, 23, 24] },
    { title: "専用線の入口とVPCの共有を覚える", goal: "Direct Connectの仮想インターフェースとゲートウェイ、VPC共有を選べる。", points: [25, 26] },
  ],
  "3.5": [
    { title: "流れるデータの受け方と変換を知る", goal: "Kinesis Data Streams、Firehose、MSK、Glue、AthenaとEMRを選び分けられる。", points: [0, 1, 2, 3, 4] },
    { title: "移行と可視化とデータレイクを理解する", goal: "移行と転送の道具、QuickSight、データレイク、Kinesisの関連サービス、Athenaの節約を選べる。", points: [5, 6, 7, 8, 9] },
    { title: "順序保証とAIとデータ取込を知る", goal: "順序と重複の保証、AIの完成品サービス、動画の変換、IoTのデータ収集、AppFlowとData Exchangeを選べる。", points: [10, 11, 12, 13, 14] },
    { title: "Kinesisの性能とログ検索を知る", goal: "シャードの上限と拡張ファンアウト、OpenSearchの出番を説明できる。", points: [15, 16] },
  ],
  "4.1": [
    { title: "保存クラスごとの料金の差を覚える", goal: "S3のクラス、最低保存期間と取り出し料金、EBSの課金、EFSとFSxの節約を説明できる。", points: [0, 1, 2, 3] },
    { title: "保存の無駄を自動で減らす方法を知る", goal: "費用の見える化の道具、Intelligent-Tiering、ライフサイクル、Requester Paysを選べる。", points: [4, 5, 6, 7] },
    { title: "バックアップと転送の費用を減らす", goal: "バックアップの保持、転送料金の境目、データ量の減らし方、スナップショットの長期保存、CURでの詳細分析を選べる。", points: [8, 9, 10, 11, 12] },
    { title: "S3の使われ方を調べて見直す", goal: "Storage Lensとストレージクラス分析を使い分けて、保存クラスを決められる。", points: [13] },
  ],
  "4.2": [
    { title: "EC2の買い方と大きさを見直す", goal: "割引の種類、適正サイズ、動かす時間の調整、サーバーレスの料金、Gravitonを選べる。", points: [0, 1, 2, 3, 4] },
    { title: "費用の監視と止める仕組みを作る", goal: "使いすぎの通知、リージョンと環境の選び方、Dedicated Hosts、自動停止を選べる。", points: [5, 6, 7, 8] },
    { title: "RIの種類と組織での割引の共有を知る", goal: "スタンダードとコンバーティブル、リージョン単位とAZ単位、一括請求の割引の共有を選べる。", points: [9, 10] },
  ],
  "4.3": [
    { title: "DBの料金の決まり方と選び方を知る", goal: "RDSとAuroraの課金、Serverless v2、DynamoDBの容量モード、読み取りの逃がし方を選べる。", points: [0, 1, 2, 3] },
    { title: "分析とバックアップの費用を減らす", goal: "Redshift Serverless、スナップショットの整理、TTL、RDSの停止の注意点を選べる。", points: [4, 5, 6, 7] },
    { title: "DBの割引とストレージを選ぶ", goal: "長期割引、キャッシュを入れる判断、DBのストレージの種類を選べる。", points: [8, 9, 10, 11] },
  ],
  "4.4": [
    { title: "通信料金がかかる場所と減らし方を知る", goal: "料金がかかる境目、NATの二重課金、エンドポイント、CloudFront、専用線、リージョン間複製を説明できる。", points: [0, 1, 2, 3, 4, 5] },
    { title: "置き場所とつなぎ方で通信費を減らす", goal: "同じAZへの配置、AZごとのNAT、ピアリングとTGWの料金、専用線の帯域、原因の調べ方を選べる。", points: [6, 7, 8, 9, 10, 11] },
    { title: "公開IPv4アドレスの料金を知る", goal: "使用中でも未使用でも公開IPv4に料金がかかることと、減らし方を説明できる。", points: [12] },
  ],
};
window.SECTIONS = SECTIONS;
