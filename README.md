# AWS SAA Study System

AWS Certified Solutions Architect – Associate（SAA-C03）合格を目指す日本語学習システム。
HTML/CSS/JS + Python 標準ライブラリでローカル動作。ビルド不要、外部 API 不使用。

## 起動方法
```bash
cd /home/akihiro/work/CopilotWork/practice-Python-AwsSaaStudy
./launcher/start.sh
```
ブラウザが自動で開きます（`http://127.0.0.1:8765/`）。
二重起動は防止されます。**停止操作は不要**です。ブラウザを閉じると、
約3分後にサーバーも自動で終了します。

デスクトップアイコンの作成:
```bash
./launcher/install_desktop.sh
```

## 画面（左目次＋1画面）
1. 左の目次 — 76ページを入れ子にせず1列に並べる。ページ名は「何を覚える／理解する／区別するか」が分かる1行の文
2. 画面 — 1画面に1ポイント。ページ内のポイントは番号タブと ← → で切り替え、覚えたらチェック

全308ポイントを76ページにまとめました。ページを細かく開かずに済むよう、
同じテーマのポイントは1ページに載せています。学習する内容は減らしていません。

各ポイントは「なぜ大事か」「要点」「具体的には」「身近なたとえ」「試験での見分け方」の
5つの箱で説明します。AWSをまったく知らない小学6年生から読めるように、言葉の意味から書いています。

色は黒・灰とアクセントの青だけ。重要語は青の太字、特に大事な語は太字＋下線で強調します。
縦にも横にもスクロールしません（画面に収まるよう文字の大きさを自動調整）。小さい画面では目次を引き出しにします。

## 学習データ
「覚えた」チェックだけをブラウザの **localStorage**（キー `awsSaaStudy.v2`）に保存します。
IndexedDB は使いません。Mac の Safari / Chrome でも同じように動きます。
ポートが変わると保存領域も変わるため、学習データは自動では引き継がれません。

## 収録内容
- ノート 15冊・308ポイント・76ページ（14試験タスク＋基礎）。各ポイントに why / what / how / example / exam
- 教材 76 件、サービス 111 件、用語 171 件、比較 25 件、構成 18 件（データとして保持）
- 問題 330 問（複数選択 64 問）はデータとして保持し、現在の画面には出さない

## 確認コマンド
```bash
python3 scripts/validate_content.py
python3 -m unittest discover tests
python3 scripts/build_report.py       # 網羅レポート・試験範囲対応表
python3 scripts/check_sources.py      # 出典 URL の到達性（ネットワーク必要）
```

## ディレクトリ構成
`docs/`, `app/`, `content/`, `launcher/`, `scripts/`, `tests/`, `reports/`

## ドキュメント
- `PROJECT_STATUS.md`: 現在の状態・既知の制約
- `TODO.md`: 完了項目と継続作業
- `DEVELOPMENT_LOG.md`: 作業履歴
- `HANDOVER.md`: 引き継ぎ手順
- `DECISIONS.md`: 設計判断
- `AGENTS.md`: 開発ルール

## 注意
このシステムは学習用の教材であり、合格を保証するものではありません。
問題演習・模擬試験・マイページ・直前暗記は v2.0.0 で画面から外しました（データは保持）。
