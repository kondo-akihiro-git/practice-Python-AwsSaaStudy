# DECISIONS.md

## システム名
practice-Python-AwsSaaStudy（既存 CopilotWork 規約に従う）

## 配置先
/home/akihiro/work/CopilotWork/practice-Python-AwsSaaStudy

## 技術選定
HTML/CSS/JS + Python 標準ライブラリ（`http.server`）。フレームワーク不使用。
ビルド不要で、`launcher/start.sh` から起動する。学習履歴は IndexedDB。

## サーバー
`127.0.0.1` のみにバインド。既定ポート 8765、使用中なら 8766 以降へ自動フォールバック。
`/api/content` で content/ の JSON を集約して返す。外部 API・CDN には依存しない。

## データ
コンテンツは `content/` の JSON を正とする。学習履歴はブラウザ内 IndexedDB。
バックアップは JSON エクスポート/インポート。回答履歴は取込時に重複判定する。

## GitHub
Private リポジトリ。アカウント: kondo-akihiro-git、ブランチ: master。

## レビュー状態
`draft` → `researched` → `reviewed` → `verified`。`verified` は出典を実際に開いて
突合したものだけに付ける。初期一括作成コンテンツは `draft` のままとし、
未確認を検証済みと表示しない。

## デスクトップ
`launcher/install_desktop.sh` が `~/デスクトップ` に起動/停止の `.desktop` を作る。
アイコンはモノクロの symbolic を使う。停止は PID ファイルを使って対象サーバーだけを止める。

## Mac 対応
今回は Ubuntu のみ。OS 依存処理は `launcher/` に分離し、将来の Mac 対応を妨げない。
