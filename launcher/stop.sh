#!/usr/bin/env bash
# AWS SAA 学習システム 停止スクリプト
DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
RUN="$DIR/.run"
if [ -f "$RUN/server.pid" ]; then
  PID="$(cat "$RUN/server.pid")"
  if kill -0 "$PID" 2>/dev/null && grep -q "launcher/server.py" "/proc/$PID/cmdline" 2>/dev/null; then
    kill "$PID"
    for _ in $(seq 1 20); do kill -0 "$PID" 2>/dev/null || break; sleep 0.25; done
    # 5秒以内に終了しない場合だけ、このサーバーPIDを強制終了する
    if kill -0 "$PID" 2>/dev/null; then kill -9 "$PID" 2>/dev/null; fi
    echo "停止しました。"
  else
    echo "サーバーは起動していません（古い状態ファイルを削除しました）。"
  fi
else
  echo "サーバーは起動していません。"
fi
rm -f "$RUN/server.pid" "$RUN/port"
if command -v notify-send >/dev/null 2>&1; then notify-send "AWS SAA 学習システム" "停止しました"; fi
exit 0
