/* 画面: ノート一覧と、1ポイント1画面のノート */
const Views = (() => {
  const A = () => window.App;
  const esc = Util.esc;
  const inline = Util.inline;
  const bar = (v) => `<div class="bar"><span style="width:${Math.max(0, Math.min(100, v))}%"></span></div>`;

  const pointKey = (noteId, idx) => `${noteId}#${idx}`;
  const noteDone = (note) => note.points.reduce((n, _p, i) => n + (A().checked.has(pointKey(note.id, i)) ? 1 : 0), 0);

  // ---------- ノート一覧（ホーム） ----------
  const home = () => {
    const a = A();
    const total = a.totalPoints;
    const done = a.checked.size;
    const cards = NOTES.map((n) => {
      const c = noteDone(n);
      const p = Util.pct(c, n.points.length);
      return `<a class="note-card ${c === n.points.length ? "done" : ""}" href="#/note/${n.id}">
        <div class="note-top"><span class="note-tag">${esc(n.tag)}</span><span class="note-id">${n.id === "0" ? "基礎" : n.id}</span></div>
        <h2>${esc(n.title)}</h2>
        <p class="note-lead">${esc(n.lead)}</p>
        ${bar(p)}
        <div class="note-foot-line"><span>${c === n.points.length ? "✓ 完了" : `${c} / ${n.points.length} ポイント`}</span><span class="go">読む →</span></div>
      </a>`;
    }).join("");
    return `<div class="page list-page">
      <section class="list-hero">
        <div class="hero-copy">
          <p class="kicker">AWS SAA 合格ノート</p>
          <h1>AWSをゼロから、1ポイントずつ。</h1>
          <p class="sub">むずかしい言葉は、ぜんぶ意味から説明します。読み終えたポイントにチェックを付けると、進み具合が残ります。</p>
        </div>
        <div class="overall">
          <span class="overall-label">ぜんぶの進み具合</span>
          <b>${done} <small>/ ${total}</small></b>
          <span class="overall-pct">${Util.pct(done, total)}%</span>
          ${bar(Util.pct(done, total))}
        </div>
      </section>
      <div class="note-grid">${cards}</div>
      <p class="list-note">全${NOTES.length}冊・${total}ポイント。${a.memoryOnly ? "この環境では保存できません。" : "チェックはこのブラウザに保存されます。"}</p>
    </div>`;
  };

  // ---------- ノート（1ポイント1画面） ----------
  const deck = () => {
    const a = A();
    const n = a.note;
    if (!n) return notFound();
    const p = n.points[a.pointIdx];
    const key = pointKey(n.id, a.pointIdx);
    const isChecked = a.checked.has(key);
    const last = a.pointIdx + 1 >= n.points.length;
    const c = noteDone(n);
    return `<div class="page note-page">
      <header class="note-head">
        <a class="back" href="#/">← ノート一覧</a>
        <span class="note-head-title">${esc(n.title)}</span>
        <span class="note-head-count">${a.pointIdx + 1} / ${n.points.length}</span>
      </header>
      <div class="note-progress">${bar(Util.pct(c, n.points.length))}<span>${c} / ${n.points.length} ポイント覚えた</span></div>
      <section class="point-body fit">
        <p class="point-kicker">${esc(n.tag)} ・ ポイント ${a.pointIdx + 1}</p>
        <h1 class="point-title">${esc(p.title)}</h1>
        <div class="blocks">
          <div class="blk why"><b>なぜ必要？</b><p>${inline(p.why)}</p></div>
          <div class="blk what"><b>つまり、何？</b><p>${inline(p.what)}</p></div>
          <div class="blk how"><b>どう動く？</b><p>${inline(p.how)}</p></div>
          <div class="blk ex"><b>たとえると</b><p>${inline(p.example)}</p></div>
          <div class="blk exam"><b>試験では</b><p>${inline(p.exam)}</p></div>
        </div>
      </section>
      <footer class="note-foot">
        <button class="btn secondary" data-action="prev" ${a.pointIdx === 0 ? "disabled" : ""}>← 前へ</button>
        <label class="check-label"><input type="checkbox" data-check="${esc(key)}" ${isChecked ? "checked" : ""}><span>このポイントを覚えた</span></label>
        ${last
          ? `<a class="btn" href="#/">一覧へ戻る</a>`
          : `<button class="btn" data-action="next">次へ →</button>`}
      </footer>
    </div>`;
  };

  const notFound = () => `<div class="page"><div class="empty"><h1>ページが見つかりません</h1><a class="btn" href="#/">ノート一覧へ</a></div></div>`;

  return { home, deck, notFound, pointKey, noteDone };
})();
