# AGENTS.md

## システムの目的
AWS SAA (SAA-C03) 合格のための日本語学習システム。AWSをまったく知らない小学6年生でも読めるノートをローカルで完結して提供する。

## 技術構成
HTML/CSS/JS + Python標準ライブラリ (http.server)。学習データ（チェック済みポイント）は localStorage に保存（IndexedDBは使わない）。外部API・外部サイト依存なし。

## ディレクトリ構成
docs/, app/, content/, launcher/, scripts/, tests/, reports/

## 実装ルール
- 教材・問題はJSONデータとして管理 (HTML埋め込み禁止)
- ID重複禁止、関連ID存在確認
- 出典情報を必ず付与
- 未レビュー内容を検証済みにしない
- 小学6年生でも理解できる日本語（むずかしい語は短い言い換えを添える）
- ノートの各ポイントは why / what / example / how / exam の5項目で書き、この順(なぜ大事か→要点→身近なたとえ→具体的には→試験での見分け方)で表示する
- 目次は入れ子にせず99ページを1列で表示(基礎→サービスの基本→よく出る構成図→分野1〜4)。ページ名・ポイント名はコロンを使わず「何をするか」が分かる文にし、目次では1行に収める(テストで確認)
- 1画面にそのページの全ポイントをカードで並べ、PC(1920×1000程度)では縦横スクロールさせない。幅900px以下では目次を引き出しにし、縦スクロールだけ許す
- 本文では並べるための中黒とコロンを使わず「と」「や」や文の分割で書く。括弧は半角()にする(テストで確認)
- 覚えること(要点と試験)は濃い文字と青の太字で強調し、背景と補足(なぜ大事か、たとえ、具体的には)は灰色にする
- 構成図のポイントは diagram(左から右への箱と矢印)を持つ
- 色は黒・灰とアクセント1色に限る
- ポイントのチェック状態は localStorage（`awsSaaStudy.v2`）に保存する
- 問題演習・模擬試験・マイページ・直前暗記はUIに出さない（JSONデータは保持）

## コンテンツ作成ルール
- AWS公式情報に基づく
- 試験範囲対応表 (docs/EXAM_COVERAGE.md) と照合
- 各問題に正解・全選択肢解説・関連教材・関連サービス・関連用語・出典・確認日・レビュー状態

## 品質レビュー方針
技術的正確性、初心者向け説明、網羅性、問題正確性、出典妥当性。状態: draft/researched/reviewed/verified/needs_revision
`verified` は出典を実際に開いて突合したものだけ。初期一括作成コンテンツは draft のままにする。

## 確認コマンド
```bash
python3 scripts/validate_content.py
python3 -m unittest discover tests
python3 scripts/build_report.py
python3 scripts/check_sources.py   # ネットワークが必要
```

## 起動・停止
`./launcher/start.sh` で起動。停止操作は不要で、ブラウザを閉じると約3分後に自動停止する。デスクトップアイコンは `./launcher/install_desktop.sh`。

## Git運用
- コミットは小さな単位で
- 重要な節目でpush
- 作業開始前にpull
- 未コミット変更を破棄しない

## 再開手順
1. git pull
2. AGENTS.md, README.md, PROJECT_STATUS.md, TODO.md, HANDOVER.md, DEVELOPMENT_LOG.md を読む
3. コード・ドキュメント確認
4. 未完了作業把握
5. 作業再開

## 禁止事項
- 会話履歴への依存
- 未確認情報の確定
- 未完成の完成報告
- 既存環境の破壊
- 追加料金・有料API
