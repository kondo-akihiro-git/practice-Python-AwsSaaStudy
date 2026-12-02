#!/usr/bin/env python3
"""出典 URL の到達性チェック（ネットワークが必要。学習アプリの動作には不要）。

使い方:
  python3 scripts/check_sources.py [--timeout 15] [--jobs 16]

content/ 配下の JSON に含まれる "url" を集め、HTTP GET で到達性を確認する。
結果を reports/source_url_check.md に出力する。終了コードは失敗 URL があれば 1。
"""
import argparse
import concurrent.futures
import json
import sys
import urllib.error
import urllib.request
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONTENT = ROOT / "content"
REPORT = ROOT / "reports" / "source_url_check.md"
UA = "Mozilla/5.0 (compatible; AwsSaaStudySourceCheck/1.0)"


def collect_urls():
    urls = set()

    def walk(obj):
        if isinstance(obj, dict):
            if isinstance(obj.get("url"), str):
                urls.add(obj["url"])
            for v in obj.values():
                walk(v)
        elif isinstance(obj, list):
            for v in obj:
                walk(v)

    for path in sorted(CONTENT.rglob("*.json")):
        try:
            walk(json.loads(path.read_text(encoding="utf-8")))
        except json.JSONDecodeError:
            continue
    return sorted(urls)


def check(url, timeout):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as res:
            return url, res.status, ""
    except urllib.error.HTTPError as e:
        return url, e.code, str(e)
    except Exception as e:  # noqa: BLE001 - 到達性チェックなので理由を記録する
        return url, 0, f"{type(e).__name__}: {e}"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--timeout", type=int, default=15)
    ap.add_argument("--jobs", type=int, default=16)
    args = ap.parse_args()

    urls = collect_urls()
    results = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=args.jobs) as ex:
        futures = [ex.submit(check, u, args.timeout) for u in urls]
        for f in concurrent.futures.as_completed(futures):
            results.append(f.result())
    results.sort(key=lambda r: (r[1] != 200, r[0]))

    bad = [r for r in results if r[1] != 200]
    lines = [
        "# 出典 URL 到達性チェック",
        "",
        f"- 実行日: {date.today().isoformat()}",
        f"- 対象: {len(results)} URL（content/ 配下の全出典）",
        f"- 結果: 200 OK {len(results) - len(bad)} 件 / 失敗 {len(bad)} 件",
        "",
        "> 到達性のみの確認であり、内容の正しさを保証するものではない。",
        "",
    ]
    if bad:
        lines += ["## 失敗", "", "| コード | URL | 理由 |", "|---|---|---|"]
        for url, code, err in bad:
            lines.append(f"| {code} | {url} | {err.replace('|', '/')} |")
    else:
        lines.append("全 URL が 200 を返しました。")

    REPORT.parent.mkdir(exist_ok=True)
    REPORT.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"{len(results)} URL / 失敗 {len(bad)} 件 -> {REPORT.relative_to(ROOT)}")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
