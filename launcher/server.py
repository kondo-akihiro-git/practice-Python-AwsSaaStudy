#!/usr/bin/env python3
"""AWS SAA 学習システム ローカルWebサーバー (標準ライブラリのみ)

- 127.0.0.1 のみで待ち受ける（外部公開しない）
- /api/content : content/ 配下のJSONを結合して返す
- /api/ping    : ブラウザからの生存通知。一定時間来なくなったら自動終了する
- 学習履歴はブラウザ(localStorage)に保存される。オリジン(ポート)が変わると履歴が見えなくなるため、
  既定ポートを固定し、使用中なら起動を失敗させず代替ポートを使うが警告を出す。
"""
import argparse
import json
import mimetypes
import os
import signal
import socket
import sys
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parent.parent
APP = ROOT / "app"
CONTENT = ROOT / "content"
RUN = ROOT / ".run"
DEFAULT_PORT = 8765
HOST = "127.0.0.1"
IDLE_TIMEOUT = int(os.environ.get("SAA_IDLE_TIMEOUT", "180"))  # 秒。ブラウザからの ping がこれ以上来なければ終了する

_last_ping = None
_ping_lock = threading.Lock()


def mark_alive():
    global _last_ping
    with _ping_lock:
        _last_ping = time.monotonic()


def idle_seconds():
    with _ping_lock:
        return None if _last_ping is None else time.monotonic() - _last_ping


KIND_DIRS = {
    "lessons": ["fundamentals", "domains"],
    "services": ["services"],
    "terms": ["glossary"],
    "comparisons": ["comparisons"],
    "architectures": ["architectures"],
    "questions": ["questions"],
}


def load_content():
    out = {}
    for kind, dirs in KIND_DIRS.items():
        items = []
        for d in dirs:
            for f in sorted((CONTENT / d).glob("*.json")):
                items.extend(json.loads(f.read_text(encoding="utf-8")))
        out[kind] = items
    out["exam_guide"] = json.loads((CONTENT / "exam" / "exam_guide.json").read_text(encoding="utf-8"))
    version_file = ROOT / "VERSION"
    out["version"] = version_file.read_text().strip() if version_file.exists() else "0"
    return out


class Handler(BaseHTTPRequestHandler):
    server_version = "AwsSaaStudy/1"

    def log_message(self, fmt, *args):
        if os.environ.get("SAA_VERBOSE"):
            sys.stderr.write("%s - %s\n" % (self.address_string(), fmt % args))

    def _host_ok(self):
        host = (self.headers.get("Host") or "").split(":")[0]
        return host in ("127.0.0.1", "localhost", "[::1]")

    def _send(self, code, body, ctype):
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(body)

    def do_HEAD(self):
        self.do_GET()

    def do_GET(self):
        if not self._host_ok():
            return self._send(403, b"forbidden", "text/plain")
        path = urlparse(self.path).path
        if path == "/api/health":
            return self._send(200, b'{"status":"ok","app":"aws-saa-study-system"}', "application/json")
        if path == "/api/ping":
            mark_alive()
            return self._send(200, b'{"status":"ok"}', "application/json")
        if path == "/api/content":
            try:
                body = json.dumps(load_content(), ensure_ascii=False).encode("utf-8")
            except (OSError, json.JSONDecodeError) as e:
                msg = json.dumps({"error": f"コンテンツの読み込みに失敗しました: {e}"}, ensure_ascii=False)
                return self._send(500, msg.encode("utf-8"), "application/json")
            return self._send(200, body, "application/json; charset=utf-8")
        rel = "index.html" if path in ("/", "") else path.lstrip("/")
        target = (APP / rel).resolve()
        if APP.resolve() not in target.parents and target != APP.resolve():
            return self._send(403, b"forbidden", "text/plain")
        if not target.is_file():
            return self._send(404, b"not found", "text/plain")
        ctype = mimetypes.guess_type(str(target))[0] or "application/octet-stream"
        if ctype.startswith("text/") or ctype in ("application/javascript", "application/json"):
            ctype += "; charset=utf-8"
        self._send(200, target.read_bytes(), ctype)


def port_free(port):
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
        try:
            s.bind((HOST, port))
            return True
        except OSError:
            return False


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--port", type=int, default=DEFAULT_PORT)
    args = ap.parse_args()
    port = args.port
    if not port_free(port):
        for cand in range(port + 1, port + 21):
            if port_free(cand):
                sys.stderr.write(f"警告: ポート {port} は使用中のため {cand} を使用します。"
                                 "ブラウザの保存領域がポートごとに別になるため、学習履歴は引き継がれません。"
                                 "エクスポート/インポートで移行できます。\n")
                port = cand
                break
        else:
            sys.stderr.write("エラー: 利用可能なポートが見つかりません。\n")
            return 2
    RUN.mkdir(exist_ok=True)
    httpd = ThreadingHTTPServer((HOST, port), Handler)
    (RUN / "server.pid").write_text(str(os.getpid()))
    (RUN / "port").write_text(str(port))

    def stop(*_):
        # shutdown() は serve_forever() の終了を待つため、同じスレッドから呼ぶと
        # デッドロックする。別スレッドから呼ぶ。
        threading.Thread(target=httpd.shutdown, daemon=True).start()

    def watchdog():
        # ブラウザを閉じると /api/ping が来なくなる。そのまま一定時間たったら終了する。
        while True:
            time.sleep(5)
            idle = idle_seconds()
            if idle is not None and idle > IDLE_TIMEOUT:
                threading.Thread(target=httpd.shutdown, daemon=True).start()
                return

    signal.signal(signal.SIGTERM, stop)
    signal.signal(signal.SIGINT, stop)
    mark_alive()
    threading.Thread(target=watchdog, daemon=True).start()
    print(f"AWS SAA 学習システム: http://{HOST}:{port}/", flush=True)
    try:
        httpd.serve_forever()
    finally:
        for name in ("server.pid", "port"):
            try:
                (RUN / name).unlink()
            except FileNotFoundError:
                pass
        httpd.server_close()
    return 0


if __name__ == "__main__":
    sys.exit(main())
