#!/usr/bin/env python3
"""reports/*.md と docs/EXAM_COVERAGE.md を生成する。

- 試験ガイドのタスク(14)ごとに教材・問題・サービスを対応付け、不足を可視化する
- Knowledge/Skills 各項目は一覧化し、関連語による「機械的な目安」で教材との対応候補を示す
  (最終的な項目単位の突合は人/レビュー工程で行う。機械判定を網羅の証明として扱わない)
"""
import json
import sys
from collections import Counter, defaultdict
from datetime import date
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import validate_content as vc  # noqa: E402

ROOT = vc.ROOT


def main():
    guide = json.loads((vc.CONTENT / "exam" / "exam_guide.json").read_text(encoding="utf-8"))
    items, errors = vc.load_all()
    today = date.today().isoformat()
    lessons, questions = items["lesson"], items["question"]
    by_task_l = defaultdict(list)
    for l in lessons:
        for t in l.get("exam_tasks", []):
            by_task_l[t].append(l)
    by_task_q = defaultdict(list)
    for q in questions:
        by_task_q[q["task"]].append(q)

    cov = [f"# 試験範囲対応表 (SAA-C03 v{guide['guide_version']})", "",
           f"- 生成日: {today}（`scripts/build_report.py` で自動生成。手で編集しない）",
           f"- 公式試験ガイド: {guide['guide_url']}（確認日 {guide['verified_on']}）",
           "- 対応はタスク単位で機械的に集計。Knowledge/Skills 各項目の教材との照合は下表の『キーワード照合』が目安で、**網羅の証明ではない**。", "",
           "| タスク | タイトル | 教材数 | 問題数 | 状態 |", "|---|---|---|---|---|"]
    gaps = []
    for t in guide["tasks"]:
        nl, nq = len(by_task_l[t["id"]]), len(by_task_q[t["id"]])
        status = "OK" if nl >= 2 and nq >= 8 else "不足"
        if status != "OK":
            gaps.append(f"タスク {t['id']}: 教材 {nl} / 問題 {nq}")
        cov.append(f"| {t['id']} | {t['title_ja']} | {nl} | {nq} | {status} |")
    cov += ["", "## タスク別の詳細", ""]
    for t in guide["tasks"]:
        cov.append(f"### {t['id']} {t['title_ja']}")
        cov.append(f"_{t['title_en']}_")
        cov.append("")
        cov.append("- 教材: " + (", ".join(f"`{l['id']}`({l['review_status']})" for l in by_task_l[t["id"]]) or "**なし（不足）**"))
        qs = by_task_q[t["id"]]
        cov.append(f"- 問題: {len(qs)}問 (" + ", ".join(f"{k}:{v}" for k, v in sorted(Counter(q['difficulty'] for q in qs).items())) + ")")
        svcs = sorted({s for l in by_task_l[t["id"]] for s in l.get("related_services", [])} | {s for q in qs for s in q.get("related_services", [])})
        cov.append("- 関連サービス: " + (", ".join(svcs) or "なし"))
        cov.append("- 公式ガイドの Knowledge / Skills 項目:")
        for kind in ("knowledge", "skills"):
            for x in t[kind]:
                cov.append(f"  - [{kind}] {x}")
        cov.append("")
    (ROOT / "docs" / "EXAM_COVERAGE.md").write_text("\n".join(cov), encoding="utf-8")

    # 公式の in-scope サービスとサービス辞典の突合（名称一致の目安）
    svc_text = " ".join((s["name"] + " " + s.get("official_name", "") + " " + s.get("abbreviation", "")).lower() for s in items["service"])
    missing = []
    for cat, names in guide["in_scope_services"].items():
        for n in names:
            key = n.lower().replace("amazon ", "").replace("aws ", "")
            if key not in svc_text:
                missing.append(f"{cat}: {n}")

    # コンテンツレポート
    rep = [f"# コンテンツ網羅レポート ({today})", ""]
    rep.append("| 種別 | 件数 | " + " | ".join(vc.STATUSES_ORDER) + " |" if hasattr(vc, "STATUSES_ORDER") else "")
    order = ["draft", "researched", "reviewed", "verified", "needs_revision"]
    rep = [f"# コンテンツ網羅レポート ({today})", "", "| 種別 | 件数 | " + " | ".join(order) + " |", "|---|---|" + "---|" * len(order)]
    names = {"lesson": "教材", "service": "サービス", "term": "用語", "comparison": "比較", "architecture": "構成", "question": "問題"}
    for k, label in names.items():
        c = Counter(i.get("review_status") for i in items[k])
        rep.append(f"| {label} | {len(items[k])} | " + " | ".join(str(c.get(s, 0)) for s in order) + " |")
    rep += ["", "## 問題の分布", "", "| 分野 | 問題数 | 比率 | 公式配点 |", "|---|---|---|---|"]
    total = len(questions) or 1
    for d in guide["domains"]:
        n = sum(1 for q in questions if q["domain"] == d["id"])
        rep.append(f"| {d['id']} {d['name_ja']} | {n} | {round(n * 100 / total)}% | {d['weight']}% |")
    mult = sum(1 for q in questions if q["question_type"] == "multiple")
    rep += ["", f"- 複数選択: {mult}問 / 難易度: " + ", ".join(f"{k}:{v}" for k, v in sorted(Counter(q['difficulty'] for q in questions).items())), ""]
    rep += ["## 不足", ""] + ([f"- {g}" for g in gaps] or ["- タスク単位の教材・問題の不足なし（基準: 教材2以上・問題8以上）"])
    rep += ["", "## 公式 in-scope サービスのうちサービス辞典に名称が見つからないもの（目安・要手動確認）", ""] + ([f"- {m}" for m in missing] or ["- なし"])
    (ROOT / "reports" / "content_coverage.md").write_text("\n".join(rep), encoding="utf-8")
    print("reports/content_coverage.md, docs/EXAM_COVERAGE.md を生成しました")


if __name__ == "__main__":
    main()
