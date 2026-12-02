# 引き継ぎ（詳細）

正規の引き継ぎ文書はリポジトリ直下の `HANDOVER.md` です。最新の状況は
`PROJECT_STATUS.md`、残作業は `TODO.md`、作業履歴は `DEVELOPMENT_LOG.md` を参照してください。

## 最短の確認手順
```bash
cd /home/akihiro/work/CopilotWork/practice-Python-AwsSaaStudy
python3 scripts/validate_content.py
python3 -m unittest discover tests
./launcher/start.sh
```

## 注意
- コンテンツのレビュー状態は全件 `draft`。出典 URL の到達性は確認済みだが、
  本文と公式情報の個別突合は継続作業。
- 既存の `/home/akihiro/work/AWS-SAA` は別リポジトリ。触らない。
- 旧 `AwsSaaStudySystem` は移設元。正規リポジトリは `practice-Python-AwsSaaStudy`。
