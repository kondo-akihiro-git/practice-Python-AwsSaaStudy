# 基本設計
クライアント: `app/`（素のJS、ハッシュルーター）。サーバー: `launcher/server.py`（静的配信と `/api/content`、`/api/health`、127.0.0.1限定）。データ: `content/**/*.json`。履歴: IndexedDB（`db.js`）。構成図: `diagram.js` が JSON から SVG を生成。
