/* 画面: 左の目次（分野 → ノート → ページ）と、右の1ページ表示。
   1ページには複数のポイントをまとめ、チェックはポイントごとに持つ。 */
const Views = (() => {
  const esc = Util.esc;
  const inline = Util.inline;
  const pointKey = (noteId, idx) => `${noteId}#${idx}`;
  const sectionKey = (noteId, sIdx) => `${noteId}@${sIdx}`;

  const GROUPS = [
    { label: "基礎", ids: ["0"] },
    { label: "セキュリティ", ids: ["1.1", "1.2", "1.3"] },
    { label: "設計と可用性", ids: ["2.1", "2.2"] },
    { label: "技術の選び方", ids: ["3.1", "3.2", "3.3", "3.4", "3.5"] },
    { label: "コスト", ids: ["4.1", "4.2", "4.3", "4.4"] },
  ];

  const SHORT = {
    "0": "AWSの全体像",
    "1.1": "IAM：誰に何を許すか",
    "1.2": "入口・秘密・検知",
    "1.3": "データを守る",
    "2.1": "増える・つなぐ",
    "2.2": "止めない・戻す",
    "3.1": "保存方法を選ぶ",
    "3.2": "計算方法を選ぶ",
    "3.3": "データベースを選ぶ",
    "3.4": "ネットワークを選ぶ",
    "3.5": "データを集めて分析する",
    "4.1": "保存の費用",
    "4.2": "計算の費用",
    "4.3": "DBの費用",
    "4.4": "通信の費用",
  };

  const sectionsOf = (note) => SECTIONS[note.id] || [{ title: note.title, points: note.points.map((_p, i) => i) }];

  const noteDone = (note) => note.points.reduce((n, _p, i) => n + (App.checked.has(pointKey(note.id, i)) ? 1 : 0), 0);
  const sectionDone = (note, sec) => sec.points.reduce((n, i) => n + (App.checked.has(pointKey(note.id, i)) ? 1 : 0), 0);

  const flatPages = () => {
    const pages = [];
    for (const note of NOTES) {
      sectionsOf(note).forEach((_sec, sIdx) => pages.push({ noteId: note.id, sIdx }));
    }
    return pages;
  };

  const neighbor = (noteId, sIdx, dir) => {
    const pages = flatPages();
    const at = pages.findIndex((p) => p.noteId === noteId && p.sIdx === sIdx);
    const target = pages[at + dir];
    return target || null;
  };

  // ---------- 左の目次 ----------
  const tree = () => {
    const byId = new Map(NOTES.map((n) => [n.id, n]));
    return GROUPS.map((g) => {
      const notes = g.ids.map((id) => byId.get(id)).filter(Boolean);
      const items = notes.map((n) => {
        const done = noteDone(n);
        const secs = sectionsOf(n).map((sec, sIdx) => {
          const sd = sectionDone(n, sec);
          return `<li><a class="s-link" href="#/note/${n.id}/${sIdx}" data-section="${sectionKey(n.id, sIdx)}">
            <span class="s-title">${esc(sec.title)}</span>
            <span class="s-count" data-sec-count="${sectionKey(n.id, sIdx)}">${sd}/${sec.points.length}</span>
          </a></li>`;
        }).join("");
        return `<li class="note-item" data-note="${n.id}">
          <div class="note-row">
            <button class="chev" type="button" data-toggle="${n.id}" aria-expanded="false" aria-label="${esc(SHORT[n.id] || n.title)}を開く">▸</button>
            <a class="note-link" href="#/note/${n.id}/0">
              <span class="n-id">${n.id === "0" ? "基礎" : n.id}</span>
              <span class="n-title">${esc(SHORT[n.id] || n.title)}</span>
            </a>
            <span class="n-count" data-count="${n.id}">${done}/${n.points.length}</span>
          </div>
          <ul class="section-list">${secs}</ul>
        </li>`;
      }).join("");
      return `<section class="tree-group"><h2 class="tree-label">${esc(g.label)}</h2><ul class="note-list">${items}</ul></section>`;
    }).join("");
  };

  // ---------- 右のページ ----------
  const pointCard = (note, idx) => {
    const p = note.points[idx];
    const key = pointKey(note.id, idx);
    const isChecked = App.checked.has(key);
    return `<article class="point${isChecked ? " checked" : ""}" data-point-wrap="${esc(key)}">
      <div class="point-head">
        <span class="point-no">${idx + 1}</span>
        <h2 class="point-title">${esc(p.title)}</h2>
      </div>
      <div class="blocks">
        <div class="blk why"><b>なぜ必要？</b><p>${inline(p.why)}</p></div>
        <div class="blk what"><b>つまり、何？</b><p>${inline(p.what)}</p></div>
        <div class="blk how"><b>どう動く？</b><p>${inline(p.how)}</p></div>
        <div class="blk ex"><b>たとえると</b><p>${inline(p.example)}</p></div>
        <div class="blk exam"><b>試験では</b><p>${inline(p.exam)}</p></div>
      </div>
      <label class="check-label"><input type="checkbox" data-check="${esc(key)}" ${isChecked ? "checked" : ""}><span>このポイントを覚えた</span></label>
    </article>`;
  };

  const page = (note, sIdx) => {
    const secs = sectionsOf(note);
    const sec = secs[sIdx] || secs[0];
    const prev = neighbor(note.id, sIdx, -1);
    const next = neighbor(note.id, sIdx, 1);
    const link = (target, label, cls) => target
      ? `<a class="btn ${cls}" href="#/note/${target.noteId}/${target.sIdx}">${label}</a>`
      : `<span class="btn ${cls} disabled" aria-disabled="true">${label}</span>`;
    return `<div class="page">
      <header class="page-head">
        <p class="page-kicker">${esc(SHORT[note.id] || note.title)} ・ ページ ${sIdx + 1} / ${secs.length}</p>
        <h1 class="page-title">${esc(sec.title)}</h1>
        <p class="page-sub">このページで覚えること <b>${sec.points.length}</b> ポイント</p>
      </header>
      <div class="points">${sec.points.map((i) => pointCard(note, i)).join("")}</div>
      <footer class="page-foot">
        ${link(prev, "← 前のページ", "secondary")}
        <span class="page-pos">${sIdx + 1} / ${secs.length}</span>
        ${link(next, "次のページ →", "")}
      </footer>
    </div>`;
  };

  const notFound = () => `<div class="empty"><h1>ページが見つかりません</h1><a class="btn" href="#/note/0/0">最初から読む</a></div>`;

  return { tree, page, notFound, pointKey, sectionKey, noteDone, sectionDone, sectionsOf, flatPages, neighbor, GROUPS, SHORT };
})();
