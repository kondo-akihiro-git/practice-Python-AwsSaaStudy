# DEVELOPMENT_LOG.md

## 2026-12-06 v2.10.0 名前だけの列挙に説明を追加、目次をクリックで開閉
- 全ポイントの要点と具体的にはを点検し、名前だけが並んでいた7か所に短い意味を追加(Glacierの3種類、ElastiCacheの3方式、守りの4層、Route 53のシンプルと複数値回答、EFSのバースト、別リージョンへの複製4方法)。
- PCの目次は「目次」の帯を押して開閉する形に変更。開いている間は帯をつかんで左右に動かすと幅が変わり(220px〜画面の半分)、本文はその分右へずれる。
- 目次を開いている間は「目次」の帯を消し、目次の右はしをつかんで幅を変え、左はし(120px未満)まで動かすと閉じる形に変更。
- 要点も試験での答え方と同じく薄い青の背景で囲み、覚える部分をそろえた。
- 確認: validate 0件、unittest OK。1920×1000で目次を開いた状態でも全99ページがスクロールなし。

## 2026-12-06 v2.9.0 見出し名の変更、6本柱の説明、目次の出し入れ、検索
- 5項目目の見出しを「試験での見分け方」から「試験での答え方」へ。見出しは改行させない(列の幅を中身に合わせる)。
- 「Well-Architectedの6本柱」に名前しかなかったため、各柱の意味を書いたポイント「6本柱がそれぞれ何を目指すかを覚える」を追加(408→409ポイント)。根拠はWell-Architectedフレームワーク公式の柱の定義。
- PCの目次は左に引っこめ、左はしの「目次」の帯にカーソルを合わせると出て、離れると引っこむ形に。「目次を隠す」「前のページ」「次のページ」のボタンは削除(←→キーは残す)。
- 右上の虫めがねで検索欄を出し、キーワードで全ポイントを検索。結果からページを開くと、当たったカードを枠で示す。
- 確認: unittest OK。1920×1000で全99ページがスクロールなし(最小倍率0.94)。見出しの改行なし。カーソルでの目次の出し入れ、検索から移動、375×812の引き出しを確認。

## 2026-12-06 v2.8.0 強調を試験に出やすい語だけに絞り、目次の表示切り替えを追加
- 全408ポイントの太字を見直し、1876か所から272か所へ。1ポイントに決まった数を入れず、出題されやすい語や数値だけを残した(0個のポイントもある)。説明の主語のサービス名や文全体の強調はやめた。
- 出題されやすさの目安: 公式の試験ガイドの配点(セキュリティ30%など)と、学習サイト3件(dev.to の受験記2件、Digital Cloud Training の試験対策ページ)で多く挙がる論点
  (S3のストレージクラスと最低保存期間、Multi-AZとリードレプリカ、SQSとSNSによる疎結合、VPCエンドポイント、SGとNACL、KMS、CloudFrontとGlobal Accelerator、EC2の買い方など)。
- 言い換えの付け方を修正: 「VPC(…)エンドポイント」のように語の途中に入らないようにし、「〜という」で説明済みの語には付けない。SCPの言い換えを「組織全体のルール」にし、構成図のマルチアカウントの要点を読みやすく書き直した。
- PCで目次を「目次を隠す」ボタンで隠せるようにした(状態は localStorage の awsSaaStudy.ui に保存)。隠すと本文が広がり、文字が大きくなる。
- 確認: validate 0件、unittest 18件OK(強調は1ポイント3個まで、主語の強調なしをテストに追加)。1920×1000で目次ありは最小倍率0.88、目次なしは0.94、全99ページでスクロールなし。

## 2026-12-06 v2.7.0 1ページ全ポイント表示、記号の整理、サービスの基本と構成図を追加
- 画面: ページ内の全ポイントをカードで1画面に表示(タブ切り替えを廃止)。App.fit が列数1〜3と文字倍率を選ぶ。URLは #/note/<ノートID>/<ページ番号>。
- 読む順番を なぜ大事か→要点→身近なたとえ→具体的には→試験での見分け方 に変更。要点と試験を強調し、ほかは灰色。
- 記号: 本文とゴールの並列の「・」179か所を「と」「や」や文の分割へ書き換え、「例：」をやめ、全角括弧約1000組を半角へ。テストで再発を防止。
- 追加: サービスの基本(82サービス、17ページ)と、よく出る構成図(18構成、6ページ。箱と矢印の図付き)。308→408ポイント、76→99ページ。
- 根拠の確認(2026-12-06): Lambdaの出来事で動く関数は2026-11から最大30分、S3の1ファイルは最大50TB、Snowball Edgeは2025-11販売終了と2026-12-31サポート終了、
  Timestream for LiveAnalyticsは新規受付終了、Security Hubは新版が一般提供され旧版はSecurity Hub CSPMに改名、ACMの持ち出し可能な証明書は有料(各AWS公式ページ)。
