# 基本設計
クライアント: `app/`（素のJS、ハッシュルーター、左目次＋1ページUI）。サーバー: `launcher/server.py`（静的配信と `/api/content`、`/api/health`、`/api/ping`、127.0.0.1限定）。データ: `content/**/*.json`。学習データ: localStorage（`store.js`、キー `awsSaaStudy.v2`）。画面は 左の階層目次 / 右のページ の2領域。ノートは15冊・249ポイントを56ページに集約し、1ページに4〜6ポイントを載せる。
