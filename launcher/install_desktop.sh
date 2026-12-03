#!/usr/bin/env bash
# デスクトップに起動アイコンを作成する（パスは実行場所から自動解決）
DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DESK="$(xdg-user-dir DESKTOP 2>/dev/null)"
[ -d "$DESK" ] || DESK="$HOME/Desktop"
mkdir -p "$DESK"
chmod +x "$DIR/launcher/start.sh"
make() {
  local file="$DESK/$1" name="$2" exec="$3" icon="$4"
  cat > "$file" <<EOF
[Desktop Entry]
Type=Application
Name=$name
Comment=AWS SAA-C03 学習システム（ローカル）
Exec=$exec
Icon=$icon
Terminal=false
Categories=Education;
Path=$DIR
EOF
  chmod +x "$file"
  gio set "$file" metadata::trusted true 2>/dev/null || true
}
make "AwsSaaStudy-start.desktop" "AWS SAA 学習システム" "$DIR/launcher/start.sh" "applications-education-symbolic"
# 旧バージョンの停止アイコンは不要（ブラウザを閉じれば自動停止する）
rm -f "$DESK/AwsSaaStudy-stop.desktop"
echo "作成しました: $DESK/AwsSaaStudy-start.desktop（停止アイコンは削除しました）"
