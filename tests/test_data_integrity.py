"""データ整合性テスト: 検証スクリプトを実コンテンツに適用し、サーバーAPIも確認する。"""
import json
import subprocess
import sys
import threading
import unittest
import urllib.request
from http.server import ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))
sys.path.insert(0, str(ROOT / "launcher"))
import validate_content as vc  # noqa: E402
import server  # noqa: E402


class ContentIntegrity(unittest.TestCase):
    def test_validate_content_passes(self):
        r = subprocess.run([sys.executable, str(ROOT / "scripts" / "validate_content.py"), "--partial"], capture_output=True, text=True)
        self.assertEqual(r.returncode, 0, r.stdout[-3000:])

    def test_no_unearned_verified_status(self):
        items, _ = vc.load_all()
        for kind, lst in items.items():
            for it in lst:
                if it.get("review_status") in ("researched", "reviewed", "verified"):
                    self.assertTrue(it.get("last_verified"), it["id"])
                    self.assertTrue(it.get("sources"), it["id"])

    def test_exam_guide_matches_official_facts(self):
        g = json.loads((ROOT / "content/exam/exam_guide.json").read_text(encoding="utf-8"))
        self.assertEqual(sum(d["weight"] for d in g["domains"]), 100)
        self.assertEqual(len(g["tasks"]), 14)
        self.assertEqual(g["scored_questions"] + g["unscored_questions"], g["total_questions"])

    def test_question_bank_size_and_distribution(self):
        items, _ = vc.load_all()
        questions = items["question"]
        self.assertGreaterEqual(len(questions), 300)
        guide = json.loads((ROOT / "content/exam/exam_guide.json").read_text(encoding="utf-8"))
        by_domain = {}
        for q in questions:
            by_domain[q["domain"]] = by_domain.get(q["domain"], 0) + 1
        for d in guide["domains"]:
            share = by_domain.get(d["id"], 0) / len(questions) * 100
            self.assertLessEqual(abs(share - d["weight"]), 3, f"domain {d['id']} share {share:.1f}% vs {d['weight']}%")

    def test_no_duplicate_question_text(self):
        items, _ = vc.load_all()
        texts = [q["question"] for q in items["question"]]
        self.assertEqual(len(texts), len(set(texts)))

    def test_every_exam_task_has_note_and_questions(self):
        guide = json.loads((ROOT / "content/exam/exam_guide.json").read_text(encoding="utf-8"))
        notes_src = (ROOT / "app/assets/js/notes.js").read_text(encoding="utf-8")
        items, _ = vc.load_all()
        counts = {}
        for q in items["question"]:
            counts[q["task"]] = counts.get(q["task"], 0) + 1
        for t in guide["tasks"]:
            self.assertIn(f'id: "{t["id"]}"', notes_src, f"ノート {t['id']} がありません")
            self.assertGreaterEqual(counts.get(t["id"], 0), 5, f"タスク {t['id']} の問題が少なすぎます")
        # 各ポイントに「なぜ大事か・要点・具体的には・たとえ・試験」の5項目がある
        import re
        blocks = re.split(r'id: "', notes_src)[1:]
        self.assertEqual(len(blocks), 17, "ノートは17冊(基礎と4分野の15冊、サービスと構成図)")
        for block in blocks:
            for key in ("why:", "what:", "how:", "example:", "exam:"):
                self.assertIn(key, block)
            self.assertGreaterEqual(block.count("why:"), 8, "1冊あたり8ポイント以上")
        for key in ("why:", "what:", "how:", "example:", "exam:"):
            self.assertEqual(notes_src.count(key), notes_src.count("why:"), f"{key} の数が points と不一致")
        self.assertGreaterEqual(notes_src.count("why:"), 245, "全体で245ポイント以上")

    def test_sections_cover_every_point_once(self):
        """ページ割りが全ポイントを重複なく覆い、ページ数を抑えていることを確認する。"""
        import re
        notes_src = (ROOT / "app/assets/js/notes.js").read_text(encoding="utf-8")
        sections_src = (ROOT / "app/assets/js/sections.js").read_text(encoding="utf-8")
        note_blocks = re.split(r'id: "', notes_src)[1:]
        note_counts = {b.split('"')[0]: b.count("why:") for b in note_blocks}
        self.assertEqual(len(note_counts), 17)

        sec_blocks = re.findall(r'^  "([^"]+)": \[(.*?)^  \],', sections_src, re.S | re.M)
        self.assertEqual(len(sec_blocks), 17, "全ノートにページ割りが必要")
        total_pages = 0
        for note_id, body in sec_blocks:
            pages = re.findall(r'points: \[([0-9, ]+)\]', body)
            total_pages += len(pages)
            seen = []
            for page in pages:
                seen.extend(int(x) for x in page.split(",") if x.strip())
            self.assertEqual(sorted(seen), list(range(note_counts[note_id])), f"ノート {note_id} のページ割りが全ポイントを覆っていません")
        self.assertEqual(total_pages, 99, "開くページ数は99")

    def test_titles_are_clear_one_liners(self):
        """見出しは「何をするか」が分かる文にする: コロンを使わず、目次のページ名は1行に収まる長さにする。"""
        import re
        notes_src = (ROOT / "app/assets/js/notes.js").read_text(encoding="utf-8")
        sections_src = (ROOT / "app/assets/js/sections.js").read_text(encoding="utf-8")

        def width(s):  # 全角=1、半角=0.55 として目次での見た目の幅を見積もる
            return sum(0.55 if ord(c) < 0x2E80 else 1 for c in s)

        pages = re.findall(r'\{ title: "([^"]+)", goal: "([^"]+)", points:', sections_src)
        self.assertEqual(len(pages), 99, "全ページに title と goal が必要")
        for title, goal in pages:
            self.assertNotRegex(title, "[:：]", title)
            self.assertLessEqual(width(title), 18, f"目次で1行に収まらない: {title}")
            self.assertTrue(goal.endswith("。"), goal)
        point_titles = re.findall(r'^        title: "([^"]+)",$', notes_src, re.M)
        self.assertEqual(len(point_titles), notes_src.count("why:"))
        for t in point_titles:
            self.assertNotRegex(t, "[:：]", t)
            self.assertLessEqual(width(t), 40, f"ポイント見出しが長すぎる: {t}")

    def test_text_uses_no_listing_dots_or_fullwidth_brackets(self):
        """並べるための「・」とコロンを本文に使わず、括弧は半角にする(読みやすさのため)。"""
        import re
        for name in ("notes.js", "sections.js"):
            src = (ROOT / "app/assets/js" / name).read_text(encoding="utf-8")
            body = src.split("*/", 1)[1]
            for ch in ("・", "（", "）", "："):
                self.assertNotIn(ch, body, f"{name} に {ch} があります")
            text = re.sub(r"`[^`]*`", "", body)
            for line in re.findall(r'^\s+(?:why|what|how|example|exam|title|goal): "(.*)",$', text, re.M):
                self.assertNotRegex(line, r"[^\x00-\x7f]:|:[^\x00-\x7f]", line)

    def test_emphasis_is_limited_to_exam_keywords(self):
        """強調は試験に出やすい語だけ: 1ポイント3個まで、主語のサービス名や長い文は強調しない。"""
        import re
        src = (ROOT / "app/assets/js/notes.js").read_text(encoding="utf-8")
        for block in re.findall(r"      \{\n(.*?)\n      \},", src, re.S):
            spans = re.findall(r"\*\*([^*]+)\*\*", block)
            self.assertLessEqual(len(spans), 3, block[:80])
            for sp in spans:
                self.assertLessEqual(len(sp), 45, sp)
            self.assertNotRegex(block, r'what: "\*\*[^*]+\*\*は', block[:80])

    def test_architecture_points_have_diagrams(self):
        """構成図のノートは、全ポイントに図(diagram)を持つ。"""
        src = (ROOT / "app/assets/js/notes.js").read_text(encoding="utf-8")
        block = src.split('id: "A"', 1)[1]
        self.assertEqual(block.count("diagram:"), block.count("why:"))

    def test_question_sources_are_official_aws(self):
        items, _ = vc.load_all()
        for q in items["question"]:
            for s in q["sources"]:
                self.assertTrue(s["url"].startswith(("https://docs.aws.amazon.com/", "https://aws.amazon.com/")), f"{q['id']}: {s['url']}")

    def test_launcher_scripts_are_executable(self):
        for name in ("start.sh", "install_desktop.sh"):
            path = ROOT / "launcher" / name
            self.assertTrue(path.is_file(), name)
            self.assertTrue(path.stat().st_mode & 0o111, f"{name} に実行権限がありません")
        # 停止はブラウザを閉じると自動で行われるため、停止スクリプトは持たない
        self.assertFalse((ROOT / "launcher" / "stop.sh").exists())