- 既存ノートの「SNS」が交流サイトを指す2か所を「交流サイト(SNS)」にし、Amazon SNSと区別。
- 確認: validate 0件、unittest 17件OK。1920×1000で全99ページがスクロールなし(最小倍率0.88、構成図のはみ出し0、目次は全て1行)。375×812は1列で縦スクロールのみ。

## 2026-12-05 v2.6.0 全ポイントとページのゴールを「その項目だけ読んでも分かる」文に書き直し
- 読者はAWSという単語以外を知らない前提に合わせ、全308ポイントの5項目（なぜ大事か/要点/具体的には/身近なたとえ/試験での見分け方）を書き直した。
- 各項目で主語（何の話か）を省かない。略語・専門語には毎回短い言い換えを添える（例 AZ（データセンター））。矢印の略記をやめ「試験の問題文に…とあれば、答えは…です」の文にした。
- 76ページのゴール文も、何を・どう選べるようになるかを省略せず書いた。事実・数値・タイトルは変えていない。
- 確認: validate 0件、unittest 15件OK、1024×768（最小倍率0.84）と 375×812（最小0.68）で全308ポイントがスクロールなし。

## 2026-12-05 v2.5.0 見出し語の見直しと頻出の不足論点を追加
- 見出し語を「なぜ必要？/それは何？/どう動く？/たとえると/試験ではこう問われる」から「なぜ大事か/要点/具体的には/身近なたとえ/試験での見分け方」へ。区別・判断型の見出しにも合う語にし、背景（なぜ大事か）を先頭に残した。
- 頻出なのに無かった論点を優先度順に9ポイント追加（299→308、71→76ページ）: IAMデータベース認証、ALBのSNI、暗号化スナップショットの共有（カスタマー管理キー）、S3 Batch Operations、CloudWatchアラームとメトリクスフィルター、ブルー/グリーンとカナリア、VPC内Lambdaの外向き通信、AMIの作成とリージョン間コピー、公開IPv4の料金。
- 根拠: 各公式ドキュメント（Lambda VPC、EBS/RDSスナップショット共有、CloudWatch、RDS Blue/Green、CodeDeploy、RDS IAM認証、ALB HTTPSリスナー、S3 Batch Operations、VPC料金、AMIコピー）。
- 確認: validate 0件、unittest 15件OK、1024×768 と 375×812 で全308ポイントがスクロールなし。

## 2026-12-05 v2.4.1 提供終了・改名サービスの反映（隠しJSONとノート）
- 根拠: AWS General Reference の保守段階・完全終了の一覧、Snowball・Data Pipeline・S3 Select・Forecast・Migration Hub・X-Ray・サポートプランの公式ページ。
- content/ JSON: QuickSight→Quick Sight。Snowball Edge は2026-12-31サポート終了、Snowcone・Snowmobile は終了。
  S3 Select・Glacier Vault Lock・FSx File Gateway・Simple AD・Audit Manager・CloudTrail Lake・Data Pipeline・Migration Hub/ADS・
  Kendra・Forecast・Fraud Detector は新規受付終了。Proton・Pinpoint・MediaStore は終了。Timestream は InfluxDB 版、X-Ray SDK は OpenTelemetry。
- notes.js: Snowball Edge のサポート終了日、Timestream、Kendra を追記。
- exam_guide.json: 公式の in_scope_services は原文のまま保持し、service_status_notes に14サービスの現状（終了・新規受付終了・改名）と出典を追加。
- 問題JSON: Snowball Edge が正解の2問と Timestream が正解の1問の解説に、現在の提供状況を追記（試験の正解は変えない）。
- 確認: validate 0件、unittest 15件OK、1024×768 と 375×812 で全299ポイントがスクロールなし。

## 2026-12-05 v2.4.0
- 9割合格を目標に、よく問われる応用論点を40ポイント追加（259→299ポイント、56→71ページ。問題演習は追加しない）:
  ABAC・IAM Roles Anywhere・RCP、Session Manager/Instance Connect Endpoint・Config自動修復、エンベロープ暗号化とS3バケットキー・
  KMS自動ローテーション・S3オブジェクト所有者、SQS FIFO・大きなメッセージ（上限1 MiB）・SQSとKinesis・CloudFront Functionsと
  Lambda@Edge・ECSのタスクロール、Elastic Disaster Recovery・オリジンフェイルオーバー・登録解除の遅延と猶予期間・RDSの別リージョン・
  S3マルチリージョンアクセスポイント、ボリュームゲートウェイ・FSR/ごみ箱・FSx for Lustre、キャパシティ予約・スポット中断・
  ライフサイクルフック・CloudWatchエージェント、DynamoDBの整合性/トランザクション/エクスポート・Auroraクローン/バックトラック、
  Route 53 Resolver・署名付きURL/Cookie・Egress-only IGW・DXのVIFとゲートウェイ・VPC共有、Kinesisシャード/拡張ファンアウト・
  OpenSearch、Storage Lens、RIの種類と範囲・一括請求、DynamoDB Standard-IA、無料の転送経路
