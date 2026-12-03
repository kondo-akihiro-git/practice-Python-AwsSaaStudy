# 意思決定記録

## 2026-12-01 Phase 0 環境調査と決定

- 環境: Ubuntu 24.04.5 / Python 3.12.3 / git 2.43 / gh 2.45（kondo-akihiro-git で認証済み、scope: repo, workflow）。Node.js/npm なし（不要な構成にした）。ブラウザ: Firefox, Chromium。デスクトップは `~/デスクトップ`。
- Work ディレクトリ: 開発の作業場所は `/home/akihiro/work/CopilotWork`（既存の ShareFile, VoiceReport 等が同階層）。ここの直下に独立ディレクトリを作成。
- 命名: 既存リポジトリが `practice-<技術>-<名前>`（ローカルは PascalCase ディレクトリ）の規約のため踏襲。正規リポジトリは `practice-Python-AwsSaaStudy`、ディレクトリ `/home/akihiro/work/CopilotWork/practice-Python-AwsSaaStudy`。旧 `AwsSaaStudySystem` から実装を移設して統合した。
- 可視性: 指示書の「原則 Private」に従い **Private** で作成。
- 既存の `/home/akihiro/work/AWS-SAA`（`practice-AWS-StudyForSAA`、個人メモ）には触れていない。
- 試験情報: 公式試験ガイド SAA-C03 v1.1（PDF 更新 2025-02-08）を取得。65問（採点対象50＋対象外15）、130分、合格スコア720（100〜1000）、4分野（30/26/24/20%）、タスク14個。公式サイトで 130 分・65 問を確認。
- 範囲外: Amazon Lightsail は公式ガイドの範囲外（指示書は調査対象に含めていた）。サービス辞典には「試験範囲外」と明記して収録。
- AIクレジット: 残量は CLI から確認できないため「不明」扱い。サブエージェントは用途別に絞って並列実行。
- ポート: 8765 を既定（既存は 8000/8443 等）。IndexedDB はオリジン別のため固定ポートにし、変更時は警告＋エクスポート/インポートで移行。
- Mac: 起動処理は `launcher/` に分離。データは JSON。Mac 用インストーラーは未作成（将来対応）。
- 技術: 依存ゼロ（標準ライブラリ＋素の JS）。履歴は IndexedDB。構成図は layers/flows から SVG を自動生成。
- 試験カバレッジはタスク単位（14）で教材・問題を対応付け、公式ガイドの Knowledge/Skills 各項目は `docs/EXAM_COVERAGE.md` に列挙し、キーワード照合の目安を示す（項目単位の完全な手動突合は未完了と明記）。

## 2026-12-03 UI・保存方式の再設計

- 読者を小学6年生とし、メニューを5画面へ削減。全画面スクロールなし（1画面完結）。
- 出典・関連教材はデータには残すが、学習画面には表示しない。
- 保存は IndexedDB をやめ、Mac でも扱いやすい localStorage に統一（`app/assets/js/store.js`）。
- 停止アイコンと `launcher/stop.sh` を廃止。`/api/ping` を15秒ごとに送り、
  180秒来なければサーバーが自動終了する。
- 攻略ノート（15枚）と直前暗記（20項目）を新設し、重要語は赤太字・黄色マーカー・下線で強調。

## 2026-12-03 v2.0.0 ノート中心への再設計

- 画面を「ノート一覧」と「ノート」の2つに絞る。問題演習・模擬試験・マイページ・直前暗記はUIとJSを削除し、JSONは保持する。
- ノートは15冊・96ポイント。1ポイント＝1画面のスライド形式で、why / what / how / example / exam の5項目を持つ。
- チェックはポイント単位（キー `ノートID#連番`）。localStorage の `awsSaaStudy.v2` に配列で保存する。
- 進捗はノート別と全体（96ポイント）の両方を表示。チェックは再読み込み後も復元する。
- 端末差を吸収するため、PCは1画面固定、幅900px以下は縦スクロールを許可する。
