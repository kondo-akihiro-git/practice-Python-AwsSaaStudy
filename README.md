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

## 画面（5つだけ）
1. ホーム — 今日やることと進み具合
2. 攻略ノート — 14タスク＋基礎を1画面ずつ（全15ノート）
3. 問題演習 — 全330問から選んで解く。間違えた問題は自動で記録
4. 模擬試験 — 本番と同じ配分・時間。80%を目標に判定
5. マイページ — ブックマーク・履歴・バックアップ

各画面はスクロールせず、1画面に収まります。
重要語は**赤太字**、特に大事な語は<span>黄色マーカー</span>、数値は下線で強調します。

## 学習データ
ブラウザの **localStorage** に保存します（IndexedDB は使いません）。
Mac の Safari / Chrome でも同じように動きます。
バックアップはマイページの「エクスポート / インポート」で JSON ファイルに保存できます。
ポートが変わると保存領域も変わるため、引っ越しはエクスポート/インポートを使ってください。

## 収録内容
- 攻略ノート 15（14試験タスク＋基礎）、教材 76 件
- 問題 330 問（複数選択 64 問）。正解・全選択肢の解説つき
- サービス 111 件、用語 171 件、比較 25 件、構成 18 件（データとして収録）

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
このシステムの模擬試験得点は公式スコアではありません。80%を合格ラインの目安にしてください。