- 全299ポイントを7分割して公式ドキュメントと突き合わせ（2026-12-05時点）。主な修正:
  サポートプラン（Business Support+/Unified Operations、Developer・Businessは2027-01-01終了）、App Runner→ECS Express Mode、
  Snowball Edge・FSx File Gateway・Audit Manager・Migration Hubの新規受付終了、SSE-Cは新規バケットで既定無効、
  X-Ray SDK→OpenTelemetry、QuickSight→Quick Sight、Kinesis Data Analytics SQL終了、Elastic Transcoder終了、
  Database Savings Plans、EBS gp3a、Global Acceleratorの切替は1分未満、フローログの送り先にFirehose ほか
- 未修正: 非表示の教材JSON（content/）には一部の旧サービス名が残る（UIには出さない）
- ブラウザ確認: 1280×680で全299ポイントが収まる（最小縮小0.92）、375×812も最小0.72で収まる。目次71件は全て1行
- テスト 15 OK / 検証 0エラー。VERSION 2.4.0

## 2026-12-05 v2.3.0
- 目次を入れ子にせず、56ページを1列で表示。ページ名は1行に収まる「何を覚える／理解する／区別するか」の文に改訂し、各ページに「ゴール」を追加
- 全249ポイントの見出しと本文（なぜ必要／それは何／どう動く／たとえ／試験）を全面改訂。コロンを使った見出しを廃止
- 1画面1ポイントに変更（ページ内は番号タブと ← →）。`App.fit()` で縦横スクロールをなくす
- 配色を黒・灰＋アクセント青1色に削減
- 事実の見直し: KMS と CloudHSM の FIPS 記述、QLDB・Elastic Transcoder の提供終了、クラウド設計原則を Well-Architected の一般原則に修正
- テスト追加: 見出しのコロン禁止・目次1行・ゴール必須（15 tests OK / 検証 0エラー）
- ブラウザ確認: 1366×768・1280×680 で全249ポイントが縮小なしで収まる。375×812 は文字80〜88%で収まる。チェック保存、← → のページまたぎ
- 公式ドキュメント（AWS公式の約100ページ）と主要な数値・仕様を突き合わせ、古くなっていた記述を修正:
  Lambda の最大実行時間 15分→30分、S3 オブジェクトの最大サイズ 5TB→50TB、Aurora グローバルの切替 1分→数分
  （隠しデータの教材・サービス・比較・問題にも同じ修正を反映）
- 公式試験ガイドの対象サービス一覧と照合し、不足していた Directory Service・Client VPN・Detective・Artifact・Audit Manager・
  Amazon MQ・Migration Hub・Application Discovery・VMware Cloud on AWS・Service Catalog・Grafana・Prometheus・AppFlow・
  Data Exchange・CUR・Lex・Kendra・S3 Express One Zone を追加（249→259ポイント）
- VERSION 2.3.0

## 2026-12-03 v2.2.0
- 左サイドバーに 分野 → ノート → ページ の階層目次を実装（`sections.js` を追加）
- 249ポイントを56ページへ集約。1ページに4〜6ポイントを載せ、学習量は維持
- 全249ポイントのタイトルを、機能の意味・必要性・試験での問われ方が伝わる表現へ改訂
- ページ別・ノート別・全体の進捗と、ポイント単位のチェックを両立
- 前後ページ移動、← → キー、モバイルの引き出し目次を実装
- 56ページが全ポイントを重複なく覆うテストを追加（14 tests OK / 検証 0エラー）
- ブラウザ確認: 1366×700 / 1024×768 / 390×844、チェック復元、ページ移動
- VERSION 2.2.0

## 2026-12-01
- Phase 0 完了: Ubuntu 24.04.5 LTS, Python 3.12.3, Node v26, Git, gh (kondo-akihiro-git)
- Workディレクトリ: /home/akihiro/work, CopilotWork配下に作成
- システム名決定: practice-Python-AwsSaaStudy
- ディレクトリ構成作成
- docs/DETAILED_DESIGN.md 保存
- AGENTS.md, README.md, PROJECT_STATUS.md, TODO.md, HANDOVER.md, DECISIONS.md, .gitignore 作成
- GitHub private リポジトリ作成・初回 push

