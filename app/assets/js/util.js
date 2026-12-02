/* 共通ユーティリティ: エスケープ・軽量Markdown・ID→ルート */
const Util = (() => {
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const ROUTES = { "les-": "lesson", "svc-": "service", "trm-": "term", "cmp-": "comparison", "arc-": "architecture" };
  const routeOf = (id) => {
    for (const p in ROUTES) if (id.startsWith(p)) return `#/${ROUTES[p]}/${id}`;
    return "#/";
  };

  let nameOf = (id) => id; // app.js が上書き

  const inline = (raw) => {
    let s = esc(raw);
    s = s.replace(/\[\[([a-z]+-[a-z0-9-]+)(?:\|([^\]]*))?\]\]/g, (_m, id, label) => {
      const text = label || nameOf(id);
      const cls = id.startsWith("trm-") ? ' class="termlink" data-term="' + id + '"' : "";
      return `<a href="${routeOf(id)}"${cls}>${text}</a>`;
    });
    s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    s = s.replace(/`([^`]+)`/g, "<code>$1</code>");
    return s;
  };

  const splitRow = (line) => line.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());

  const md = (text) => {
    if (text == null || text === "") return "";
    const blocks = String(text).replace(/\r/g, "").split(/\n{2,}/);
    return blocks.map((b) => {
      const lines = b.split("\n").filter((l) => l.trim() !== "");
      if (!lines.length) return "";
      if (lines.every((l) => l.trim().startsWith("|"))) {
        const body = lines.map(splitRow).filter((r) => !r.every((c) => /^:?-{2,}:?$/.test(c)));
        if (body.length) {
          const [head, ...rest] = body;
          return `<div class="table-wrap"><table><thead><tr>${head.map((c) => `<th>${inline(c)}</th>`).join("")}</tr></thead><tbody>${rest
            .map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
        }
      }
      if (lines.every((l) => /^\s*[-・*] /.test(l))) {
        return `<ul>${lines.map((l) => `<li>${inline(l.replace(/^\s*[-・*] /, ""))}</li>`).join("")}</ul>`;
      }
      if (lines.every((l) => /^\s*\d+[.)] /.test(l))) {
        return `<ol>${lines.map((l) => `<li>${inline(l.replace(/^\s*\d+[.)] /, ""))}</li>`).join("")}</ol>`;
      }
      return `<p>${lines.map(inline).join("<br>")}</p>`;
    }).join("\n");
  };

  const list = (arr, cls = "") => (arr && arr.length ? `<ul class="${cls}">${arr.map((x) => `<li>${inline(x)}</li>`).join("")}</ul>` : "");
  const pct = (n, d) => (d ? Math.round((n / d) * 100) : null);
  const fmtPct = (v) => (v === null || v === undefined ? "—" : `${v}%`);
  const fmtDate = (ts) => {
    if (!ts) return "—";
    const d = new Date(ts);
    const p = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}/${p(d.getMonth() + 1)}/${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
  };
  const shuffle = (a) => {
    const r = a.slice();
    for (let i = r.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [r[i], r[j]] = [r[j], r[i]];
    }
    return r;
  };
  const setNameOf = (fn) => { nameOf = fn; };
  return { esc, md, inline, list, pct, fmtPct, fmtDate, shuffle, routeOf, setNameOf };
})();
if (typeof module !== "undefined") module.exports = Util;
