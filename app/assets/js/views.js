/* 画面: 左の目次(ページを1列に並べるだけ。入れ子にしない)と、右の1画面。
   1画面に、そのページの全ポイントをカードで並べる(切り替えなしで全部見える)。 */
const Views = (() => {
  const esc = Util.esc;
  const inline = Util.inline;
  const pointKey = (noteId, idx) => `${noteId}#${idx}`;

  // 試験の4分野（配点は SAA-C03 試験ガイドの値）
  const GROUPS = [
    { label: "基礎", ids: ["0"] },
    { label: "サービスの基本", ids: ["S"] },
    { label: "よく出る構成図", ids: ["A"] },
    { label: "分野1 セキュリティ(配点30%)", ids: ["1.1", "1.2", "1.3"] },
    { label: "分野2 止まらない設計(配点26%)", ids: ["2.1", "2.2"] },
    { label: "分野3 高性能な設計(配点24%)", ids: ["3.1", "3.2", "3.3", "3.4", "3.5"] },
    { label: "分野4 コスト最適化(配点20%)", ids: ["4.1", "4.2", "4.3", "4.4"] },
  ];

  // 読む順番: 困りごと(なぜ) → 答え(要点) → イメージ(たとえ) → 実際のしくみ(具体的には) → 使い方(試験)
  const BLOCKS = [
    ["why", "なぜ大事か"],
    ["what", "要点"],
    ["example", "身近なたとえ"],
    ["how", "具体的には"],
    ["exam", "試験での答え方"],
  ];

  const sectionsOf = (note) => SECTIONS[note.id] || [{ title: note.title, goal: "", points: note.points.map((_p, i) => i) }];

  const noteDone = (note) => note.points.reduce((n, _p, i) => n + (App.checked.has(pointKey(note.id, i)) ? 1 : 0), 0);
  const sectionDone = (note, sec) => sec.points.reduce((n, i) => n + (App.checked.has(pointKey(note.id, i)) ? 1 : 0), 0);

  // 全ページを通し番号つきで並べる
  const flatPages = () => {
    const byId = new Map(NOTES.map((n) => [n.id, n]));
    const pages = [];
    for (const g of GROUPS) {
      for (const id of g.ids) {
        const note = byId.get(id);
        if (!note) continue;
        sectionsOf(note).forEach((sec, sIdx) => pages.push({ no: pages.length + 1, group: g, note, noteId: id, sIdx, sec }));
      }
    }
    return pages;
  };

  const findPage = (noteId, sIdx) => flatPages().find((p) => p.noteId === noteId && p.sIdx === sIdx) || null;

  const neighbor = (noteId, sIdx, dir) => {
    const pages = flatPages();
    const at = pages.findIndex((p) => p.noteId === noteId && p.sIdx === sIdx);
    return pages[at + dir] || null;
  };

  // ---------- 左の目次（1列） ----------
  const tree = () => {
    let html = "";
    let lastGroup = null;
    for (const p of flatPages()) {
      if (p.group !== lastGroup) {
        if (lastGroup) html += "</ol>";
        html += `<h2 class="toc-group">${esc(p.group.label)}</h2><ol class="toc-list">`;
        lastGroup = p.group;
      }
      const done = sectionDone(p.note, p.sec);
      const all = p.sec.points.length;
      html += `<li><a class="toc-link${done === all ? " done" : ""}" href="#/note/${p.noteId}/${p.sIdx}" data-section="${p.noteId}@${p.sIdx}" title="${esc(p.sec.title)}">
        <span class="toc-no">${p.no}</span>
        <span class="toc-title">${esc(p.sec.title)}</span>
        <span class="toc-count" data-sec-count="${p.noteId}@${p.sIdx}">${done}/${all}</span>
      </a></li>`;
    }
    return html + "</ol>";
  };

  // ---------- 図(構成図): 左から右へ流れる箱と矢印 ----------
  // diagram = { cols: [{ box: "囲みの名前(任意)", nodes: ["箱1", "箱2"] }, ...] }
  const diagram = (d) => {
    if (!d || !d.cols) return "";
    const col = (c) => `<div class="dg-col">${c.nodes.map((n) => `<span class="dg-node">${inline(n)}</span>`).join("")}</div>`;
    let html = "";
    let i = 0;
    while (i < d.cols.length) {
      const c = d.cols[i];
      if (i > 0) html += `<span class="dg-arrow" aria-hidden="true">→</span>`;
      if (c.box) {
        let inner = col(c);
        let j = i + 1;
        while (j < d.cols.length && d.cols[j].box === c.box) {
          inner += `<span class="dg-arrow" aria-hidden="true">→</span>` + col(d.cols[j]);
          j += 1;
        }
        html += `<div class="dg-box"><span class="dg-box-label">${esc(c.box)}</span><div class="dg-row">${inner}</div></div>`;
        i = j;
      } else {
        html += col(c);
        i += 1;
      }
    }
    return `<figure class="dg" aria-label="構成図"><div class="dg-row">${html}</div></figure>`;
  };

  // ---------- 右の1画面: ページ内の全ポイントを1画面に並べる ----------
  const page = (note, sIdx) => {
    const secs = sectionsOf(note);
    const sec = secs[sIdx] || secs[0];
    const info = findPage(note.id, sIdx);
    const total = flatPages().length;

    const cards = sec.points.map((idx, k) => {
      const p = note.points[idx];
      const key = pointKey(note.id, idx);
      const ck = App.checked.has(key);
      const fields = BLOCKS.map(([f, label]) => `<div class="f f-${f}"><dt>${label}</dt><dd>${inline(p[f])}</dd></div>`).join("");
      return `<article class="card${ck ? " checked" : ""}${App.flash === key ? " hit" : ""}" data-point-wrap="${esc(key)}">
        <header class="card-head">
          <span class="card-no">${k + 1}</span>
          <h2 class="card-title">${esc(p.title)}</h2>
          <label class="check-label" title="覚えたら印を付ける"><input type="checkbox" data-check="${esc(key)}" ${ck ? "checked" : ""}><span>覚えた</span></label>
        </header>
        ${diagram(p.diagram)}
        <dl class="fields">${fields}</dl>
      </article>`;
    }).join("");

    return `<div class="screen" id="screen">
      <header class="page-head">
        <div class="page-head-main">
          <p class="kicker">ページ ${info ? info.no : sIdx + 1} / ${total}　${esc(note.title)}</p>
          <h1 class="page-title">${esc(sec.title)}</h1>
          ${sec.goal ? `<p class="goal"><b>ゴール</b>${inline(sec.goal)}</p>` : ""}
        </div>
        <div class="search" id="search">
          <button class="icon-btn" type="button" data-action="search" aria-label="キーワードで検索" aria-expanded="false" aria-controls="search-panel" title="キーワードで検索">
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2.2"/><line x1="15.5" y1="15.5" x2="21" y2="21" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>
          </button>
          <div class="search-panel" id="search-panel" hidden>
            <form class="search-form" data-search-form>
              <input type="search" id="search-input" placeholder="キーワード(例 NAT Gateway)" aria-label="検索するキーワード" autocomplete="off">
              <button class="btn" type="submit">検索</button>
            </form>
            <div class="search-results" id="search-results" aria-live="polite"></div>
          </div>
        </div>
      </header>
      <div class="cards" id="cards">${cards}</div>
    </div>`;
  };

  // ---------- キーワード検索 ----------
  const plain = (t) => String(t || "").replace(/\*\*|==|__|`/g, "");
  const search = (query) => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    const hits = [];
    for (const pg of flatPages()) {
      pg.sec.points.forEach((idx) => {
        const p = pg.note.points[idx];
        const text = [pg.sec.title, pg.sec.goal, p.title, ...BLOCKS.map(([f]) => p[f])].map(plain).join(" ");
        const low = text.toLowerCase();
        if (!words.every((w) => low.includes(w))) return;
        const body = BLOCKS.map(([f]) => plain(p[f])).join(" ");
        const at = Math.max(0, body.toLowerCase().indexOf(words[0]));
        const snip = (at > 20 ? "…" : "") + body.slice(Math.max(0, at - 20), at + 60) + "…";
        hits.push({ pg, idx, title: p.title, snip, inTitle: words.every((w) => plain(p.title).toLowerCase().includes(w)) });
      });
    }
    hits.sort((a, b) => Number(b.inTitle) - Number(a.inTitle));
    return hits;
  };
  const mark = (text, words) => {
    let h = esc(text);
    for (const w of words) {
      const re = new RegExp(esc(w).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi");
      h = h.replace(re, (m) => `<b class="hit-word">${m}</b>`);
    }
    return h;
  };
  const searchResults = (query) => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    const hits = search(query);
    if (!words.length) return `<p class="search-note">キーワードを入れて検索してください。</p>`;
    if (!hits.length) return `<p class="search-note">「${esc(query)}」を含むポイントは見つかりませんでした。</p>`;
    const list = hits.slice(0, 60).map((h) => `<li><a class="search-hit" href="#/note/${h.pg.noteId}/${h.pg.sIdx}" data-flash="${esc(pointKey(h.pg.noteId, h.idx))}">
        <span class="search-page">ページ${h.pg.no} ${esc(h.pg.sec.title)}</span>
        <span class="search-title">${mark(h.title, words)}</span>
        <span class="search-snip">${mark(h.snip, words)}</span></a></li>`).join("");
    return `<p class="search-note">${hits.length}件${hits.length > 60 ? "(先頭の60件を表示)" : ""}</p><ol class="search-list">${list}</ol>`;
  };

  const notFound = () => `<div class="empty"><h1>ページが見つかりません</h1><a class="btn" href="#/note/0/0">最初から読む</a></div>`;

  return { tree, page, notFound, searchResults, pointKey, noteDone, sectionDone, sectionsOf, flatPages, findPage, neighbor, GROUPS };
})();
