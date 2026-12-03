# 基本設計
クライアント: `app/`（素のJS、ハッシュルーター、1画面完結UI）。サーバー: `launcher/server.py`（静的配信と `/api/content`、`/api/health`、`/api/ping`、127.0.0.1限定）。データ: `content/**/*.json`。学習データ: localStorage（`store.js`、キー `awsSaaStudy.v2`）。画面は ノート一覧 / ノート の2つ。ノートは15冊・249ポイントで、1ポイント＝1画面。
