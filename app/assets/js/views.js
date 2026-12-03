/* 画面: 1ページ1画面（スクロールなし）で読む学習ノート */
const Views = (() => {
  const A = () => window.App;
  const esc = Util.esc;
  const inline = Util.inline;

  const domainName = (id) => {
    const d = A().D.exam_guide.domains.find((x) => String(x.id) === String(id));
    return d ? `分野${d.id} ${d.name_ja}` : `分野${id}`;
  };
  const domainShort = (id) => {
    const d = A().D.exam_guide.domains.find((x) => String(x.id) === String(id));
    return d ? d.name_ja : `分野${id}`;
  };
  const taskTitle = (id) => {
    const t = A().D.exam_guide.tasks.find((x) => x.id === id);
    return t ? t.title_ja : id;
  };
  const taskLessons = (id) => A().D.lessons.filter((l) => (l.exam_tasks || []).includes(id));
  const foundationLessons = () => A().D.lessons.filter((l) => !(l.exam_tasks || []).length);

  const bar = (v, cls = "") => `<div class="bar ${cls}"><span style="width:${Math.max(0, Math.min(100, v || 0))}%"></span></div>`;
  const btn = (label, href, cls = "btn") => `<a class="${cls}" href="${href}">${label}</a>`;

  const listMust = (items) => `<ul class="must">${items.map((x) => `<li>${inline(x)}</li>`).join("")}</ul>`;
  const listTrap = (items) => `<ul class="trap">${items.map((x) => `<li>${inline(x)}</li>`).join("")}</ul>`;

  // ---------- ホーム ----------
  const home = () => {
    const a = A();
    const s = a.summary();
    const answered = s.uniqueAnswered;
    const total = a.D.questions.length;
    const read = a.readNotes.length;
    const best = a.exams.length ? Math.max(...a.exams.map((e) => e.rate)) : null;
    const cram = CRAM[new Date().getDate() % CRAM.length];
    return `<div class="page home">
      <section class="hero">
        <div>
          <p class="hero-kicker">SAA-C03 合格ノート</p>
          <h1>1画面ずつ、合格へ。</h1>
          <p class="hero-lead">この15ノートと330問をくり返せば、80%に届きます。むずかしい言葉は青い下線をクリック。重要なところは<span class="sample-red">赤</span>、<span class="sample-mark">黄色</span>、<span class="sample-num">下線</span>で示します。</p>
        </div>
        <div class="hero-stats">
          <div><b>${answered}</b><span>/ ${total} 問</span></div>
          <div><b>${read}</b><span>/ 15 ノート</span></div>
          <div><b>${best === null ? "—" : best + "%"}</b><span>模試ベスト</span></div>
        </div>
      </section>
      <div class="home-grid">
        <a class="action" href="#/notes"><span class="ico">1</span><b>攻略ノート</b><small>14タスク＋基礎を1画面ずつ</small><span class="go">読む →</span></a>
        <a class="action" href="#/practice"><span class="ico">2</span><b>問題演習</b><small>330問から選んで解く</small><span class="go">解く →</span></a>
        <a class="action" href="#/exam"><span class="ico">3</span><b>模擬試験</b><small>65問・130分・80%目標</small><span class="go">受ける →</span></a>
        <a class="action" href="#/mypage"><span class="ico">4</span><b>マイページ</b><small>ブックマーク・履歴・保存</small><span class="go">見る →</span></a>
      </div>
      <div class="home-bottom">
        <a class="cram-card" href="#/cram"><span class="cram-label">直前暗記</span><b>${esc(Util.plain(cram[1]))}</b><span class="go">20の必殺ポイント →</span></a>
        <div class="progress-card">
          <div class="row-between"><b>学習の進み具合</b><span>${Util.pct(answered, total)}%</span></div>
          ${bar(Util.pct(answered, total))}
          <p class="tiny">解いた問題 ${answered} / ${total}。まちがえた問題は「問題演習」から復習できます。</p>
        </div>
      </div>
    </div>`;
  };

  // ---------- 攻略ノート一覧 ----------
  const notes = () => {
    const a = A();
    const read = new Set(a.readNotes);
    const domainCards = a.D.exam_guide.domains.map((d) => {
      const tasks = a.D.exam_guide.tasks.filter((t) => String(t.domain) === String(d.id));
      const done = tasks.filter((t) => read.has(t.id)).length;
      return `<section class="domain-card">
        <header><div><span class="domain-no">分野${d.id}</span><h2>${esc(d.name_ja)}</h2></div><span class="weight">${d.weight}%</span></header>
        ${bar(Util.pct(done, tasks.length), "thin")}
        <div class="task-list">${tasks.map((t) => `<a class="task ${read.has(t.id) ? "read" : ""}" href="#/note/${t.id}"><span class="check">${read.has(t.id) ? "✓" : "○"}</span><span>${esc(t.title_ja)}</span><span class="arrow">→</span></a>`).join("")}</div>
      </section>`;
    }).join("");
    return `<div class="page notes-page">
      <header class="page-head"><div><h1>攻略ノート</h1><p class="sub">試験に出るところだけ。1枚ずつ読んで、最後に確認問題を解きます。</p></div>
      <a class="btn secondary" href="#/cram">直前暗記 20</a></header>
      <div class="notes-grid">
        <section class="domain-card foundation">
          <header><div><span class="domain-no">はじめに</span><h2>${esc(FOUNDATION.title)}</h2></div><span class="weight">基礎</span></header>
          <p class="small muted">${esc(FOUNDATION.lead)}</p>
          <a class="task" href="#/note/0"><span class="check">${read.has("0") ? "✓" : "○"}</span><span>AWSの地図と責任共有モデル</span><span class="arrow">→</span></a>
        </section>
        ${domainCards}
      </div>
    </div>`;
  };

  // ---------- ノート（スライド） ----------
  const deck = () => {
    const a = A();
    const d = a.deck;
    if (!d) return notFound();
    const s = d.slides[d.idx];
    const p = Util.pct(d.idx + 1, d.slides.length);
    let body = "";
    if (s.kind === "must") body = `<h2 class="slide-title">合格ポイント</h2><p class="slide-lead">${esc(d.lead || "")}</p>${listMust(s.items)}`;
    else if (s.kind === "traps") body = `<h2 class="slide-title">ひっかけ注意</h2><p class="slide-lead">ここを間違えると点数を落とします。</p>${listTrap(s.items)}`;
    else if (s.kind === "lesson") body = `<p class="slide-kicker">${esc(s.lessonTitle)}</p><h2 class="slide-title">${esc(s.title)}</h2>${s.html}`;
    else if (s.kind === "check") body = `<div class="check-slide"><span class="big-check">✓</span><h2 class="slide-title">${esc(s.title)}</h2><p class="slide-lead">${esc(s.lead)}</p><button class="btn" data-action="deck-quiz" data-id="${esc(d.taskId)}">確認問題を解く（${s.count}問）</button><a class="btn secondary" href="#/notes">ノート一覧へ</a></div>`;
    return `<div class="page deck">
      <header class="deck-head"><a class="back" href="#/notes">← ノート一覧</a><span class="deck-title">${esc(d.title)}</span><span class="deck-count">${d.idx + 1} / ${d.slides.length}</span></header>
      ${bar(p, "thin")}
      <section class="deck-body fit" id="deck-body">${body}</section>
      <footer class="deck-foot">
        <button class="btn secondary" data-action="deck-prev" ${d.idx === 0 ? "disabled" : ""}>← 前へ</button>
        ${d.idx + 1 < d.slides.length ? `<button class="btn" data-action="deck-next">次へ →</button>` : `<a class="btn" href="#/notes">完了</a>`}
      </footer>
    </div>`;
  };

  // ---------- 直前暗記 ----------
  const cram = () => {
    const a = A();
    const d = a.cramDeck;
    if (!d) return notFound();
    const [tag, text] = CRAM[d.idx];
    return `<div class="page deck cram-page">
      <header class="deck-head"><a class="back" href="#/">← ホーム</a><span class="deck-title">直前暗記</span><span class="deck-count">${d.idx + 1} / ${CRAM.length}</span></header>
      ${bar(Util.pct(d.idx + 1, CRAM.length), "thin")}
      <section class="deck-body fit"><div class="cram-slide"><span class="cram-tag">${esc(tag)}</span><div class="cram-text">${inline(text)}</div></div></section>
      <footer class="deck-foot">
        <button class="btn secondary" data-action="cram-prev" ${d.idx === 0 ? "disabled" : ""}>← 前へ</button>
        ${d.idx + 1 < CRAM.length ? `<button class="btn" data-action="cram-next">次へ →</button>` : `<a class="btn" href="#/exam">模擬試験へ</a>`}
      </footer>
    </div>`;
  };

  // ---------- 問題演習設定 ----------
  const practice = () => {
    const a = A();
    const s = a.summary();
    const scope = a.practiceScope || "all";
    const chip = (v, label) => `<button type="button" class="chip ${scope === v ? "on" : ""}" data-action="practice-scope" data-scope="${v}">${label}</button>`;
    return `<div class="page practice-page">
      <header class="page-head"><div><h1>問題演習</h1><p class="sub">解いたらすぐに「なぜ？」が出ます。まちがえた問題は自動で記録されます。</p></div></header>
      <div class="practice-box">
        <div class="section-label">出題する範囲</div>
        <div class="chips">${chip("all", "全問題")}${chip("wrong", `間違えた ${Stats.wrongQuestionIds(a.attempts).length}`)}${chip("bookmarked", `ブックマーク ${a.bookmarks.length}`)}${chip("weak", "苦手")}</div>
        <div class="practice-row">
          <label>分野<select id="p-domain"><option value="">すべて</option>${a.D.exam_guide.domains.map((d) => `<option value="${d.id}">分野${d.id} ${esc(d.name_ja)}</option>`).join("")}</select></label>
          <label>問題数<select id="p-count"><option value="10">10問</option><option value="20" selected>20問</option><option value="30">30問</option><option value="0">該当すべて</option></select></label>
        </div>
        <div class="practice-summary"><span>全 <b>${a.D.questions.length}</b> 問</span><span>未回答 <b>${a.D.questions.length - s.uniqueAnswered}</b> 問</span><span>正答率 <b>${s.total ? Util.pct(s.correct, s.total) + "%" : "—"}</b></span></div>
        <button class="btn big" data-action="practice-start">この条件で始める</button>
      </div>
    </div>`;
  };

  // ---------- クイズ ----------
  const choiceBtn = (q, c, st) => {
    const sel = st.sel.includes(c.id);
    let cls = "choice";
    if (st.checked) {
      if (q.correct_answers.includes(c.id)) cls += " correct";
      else if (sel) cls += " wrong";
    } else if (sel) cls += " selected";
    return `<button type="button" class="${cls}" data-action="choose" data-id="${c.id}" ${st.checked ? "disabled" : ""}><span class="mark">${c.id}</span>${inline(c.text)}</button>`;
  };

  const quiz = () => {
    const a = A();
    const Q = a.quiz;
    if (!Q) return `<div class="page"><div class="empty"><h1>演習がありません</h1>${btn("問題演習へ", "#/practice")}</div></div>`;
    if (Q.done) {
      const correct = Q.qids.filter((id) => Q.state[id] && Q.state[id].ok).length;
      const rate = Util.pct(correct, Q.qids.length);
      return `<div class="page result-page">
        <div class="result-hero ${rate >= 80 ? "pass" : ""}"><span class="result-label">${esc(Q.label)}</span><b class="result-score">${rate}%</b><span>${correct} / ${Q.qids.length} 問正解</span></div>
        <div class="result-actions">${btn("もう一度", "#/practice")}${btn("間違えた問題を復習", "#/practice", "btn secondary")}<a class="btn secondary" href="#/">ホーム</a></div>
        <p class="center muted small">80%を超えるまで、まちがえた問題をくり返しましょう。</p>
      </div>`;
    }
    const q = a.byId[Q.qids[Q.idx]];
    const st = Q.state[q.id] || (Q.state[q.id] = { sel: [], checked: false });
    const answered = st.checked;
    const reasons = q.choices.map((c) => `<div class="reason ${q.correct_answers.includes(c.id) ? "ok" : "ng"}"><b>${c.id}</b> ${inline(Util.short(q.choice_explanations[c.id], 64))}</div>`).join("");
    return `<div class="page quiz-page">
      <header class="quiz-head"><span class="quiz-label">${esc(Q.label)}</span><span class="quiz-count">${Q.idx + 1} / ${Q.qids.length}</span></header>
      ${bar(Util.pct(Q.idx, Q.qids.length), "thin")}
      <div class="quiz-meta"><span class="tag">分野${q.domain}</span><span class="tag">タスク ${q.task}</span><span class="tag">${q.question_type === "multiple" ? "複数選択" : "単一選択"}</span></div>
      <div class="qtext fit">${inline(q.question)}</div>
      <div class="choices ${q.question_type === "multiple" ? "multi" : ""}" role="group" aria-label="選択肢">${q.choices.map((c) => choiceBtn(q, c, st)).join("")}</div>
      ${answered ? `<div class="explain fit">
        <div class="why ${st.ok ? "ok" : "ng"}"><b>${st.ok ? "正解！" : "不正解…"} 正解は ${q.correct_answers.join("・")}</b><br>${inline(Util.short(q.explanation, 210))}</div>
        <div class="reasons">${reasons}</div>
      </div>` : ""}
      <footer class="quiz-foot">
        <button class="btn secondary" data-action="bookmark" data-id="${q.id}" data-kind="question">${a.isBookmarked(q.id) ? "★ 保存済み" : "☆ ブックマーク"}</button>
        ${answered
          ? `<button class="btn" data-action="next">${Q.idx + 1 >= Q.qids.length ? "結果を見る" : "次の問題へ →"}</button>`
          : `<button class="btn" data-action="check" ${st.sel.length ? "" : "disabled"}>答え合わせ</button>`}
      </footer>
    </div>`;
  };

  // ---------- 模擬試験 ----------
  const examSetup = () => {
    const a = A();
    const g = a.D.exam_guide;
    const max = Math.min(g.total_questions, a.D.questions.length);
    const last = a.exams.slice().sort((x, y) => y.ts - x.ts).slice(0, 3);
    return `<div class="page exam-setup">
      <header class="page-head"><div><h1>模擬試験</h1><p class="sub">本番と同じ配分で出題します。目標は <b class="em">80%</b>。</p></div></header>
      <div class="exam-info"><div><b>65問</b><span>採点対象50＋対象外15</span></div><div><b>130分</b><span>本番の制限時間</span></div><div><b>720</b><span>合格スコア（参考）</span></div></div>
      <div class="exam-form">
        <label>問題数<input id="e-count" type="number" min="5" max="${max}" value="${max}"></label>
        <label>制限時間（分）<input id="e-minutes" type="number" min="5" max="300" value="${Math.round((max * g.duration_minutes) / g.total_questions)}"></label>
        <button class="btn big" data-action="exam-start">試験を開始</button>
      </div>
      <p class="tiny muted center">このシステムの得点は公式スコアとは換算できません。80%を合格ラインの目安にしてください。</p>
      ${last.length ? `<div class="exam-history">${last.map((e) => `<a href="#/exam-result/${e.id}"><b>${e.rate}%</b><span>${Util.fmtDate(e.ts)}</span></a>`).join("")}</div>` : ""}
    </div>`;
  };

  const examRun = () => {
    const a = A();
    const E = a.activeExam;
    if (!E) return `<div class="page"><div class="empty"><h1>試験がありません</h1>${btn("模擬試験へ", "#/exam")}</div></div>`;
    const q = a.byId[E.qids[E.idx]];
    const sel = E.answers[q.id] || [];
    const remain = Math.round((E.startedAt + E.limitSec * 1000 - Date.now()) / 1000);
    const st = { sel, checked: false };
    return `<div class="page exam-run">
      <header class="exam-head"><span class="timer ${remain < 300 ? "low" : ""}" id="exam-clock">${Util.fmtClock(remain)}</span><span>問 ${E.idx + 1} / ${E.qids.length}</span><span>回答 ${Object.keys(E.answers).length}</span></header>
      ${bar(Util.pct(E.idx, E.qids.length), "thin")}
      <div class="quiz-meta"><span class="tag">${q.question_type === "multiple" ? "複数選択" : "単一選択"}</span>${E.flags[q.id] ? '<span class="tag flag">⚑ 見直し</span>' : ""}</div>
      <div class="qtext fit">${inline(q.question)}</div>
      <div class="choices ${q.question_type === "multiple" ? "multi" : ""}">${q.choices.map((c) => `<button type="button" class="choice ${sel.includes(c.id) ? "selected" : ""}" data-action="exam-choose" data-id="${c.id}"><span class="mark">${c.id}</span>${inline(c.text)}</button>`).join("")}</div>
      <footer class="exam-foot">
        <button class="btn secondary" data-action="exam-prev" ${E.idx === 0 ? "disabled" : ""}>← 前へ</button>
        <button class="btn secondary" data-action="exam-flag">${E.flags[q.id] ? "⚑ 解除" : "⚐ 見直し"}</button>
        ${E.idx + 1 < E.qids.length ? `<button class="btn" data-action="exam-next">次へ →</button>` : `<button class="btn danger" data-action="exam-submit">採点する</button>`}
      </footer>
    </div>`;
  };

  const examResult = (id) => {
    const a = A();
    const e = a.exams.find((x) => x.id === id);
    if (!e) return notFound();
    const pass = e.rate >= 80;
    const rows = Object.entries(e.byDomain).map(([d, v]) => `<div class="domain-bar"><div class="row-between"><span>${esc(domainShort(d))}</span><b>${Util.pct(v.c, v.n)}%</b></div>${bar(Util.pct(v.c, v.n), "thin")}</div>`).join("");
    return `<div class="page result-page">
      <div class="result-hero ${pass ? "pass" : ""}"><span class="result-label">模擬試験の結果</span><b class="result-score">${e.rate}%</b><span>${e.correct} / ${e.total} 問正解</span><span class="verdict">${pass ? "目標の80%に到達！" : "あと少し。まちがいを復習しよう。"}</span></div>
      <div class="domain-bars">${rows}</div>
      <div class="result-actions"><button class="btn" data-action="quiz-exam-wrong" data-id="${e.id}">間違えた問題を復習</button><a class="btn secondary" href="#/exam">もう一度受ける</a><a class="btn secondary" href="#/">ホーム</a></div>
    </div>`;
  };

  // ---------- マイページ ----------
  const mypage = (tab = "bookmarks") => {
    const a = A();
    const s = a.summary();
    const tabs = [["bookmarks", "ブックマーク"], ["history", "学習履歴"], ["data", "保存・読み込み"]];
    let body = "";
    if (tab === "bookmarks") {
      const list = a.bookmarks.slice().sort((x, y) => y.ts - x.ts).slice(0, 7);
      body = list.length
        ? `<div class="mini-list">${list.map((b) => {
            const q = a.byId[b.id];
            const label = q ? Util.short(q.question, 70) : (b.id.startsWith("0") || b.id.startsWith("1") || b.id.startsWith("2") || b.id.startsWith("3") || b.id.startsWith("4") ? taskTitle(b.id) : a.nameOf(b.id));
            const action = b.kind === "question" ? `<button class="mini-btn" data-action="quiz-one" data-id="${b.id}">解く</button>` : `<a class="mini-btn" href="#/note/${b.id}">読む</a>`;
            return `<div class="mini-row"><span class="mini-kind">${b.kind === "question" ? "問" : "ノート"}</span><span class="mini-text">${esc(label)}</span>${action}</div>`;
          }).join("")}</div>`
        : `<div class="empty"><p>まだブックマークがありません。</p>${btn("問題演習へ", "#/practice")}</div>`;
    } else if (tab === "history") {
      const recent = a.attempts.slice().sort((x, y) => y.ts - x.ts).slice(0, 7);
      body = `<div class="history-summary"><div><b>${s.total}</b><span>回答</span></div><div><b>${s.total ? Util.pct(s.correct, s.total) : "—"}%</b><span>正答率</span></div><div><b>${s.uniqueAnswered}</b><span>解いた問題</span></div></div>
        ${recent.length ? `<div class="mini-list">${recent.map((x) => { const q = a.byId[x.qid]; return `<div class="mini-row"><span class="mini-kind ${x.correct ? "ok" : "ng"}">${x.correct ? "✓" : "✗"}</span><span class="mini-text">${esc(q ? Util.short(q.question, 62) : x.qid)}</span><span class="mini-date">${Util.fmtDate(x.ts).slice(5, 16)}</span></div>`; }).join("")}</div>` : `<div class="empty"><p>まだ履歴がありません。</p></div>`}
        <div class="result-actions"><button class="btn" data-action="quiz-review">間違えた問題を復習</button></div>`;
    } else {
      body = `<div class="data-note">学習データはこのブラウザに保存されます（Macでも同じ）。ブラウザのデータを消す前にバックアップしてください。</div>
        <div class="data-actions">
          <button class="btn" data-action="export">エクスポート</button>
          <label class="file-btn">インポート<input id="import-file" type="file" accept="application/json"></label>
          <select id="import-mode"><option value="merge">追加で読み込む</option><option value="replace">置き換える</option></select>
          <button class="btn secondary" data-action="import">読み込む</button>
        </div>
        <div class="danger-zone"><b>学習データをすべて削除</b><p class="tiny">元に戻せません。必要なら先にエクスポートしてください。</p><button class="btn danger" data-action="reset">削除する</button></div>
        <p id="data-msg" class="data-msg" role="status"></p>`;
    }
    return `<div class="page mypage">
      <header class="page-head"><div><h1>マイページ</h1><p class="sub">保存した問題、これまでの記録、データの引っ越し。</p></div></header>
      <nav class="tabs">${tabs.map(([v, l]) => `<a class="${tab === v ? "on" : ""}" href="#/mypage/${v}">${l}</a>`).join("")}</nav>
      <section class="tab-body fit">${body}</section>
    </div>`;
  };

  const notFound = () => `<div class="page"><div class="empty"><h1>ページが見つかりません</h1>${btn("ホームへ", "#/")}</div></div>`;

  return { home, notes, deck, cram, practice, quiz, examSetup, examRun, examResult, mypage, notFound, domainName, domainShort, taskTitle, taskLessons, foundationLessons };
})();