class ServerApi(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.httpd = ThreadingHTTPServer(("127.0.0.1", 0), server.Handler)
        cls.port = cls.httpd.server_address[1]
        threading.Thread(target=cls.httpd.serve_forever, daemon=True).start()

    @classmethod
    def tearDownClass(cls):
        cls.httpd.shutdown()

    def get(self, path, host=None):
        req = urllib.request.Request(f"http://127.0.0.1:{self.port}{path}")
        if host:
            req.add_header("Host", host)
        return urllib.request.urlopen(req, timeout=10)

    def test_health_and_index(self):
        self.assertIn(b"aws-saa-study-system", self.get("/api/health").read())
        self.assertIn("AWS SAA", self.get("/").read().decode())

    def test_ping_ok(self):
        self.assertIn(b'"status":"ok"', self.get("/api/ping").read())

    def test_content_api(self):
        d = json.loads(self.get("/api/content").read())
        for k in ("lessons", "services", "terms", "comparisons", "architectures", "questions", "exam_guide"):
            self.assertIn(k, d)

    def test_path_traversal_blocked(self):
        with self.assertRaises(urllib.error.HTTPError) as cm:
            self.get("/..%2f..%2fetc/passwd")
        self.assertIn(cm.exception.code, (403, 404))

    def test_foreign_host_rejected(self):
        with self.assertRaises(urllib.error.HTTPError) as cm:
            self.get("/api/health", host="evil.example.com")
        self.assertEqual(cm.exception.code, 403)


if __name__ == "__main__":
    unittest.main()