## 2026-12-02
- 既存の近完成実装（AwsSaaStudySystem）から app/content/launcher/scripts/tests/docs を移設
- 不足サービス 8 件を追加（ElastiCache, Redshift, DocumentDB, Neptune, Keyspaces, QLDB, RDS Proxy, Timestream）
- 用語 85 件の出典を補完、問題 1 件の出典欠落を修正
- 公式 in-scope サービスとの突合で不足 10 件を追加（SAR, ECS/EKS Anywhere, EKS Distro, Device Farm, Managed Grafana, Managed Prometheus, Console, Elastic Transcoder, Kinesis Video Streams）
- 出典 URL の到達性を全件チェック（415 URL / 全件 200）。404 だった 13 URL を公式の正しい URL に修正
- 公式情報との突合で QLDB（2025-07-31 終了）、Elastic Transcoder（2025-11-13 終了、後継 MediaConvert）、EKS Distro を確認し `researched` に更新（`docs/CONTENT_REVIEW.md`）
- ランダム 4 問の正解・解説の整合を目視確認
- 教材を開いたときだけ閲覧回数が増えるよう修正（ブックマーク再描画で増えない）
- サーバー停止時の SIGTERM デッドロックを修正（shutdown を別スレッドで実行）
- JSON インポート時の回答履歴の重複を防止
- デスクトップアイコンをモノクロ（symbolic）に変更
- `scripts/build_report.py` で網羅レポート・試験範囲対応表を生成
- `scripts/check_sources.py` を追加（出典 URL 到達性チェック）
- `python3 scripts/validate_content.py`: エラー 0 / 警告 0
- `python3 -m unittest discover tests`: 11 tests OK
- ブラウザで全主要画面・演習・模擬試験・エクスポート/インポート・起動停止を確認
- VERSION 1.0.0

## 2026-12-03
- 小学6年生向けにUIを再設計。メニューを5画面（ホーム / 攻略ノート / 問題演習 / 模擬試験 / マイページ）へ削減
- 攻略ノート15枚（14タスク＋基礎）と直前暗記20項目を新設
- 全画面スクロールなし。赤太字・黄色マーカー・下線で重要点を強調
- 出典・関連教材を学習画面から非表示（データには保持）
- IndexedDB を廃止し localStorage へ移行（`app/assets/js/store.js`、Mac対応）
- 停止アイコン・`stop.sh` を廃止。`/api/ping` の監視でブラウザ終了から約3分後に自動停止
- 旧 `db.js` / `diagram.js` を削除
- ノートの専門語に小学6年生向けの短い言い換えを追加
- 全14タスクのノート存在と問題5問以上をテストで保証
- `python3 scripts/validate_content.py`: エラー 0 / 警告 0
- `python3 -m unittest discover tests`: 13 tests OK
- ブラウザ確認: 全15ノート・全スライド、演習、模擬試験、用語ポップアップ、localStorage 保持、自動停止
- VERSION 1.1.0

## 2026-12-03 v2.0.0
- 画面をノート一覧とノートの2つに再設計。問題演習・模擬試験・マイページ・直前暗記のUIとJSを削除（JSONは保持）
- ノートを15冊・96ポイントへ全面執筆。各ポイントに why / what / how / example / exam を追加
- 1ポイント＝1画面のスライド形式。← → キーで移動、最後は一覧へ戻る
- ポイントごとの「覚えた」チェック、ノート別・全体（96）の進捗バーを実装
- チェック状態を localStorage `awsSaaStudy.v2` に保存し、再読み込み後に復元
- `util.js` / `store.js` / `views.js` / `app.js` / `index.html` / `style.css` を新UI向けに整理、`stats.js` を削除
- PC（1366×700 / 1280×720 / 1024×768）で1画面表示、幅900px以下は縦スクロールを確認
- 全96ポイントの表示・空欄なし、チェック保存、進捗更新をブラウザで確認
- `python3 scripts/validate_content.py`: エラー 0 / 警告 0
- `python3 -m unittest discover tests`: 13 tests OK
- VERSION 2.0.0

## 2026-12-03 v2.1.0
- ノートを96 → 249ポイントへ拡充し、全14試験タスクを網羅
- 基礎・IAM・セキュリティ・データ保護・スケーリング・DR・ストレージ・コンピュート・DB・ネットワーク・データ分析・コストの各領域に、比較・制限値・購入オプション・監査・移行を追加
- 定番構成8パターン（3層Web、サーバーレスAPI、非同期画像処理、コンテナWeb、イベント連携、バッチ分析、マルチテナントSaaS、移行）を追加
- 不要な重複ポイントを削除し、全ポイントのタイトル重複ゼロを確認
- AI/ML・メディア・IoTのサービスも追加
- テストを各冊8ポイント以上・全体240ポイント以上・5項目の同数性を検査するよう強化
- `python3 scripts/validate_content.py`: エラー 0 / 警告 0
- `python3 -m unittest discover tests`: 13 tests OK
- ブラウザ確認: 全249ポイントの表示・空欄なし、一覧の総数249、チェックと進捗
- VERSION 2.1.0
