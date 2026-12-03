/* 共通ユーティリティ: エスケープ・強調表示・進捗計算 */
const Util = (() => {
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // **赤太字** / ==黄色マーカー== / __下線__ / `用語`
  const inline = (raw) => {
    let s = esc(raw);
    s = s.replace(/\*\*([^*]+)\*\*/g, '<strong class="em">$1</strong>');
    s = s.replace(/==([^=]+)==/g, "<mark>$1</mark>");
    s = s.replace(/__([^_]+)__/g, '<span class="ul">$1</span>');
    s = s.replace(/`([^`]+)`/g, "<code>$1</code>");
    return s;
  };

  const pct = (n, d) => (d ? Math.round((n / d) * 100) : 0);
  return { esc, inline, pct };
})();
