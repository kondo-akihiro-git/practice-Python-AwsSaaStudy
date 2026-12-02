#!/usr/bin/env python3
"""コンテンツ検証: JSON構文・必須項目・ID重複・参照整合・問題の整合性。

使い方:
  python3 scripts/validate_content.py            # 全体を検証
  python3 scripts/validate_content.py --partial  # 未作成コンテンツ(計画ID)を許容し、作成済みの分だけ検証
終了コード: エラーがあれば 1
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONTENT = ROOT / "content"
STATUSES = {"draft", "researched", "reviewed", "verified", "needs_revision"}
SOURCE_TYPES = {"docs", "faq", "service-page", "whitepaper", "well-architected", "blog"}
DIFFICULTIES = {"beginner", "intermediate", "advanced"}

KINDS = {
    "lesson": (["fundamentals", "domains"], "les-", [
        "id", "title", "category", "difficulty", "exam_tasks", "reason", "key_points", "introduction",
        "basic_explanation", "detailed_explanation", "examples", "use_cases", "comparison_notes",
        "exam_points", "common_mistakes", "related_services", "related_terms", "related_lessons",
        "sources", "last_verified", "review_status"]),
    "service": (["services"], "svc-", [
        "id", "name", "official_name", "abbreviation", "reading", "category", "overview", "problems_solved",
        "use_cases", "how_it_works", "features", "benefits", "limitations", "availability", "durability",
        "security", "performance", "scaling", "cost", "integrations", "comparisons", "exam_points",
        "common_mistakes", "example_architecture", "related_comparisons", "related_lessons", "related_terms",
        "sources", "last_verified", "review_status"]),
    "term": (["glossary"], "trm-", [
        "id", "term", "reading", "translation", "simple_explanation", "detailed_explanation", "examples",
        "related_services", "related_terms", "sources", "last_verified", "review_status"]),
    "comparison": (["comparisons"], "cmp-", [
        "id", "title", "services", "summary", "table", "common_points", "differences", "best_for", "weak_for",
        "selection_criteria", "how_to_spot_in_exam", "misconceptions", "examples", "related_lessons",
        "related_terms", "sources", "last_verified", "review_status"]),
    "architecture": (["architectures"], "arc-", [
        "id", "title", "summary", "diagram", "services_used", "data_flow", "traffic_flow", "availability",
        "security", "cost", "why_this_design", "alternatives", "exam_judgement", "related_lessons",
        "related_terms", "sources", "last_verified", "review_status"]),
    "question": (["questions"], "q-", [
        "id", "domain", "task", "category", "difficulty", "question_type", "question", "choices",
        "correct_answers", "explanation", "choice_explanations", "key_conditions", "related_lessons",
        "related_services", "related_terms", "sources", "last_verified", "review_status"]),
}
LINK_RE = re.compile(r"\[\[([a-z]+-[a-z0-9-]+)(?:\|[^\]]*)?\]\]")


def load_all():
    errors, items = [], {k: [] for k in KINDS}
    for kind, (dirs, _prefix, _req) in KINDS.items():
        for d in dirs:
            for f in sorted((CONTENT / d).glob("*.json")):
                try:
                    data = json.loads(f.read_text(encoding="utf-8"))
                except json.JSONDecodeError as e:
                    errors.append(f"{f.name}: JSON構文エラー {e}")
                    continue
                if not isinstance(data, list):
                    errors.append(f"{f.name}: 最上位は配列である必要があります")
                    continue
                for it in data:
                    if isinstance(it, dict):
                        it["_file"] = f.name
                        items[kind].append(it)
                    else:
                        errors.append(f"{f.name}: 配列要素がオブジェクトではありません")
    return items, errors


def walk_strings(obj):
    if isinstance(obj, str):
        yield obj
    elif isinstance(obj, dict):
        for k, v in obj.items():
            if k != "_file":
                yield from walk_strings(v)
    elif isinstance(obj, list):
        for v in obj:
            yield from walk_strings(v)


def main():
    partial = "--partial" in sys.argv
    plan = json.loads((CONTENT / "exam" / "plan.json").read_text(encoding="utf-8"))
    guide = json.loads((CONTENT / "exam" / "exam_guide.json").read_text(encoding="utf-8"))
    task_ids = {t["id"] for t in guide["tasks"]}
    items, errors = load_all()
    warnings = []

    planned = {
        "lesson": {x["id"] for x in plan["lessons"]},
        "service": {x["id"] for x in plan["services"]},
        "term": set(plan["terms"]),
        "comparison": {x["id"] for x in plan["comparisons"]},
        "architecture": {x["id"] for x in plan["architectures"]},
    }
    all_ids = {}
    for kind, (_d, prefix, required) in KINDS.items():
        for it in items[kind]:
            iid = it.get("id", "?")
            where = f"{it['_file']}:{iid}"
            for field in required:
                if field not in it:
                    errors.append(f"{where}: 必須項目 {field} がありません")
            if not str(iid).startswith(prefix):
                errors.append(f"{where}: ID は {prefix} で始める必要があります")
            if iid in all_ids:
                errors.append(f"{where}: ID重複 ({all_ids[iid]} と重複)")
            all_ids[iid] = it["_file"]
            if kind in planned and iid not in planned[kind]:
                errors.append(f"{where}: plan.json にない ID です")
            st = it.get("review_status")
            if st not in STATUSES:
                errors.append(f"{where}: review_status が不正 ({st})")
            if st in ("researched", "reviewed", "verified") and not it.get("last_verified"):
                errors.append(f"{where}: {st} には last_verified が必要です")
            if st in ("researched", "reviewed", "verified") and not it.get("sources"):
                errors.append(f"{where}: {st} には sources が必要です")
            if not it.get("sources"):
                warnings.append(f"{where}: sources が空")
            for s in it.get("sources", []) or []:
                if not isinstance(s, dict) or not s.get("title") or not str(s.get("url", "")).startswith("https://"):
                    errors.append(f"{where}: sources の形式が不正 {s}")
                elif s.get("type") not in SOURCE_TYPES:
                    errors.append(f"{where}: sources.type が不正 {s.get('type')}")
            if kind in ("lesson", "question") and it.get("difficulty") not in DIFFICULTIES:
                errors.append(f"{where}: difficulty が不正")

    # 計画IDの未作成
    for kind, ids in planned.items():
        created = {it["id"] for it in items[kind] if "id" in it}
        missing = sorted(ids - created)
        if missing:
            (warnings if partial else errors).append(f"{kind}: 未作成 {len(missing)} 件 例: {missing[:5]}")

    # 参照整合
    ref_fields = {
        "related_lessons": "les-", "related_services": "svc-", "related_terms": "trm-",
        "related_comparisons": "cmp-", "services": "svc-",
    }
    for kind in KINDS:
        for it in items[kind]:
            where = f"{it['_file']}:{it.get('id')}"
            for field, prefix in ref_fields.items():
                for ref in it.get(field, []) or []:
                    if not isinstance(ref, str) or ref not in all_ids:
                        if partial and ref in sum((list(v) for v in planned.values()), []):
                            continue
                        errors.append(f"{where}: {field} の参照先 {ref} が存在しません")
            for text in walk_strings(it):
                for ref in LINK_RE.findall(text):
                    if ref not in all_ids and not (partial and any(ref in v for v in planned.values())):
                        errors.append(f"{where}: [[{ref}]] の参照先が存在しません")
            if kind == "lesson":
                for t in it.get("exam_tasks", []):
                    if t not in task_ids:
                        errors.append(f"{where}: exam_tasks {t} が不正")

    # 比較・構成図
    for it in items["comparison"]:
        where = f"{it['_file']}:{it.get('id')}"
        tb = it.get("table", {})
        cols = tb.get("columns", [])
        rows = tb.get("rows", [])
        if len(rows) < 6:
            errors.append(f"{where}: 比較表の行が6未満")
        for r in rows:
            if len(r) != len(cols):
                errors.append(f"{where}: 比較表の列数不一致 {r[:1]}")
    for it in items["architecture"]:
        where = f"{it['_file']}:{it.get('id')}"
        dg = it.get("diagram", {})
        node_ids = set()
        for layer in dg.get("layers", []):
            for n in layer.get("nodes", []):
                if n.get("id") in node_ids:
                    errors.append(f"{where}: node ID重複 {n.get('id')}")
                node_ids.add(n.get("id"))
                svc = n.get("service")
                if svc and svc not in all_ids:
                    errors.append(f"{where}: node.service {svc} が存在しません")
        if not 3 <= len(dg.get("layers", [])) <= 6:
            errors.append(f"{where}: 層は3〜6個")
        for fl in dg.get("flows", []):
            if fl.get("from") not in node_ids or fl.get("to") not in node_ids:
                errors.append(f"{where}: flows が未定義ノードを参照 {fl}")

    # 問題
    for it in items["question"]:
        where = f"{it['_file']}:{it.get('id')}"
        ids = [c.get("id") for c in it.get("choices", [])]
        if len(ids) != len(set(ids)):
            errors.append(f"{where}: 選択肢ID重複")
        ans = it.get("correct_answers", [])
        if any(a not in ids for a in ans) or not ans:
            errors.append(f"{where}: correct_answers が選択肢に存在しません")
        if len(ans) != len(set(ans)):
            errors.append(f"{where}: correct_answers に重複")
        qt = it.get("question_type")
        if qt == "single":
            if len(ans) != 1 or len(ids) != 4:
                errors.append(f"{where}: single は正解1・選択肢4")
        elif qt == "multiple":
            if not 2 <= len(ans) <= 3 or len(ids) < 5:
                errors.append(f"{where}: multiple は正解2〜3・選択肢5以上")
            if f"{len(ans)}つ" not in it.get("question", ""):
                errors.append(f"{where}: multiple の問題文に「{len(ans)}つ選択」の明記がありません")
        else:
            errors.append(f"{where}: question_type が不正")
        ce = it.get("choice_explanations", {})
        if set(ce) != set(ids):
            errors.append(f"{where}: choice_explanations が全選択肢と一致しません")
        if len(str(it.get("explanation", ""))) < 60:
            errors.append(f"{where}: explanation が短すぎます")
        if it.get("domain") not in (1, 2, 3, 4) or it.get("task") not in task_ids:
            errors.append(f"{where}: domain/task が不正")
        elif str(it["domain"]) != str(it["task"])[0]:
            errors.append(f"{where}: domain と task が不一致")

    counts = {k: len(v) for k, v in items.items()}
    print("件数:", counts)
    for w in warnings[:30]:
        print("WARN:", w)
    for e in errors[:200]:
        print("ERROR:", e)
    print(f"エラー {len(errors)} 件 / 警告 {len(warnings)} 件")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
