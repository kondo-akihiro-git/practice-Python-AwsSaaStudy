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
Phase 8 まで完了。アプリ・コンテンツ・ランチャー・テスト・ドキュメントは一式そろっている。
VERSION 1.0.0。GitHub は private の `practice-Python-AwsSaaStudy`（master）。

## 構成
- `app/`: SPA 本体（`index.html`, `assets/css`, `assets/js`）。ビルド不要
- `content/`: 教材・サービス・用語・比較・構成・問題・試験ガイド（JSON）
- `launcher/`: `server.py`（127.0.0.1、ポート自動フォールバック）、`start.sh`、`stop.sh`、`install_desktop.sh`
- `scripts/`: 検証・レポート・出典チェック
- `tests/`: データ整合性・API・ランチャーのテスト
- `reports/`: 網羅レポート・出典 URL チェック結果
- `docs/`: 設計・品質・引き継ぎ資料

## データの保存場所
ブラウザの IndexedDB。ポートが変わると保存領域も変わるため、引っ越しは
設定画面のエクスポート/インポートを使う。

## 注意
- コンテンツの大半は `draft`（QLDB / Elastic Transcoder / EKS Distro のみ `researched`）。
  出典 URL は全件到達確認済みだが、本文と公式情報の突合は未完了。
  `researched` 以上にするときは実際に確認する（`docs/CONTENT_REVIEW.md`）。
- `snap` の Brave などは AppArmor の関係でエージェントから終了できない場合がある。
  デスクトップの「停止」アイコンは gnome-shell 側で動くため終了できる。
- ポート 8765 が使用中なら 8766 以降で起動する（起動ログに表示）。
