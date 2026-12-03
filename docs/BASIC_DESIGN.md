# 基本設計
クライアント: `app/`（素のJS、ハッシュルーター、1画面完結UI）。サーバー: `launcher/server.py`（静的配信と `/api/content`、`/api/health`、`/api/ping`、127.0.0.1限定）。データ: `content/**/*.json`。学習データ: localStorage（`store.js`）。画面は ホーム / 攻略ノート / 問題演習 / 模擬試験 / マイページ の5つ。
