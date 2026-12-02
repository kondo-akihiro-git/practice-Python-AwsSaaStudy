# AWS SAA Study System

AWS Certified Solutions Architect – Associate（SAA-C03）合格を目指す日本語学習システム。
HTML/CSS/JS + Python 標準ライブラリでローカル動作。ビルド不要、外部 API 不使用。

## 起動方法
```bash
cd /home/akihiro/work/CopilotWork/practice-Python-AwsSaaStudy
./launcher/start.sh
```
ブラウザが自動で開きます（`http://127.0.0.1:8765/`）。
二重起動は防止され、停止は `./launcher/stop.sh` またはデスクトップの停止アイコンです。

デスクトップアイコンの作成:
```bash
./launcher/install_desktop.sh
```

## 主な機能
- 教材 76 件、サービス辞典 111 件、用語 171 件、比較 25 件、構成 18 件
- 問題 330 問（複数選択 64 問）。正解・全選択肢の解説・出典つき
- 問題演習、間違えた問題、苦手分野の復習、ブックマーク
- 模擬試験（分野比率、タイマー、見直しフラグ、中断再開、分野別結果）
- 横断検索、学習履歴、IndexedDB 保存、JSON エクスポート/インポート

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
- `TODO.md`: 完了項目と継続レビュー
- `DEVELOPMENT_LOG.md`: 作業履歴
- `HANDOVER.md`: 引き継ぎ手順
- `DECISIONS.md`: 設計判断
- `AGENTS.md`: 開発ルール

## 注意
コンテンツの大半はレビュー状態 `draft` です（QLDB / Elastic Transcoder / EKS Distro のみ `researched`）。
出典 URL は全件到達確認済みですが、本文と公式情報の個別突合は継続作業です。
`verified` は実際に突合したものだけに付けます。
