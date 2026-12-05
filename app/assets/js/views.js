/* 画面: 左の目次（ページを1列に並べるだけ。入れ子にしない）と、右の1画面。
   1画面には1ポイントだけを出し、ページ内のポイントはタブで切り替える。 */
const Views = (() => {
  const esc = Util.esc;
  const inline = Util.inline;
  const pointKey = (noteId, idx) => `${noteId}#${idx}`;

  // 試験の4分野（配点は SAA-C03 試験ガイドの値）
  const GROUPS = [
    { label: "基礎", ids: ["0"] },
    { label: "分野1 セキュリティ（30%）", ids: ["1.1", "1.2", "1.3"] },
    { label: "分野2 止まらない設計（26%）", ids: ["2.1", "2.2"] },
    { label: "分野3 高性能な設計（24%）", ids: ["3.1", "3.2", "3.3", "3.4", "3.5"] },
    { label: "分野4 コスト最適化（20%）", ids: ["4.1", "4.2", "4.3", "4.4"] },
  ];

  const BLOCKS = [
    ["why", "なぜ必要？"],
    ["what", "それは何？"],
    ["how", "どう動く？"],
    ["example", "たとえると"],
    ["exam", "試験ではこう問われる"],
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
      html += `<li><a class="toc-link${done === all ? " done" : ""}" href="#/note/${p.noteId}/${p.sIdx}/0" data-section="${p.noteId}@${p.sIdx}" title="${esc(p.sec.title)}">
        <span class="toc-no">${p.no}</span>
        <span class="toc-title">${esc(p.sec.title)}</span>
        <span class="toc-count" data-sec-count="${p.noteId}@${p.sIdx}">${done}/${all}</span>
      </a></li>`;
    }
    return html + "</ol>";
  };

  // ---------- 右の1画面 ----------
  const page = (note, sIdx, pIdx) => {
    const secs = sectionsOf(note);
    const sec = secs[sIdx] || secs[0];
    const info = findPage(note.id, sIdx);
    const total = flatPages().length;
    const idx = sec.points[pIdx];
    const p = note.points[idx];
    const key = pointKey(note.id, idx);
    const isChecked = App.checked.has(key);

    const tabs = sec.points.map((i, k) => {
      const on = k === pIdx;
      const ck = App.checked.has(pointKey(note.id, i));
      return `<a class="tab${on ? " on" : ""}${ck ? " ck" : ""}" href="#/note/${note.id}/${sIdx}/${k}" ${on ? 'aria-current="true"' : ""} title="${esc(note.points[i].title)}">
        <span class="tab-mark" aria-hidden="true">${ck ? "✓" : k + 1}</span><span class="tab-text">${esc(note.points[i].title)}</span></a>`;
    }).join("");

    const blocks = BLOCKS.map(([k, label]) => `<section class="blk blk-${k}"><h3>${label}</h3><p>${inline(p[k])}</p></section>`).join("");

    return `<div class="screen" id="screen">
      <header class="page-head">
        <p class="kicker">ページ ${info ? info.no : sIdx + 1} / ${total} ・ ${esc(note.title)}</p>
        <h1 class="page-title">${esc(sec.title)}</h1>
        ${sec.goal ? `<p class="goal"><b>ゴール</b>${esc(sec.goal)}</p>` : ""}
      </header>
      <nav class="tabs" aria-label="このページのポイント">${tabs}</nav>
      <article class="point${isChecked ? " checked" : ""}" data-point-wrap="${esc(key)}">
        <h2 class="point-title"><span class="point-no">${pIdx + 1}/${sec.points.length}</span>${esc(p.title)}</h2>
        <div class="blocks">${blocks}</div>
      </article>
      <footer class="foot">
        <button class="btn secondary" type="button" data-action="prev">← 前へ</button>
        <label class="check-label"><input type="checkbox" data-check="${esc(key)}" ${isChecked ? "checked" : ""}><span>このポイントを覚えた</span></label>
        <button class="btn" type="button" data-action="next">次へ →</button>
      </footer>
    </div>`;
  };

  const notFound = () => `<div class="empty"><h1>ページが見つかりません</h1><a class="btn" href="#/note/0/0/0">最初から読む</a></div>`;

  return { tree, page, notFound, pointKey, noteDone, sectionDone, sectionsOf, flatPages, findPage, neighbor, GROUPS };
})();
