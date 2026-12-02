#!/usr/bin/env bash
# AWS SAA 学習システム 起動スクリプト: 二重起動防止 → サーバー起動 → ブラウザ表示
set -u
DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
RUN="$DIR/.run"
LOG="$RUN/server.log"
PORT_DEFAULT=8765
mkdir -p "$RUN"

notify_error() {
  local msg="$1"
  echo "エラー: $msg" >&2
  if command -v zenity >/dev/null 2>&1 && [ -n "${DISPLAY:-}${WAYLAND_DISPLAY:-}" ]; then
    zenity --error --title="AWS SAA 学習システム" --text="$msg" 2>/dev/null
  elif command -v notify-send >/dev/null 2>&1; then
    notify-send "AWS SAA 学習システム" "$msg"
  fi
}

health() { curl -fs --max-time 2 "http://127.0.0.1:$1/api/health" 2>/dev/null | grep -q aws-saa-study-system; }

command -v python3 >/dev/null 2>&1 || { notify_error "python3 が見つかりません。sudo apt install python3 で導入してください。"; exit 1; }

# 既に起動していればブラウザだけ開く
if [ -f "$RUN/port" ] && [ -f "$RUN/server.pid" ] && kill -0 "$(cat "$RUN/server.pid")" 2>/dev/null; then
  PORT="$(cat "$RUN/port")"
  if health "$PORT"; then
    xdg-open "http://127.0.0.1:$PORT/" >/dev/null 2>&1 &
    exit 0
  fi
fi
# 異常終了の残骸を掃除
rm -f "$RUN/server.pid" "$RUN/port"

cd "$DIR" || exit 1
setsid nohup python3 launcher/server.py --port "$PORT_DEFAULT" >"$LOG" 2>&1 &

for _ in $(seq 1 40); do
  if [ -f "$RUN/port" ]; then
    PORT="$(cat "$RUN/port")"
    if health "$PORT"; then
      xdg-open "http://127.0.0.1:$PORT/" >/dev/null 2>&1 &
      exit 0
    fi
  fi
  sleep 0.25
done
notify_error "サーバーを起動できませんでした。詳細ログ: $LOG（ポート $PORT_DEFAULT が他のアプリで使用中の可能性があります）"
exit 1
