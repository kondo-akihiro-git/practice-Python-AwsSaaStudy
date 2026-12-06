# HANDOVER.md

## 引き継ぎ手順
1. `git pull`
2. `AGENTS.md`, `README.md`, `PROJECT_STATUS.md`, `TODO.md`, `DEVELOPMENT_LOG.md` を読む
3. 下記コマンドで動作確認する
   ```bash
   cd /home/akihiro/work/CopilotWork/practice-Python-AwsSaaStudy
   python3 scripts/validate_content.py
   python3 -m unittest discover tests
   ./launcher/start.sh
   ```
4. 未完了作業（TODO.md の継続作業）を確認する

## 現在の状況
Phase 14 まで完了。1列目次と、1ページの全ポイントを1画面に並べるノートUIで全408ポイント(99ページ)を収録し、VERSION 2.7.0。
GitHub は private の `practice-Python-AwsSaaStudy`（master）。

## 構成
- `app/`: SPA 本体（`index.html`, `assets/css`, `assets/js`）。ビルド不要
- `content/`: 教材・サービス・用語・比較・構成・問題・試験ガイド（JSON）
- `launcher/`: `server.py`（127.0.0.1、ポート自動フォールバック、ping監視で自動停止）、`start.sh`、`install_desktop.sh`
- `scripts/`: 検証・レポート・出典チェック
- `tests/`: データ整合性・API・ランチャーのテスト
- `reports/`: 網羅レポート・出典 URL チェック結果
- `docs/`: 設計・品質・引き継ぎ資料

## データの保存場所
ブラウザの localStorage（キー `awsSaaStudy.v2`）。「覚えた」チェックだけを配列で保存する。
ポートが変わると保存領域も変わる。IndexedDB は使わないので Mac でも同じように動く。
v1 の学習履歴・問題演習データは引き継がない（UIごと廃止）。

## 注意
- コンテンツの大半は `draft`（QLDB / Elastic Transcoder / EKS Distro のみ `researched`）。
  出典 URL は全件到達確認済みだが、本文と公式情報の突合は未完了。
  `researched` 以上にするときは実際に確認する（`docs/CONTENT_REVIEW.md`）。
- 停止アイコンと `stop.sh` は廃止した。ブラウザを閉じれば `/api/ping` が途切れ、約3分後にサーバーが終了する。
- ポート 8765 が使用中なら 8766 以降で起動する（起動ログに表示）。
