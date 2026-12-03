/* アプリ本体: ルーティング・演習・模擬試験・保存（localStorage） */
const App = {
  D: null, byId: {}, attempts: [], bookmarks: [], exams: [], readNotes: [],
  quiz: null, activeExam: null, deck: null, cramDeck: null, timerId: null,
  practiceScope: "all", _sum: null,

  nameOf(id) { const it = this.byId[id]; return it ? (it.name || it.title || it.term || id) : id; },
  isBookmarked(id) { return this.bookmarks.some((b) => b.id === id); },
  summary() { if (!this._sum) this._sum = Stats.summarize(this.attempts, this.D.questions); return this._sum; },
  invalidate() { this._sum = null; },

  async load() {
    const res = await fetch("/api/content", { cache: "no-store" });
    if (!res.ok) throw new Error("コンテンツを読み込めませんでした（HTTP " + res.status + "）");
    this.D = await res.json();
    this.byId = {};
    for (const k of ["lessons", "services", "terms", "comparisons", "architectures", "questions"]) for (const it of this.D[k]) this.byId[it.id] = it;
    Util.setNameOf((id) => this.nameOf(id));
    await this.refresh();
    const meta = Store.getMeta("activeExam");
    this.activeExam = meta || null;
  },
  async refresh() {
    this.attempts = Store.getAll("attempts");
    this.bookmarks = Store.getAll("bookmarks");
    this.exams = Store.getAll("exams");
    this.readNotes = Store.getMeta("notesRead") || [];
    this.invalidate();
  },

  // ---------- ノート ----------
  taskLessons(id) { return this.D.lessons.filter((l) => (l.exam_tasks || []).includes(id)); },
  foundationLessons() { return this.D.lessons.filter((l) => !(l.exam_tasks || []).length); },
  taskQuestions(id) {
    if (id === "0") {
      const ids = new Set(this.foundationLessons().map((l) => l.id));
      return this.D.questions.filter((q) => (q.related_lessons || []).some((x) => ids.has(x)));
    }
    const lessonIds = new Set(this.taskLessons(id).map((l) => l.id));
    return this.D.questions.filter((q) => q.task === id || (q.related_lessons || []).some((x) => lessonIds.has(x)));
  },
  buildDeck(taskId) {
    const note = taskId === "0" ? FOUNDATION : NOTES[taskId];
    if (!note) return null;
    const lessons = taskId === "0" ? this.foundationLessons() : this.taskLessons(taskId);
    const slides = [
      { kind: "must", items: note.must, lead: note.lead },
      { kind: "traps", items: note.traps },
    ];
    for (const l of lessons) {
      const paras = String(l.basic_explanation || "").replace(/\r/g, "").split(/\n{2,}/).filter((p) => p.trim() && !p.trim().startsWith("|")).slice(0, 2);
      slides.push({ kind: "lesson", title: "やさしく理解", lessonTitle: l.title, html: `<p class="lead">${Util.inline(l.introduction || "")}</p>${Util.md(paras.join("\n\n"))}` });
      slides.push({ kind: "lesson", title: "覚えるポイント", lessonTitle: l.title, html: `<ul class="must">${(l.key_points || []).map((x) => `<li>${Util.inline(x)}</li>`).join("")}</ul>` });
    }
    const qs = this.taskQuestions(taskId);
    slides.push({ kind: "check", title: "このタスクの確認", lead: `確認問題が ${qs.length} 問あります。解いて定着させましょう。`, count: qs.length });
    return { taskId, title: taskId === "0" ? FOUNDATION.title : `${taskId} ${Views.taskTitle(taskId)}`, lead: note.lead, slides, idx: 0 };
  },
  markRead(taskId) {
    if (this.readNotes.includes(taskId)) return;
    this.readNotes.push(taskId);
    Store.put("meta", { key: "notesRead", value: this.readNotes });
  },

  // ---------- 演習 ----------
  pickQuestions(f) {
    let qs = this.D.questions.slice();
    if (f.domain) qs = qs.filter((q) => String(q.domain) === String(f.domain));
    if (f.scope === "wrong") { const w = new Set(Stats.wrongQuestionIds(this.attempts)); qs = qs.filter((q) => w.has(q.id)); }
    if (f.scope === "bookmarked") qs = qs.filter((q) => this.isBookmarked(q.id));
    if (f.scope === "weak") {
      const s = this.summary();
      const wc = new Set(Stats.weakList(s.byCategory).map((w) => w.key));
      const rv = new Set(Stats.reviewTargets(this.attempts, this.D.questions).map((r) => r.qid));
      qs = qs.filter((q) => wc.has(q.category) || rv.has(q.id));
    }
    qs = Util.shuffle(qs);
    const n = Number(f.count);
    return n > 0 ? qs.slice(0, n) : qs;
  },
  startQuiz(qids, label) {
    if (!qids.length) { alert("該当する問題がありません。"); return; }
    this.quiz = { qids, idx: 0, state: {}, label, done: false };
    location.hash = "#/quiz";
    if (location.hash === "#/quiz") this.render();
  },
  async recordAttempt(qid, sel, mode) {
    const q = this.byId[qid];
    const correct = sel.length === q.correct_answers.length && sel.every((x) => q.correct_answers.includes(x));
    const rec = { qid, ts: Date.now(), correct, sel, mode };
    Store.put("attempts", rec);
    this.attempts.push(rec);
    this.invalidate();
    return correct;
  },

  // ---------- 模擬試験 ----------
  startExam(count, minutes) {
    const g = this.D.exam_guide;
    const pool = Util.shuffle(this.D.questions);
    const picked = [];
    for (const d of g.domains) {
      const n = Math.round((count * d.weight) / 100);
      picked.push(...pool.filter((q) => q.domain === d.id).slice(0, n));
    }
    const have = new Set(picked.map((q) => q.id));
    for (const q of pool) { if (picked.length >= count) break; if (!have.has(q.id)) { picked.push(q); have.add(q.id); } }
    const qids = Util.shuffle(picked.slice(0, count).map((q) => q.id));
    this.activeExam = { id: "exam-" + Date.now(), qids, answers: {}, flags: {}, idx: 0, startedAt: Date.now(), limitSec: minutes * 60 };
    Store.put("meta", { key: "activeExam", value: this.activeExam });
    location.hash = "#/exam-run";
    if (location.hash === "#/exam-run") this.render();
  },
  saveExam() { return Store.put("meta", { key: "activeExam", value: this.activeExam }); },
  async finishExam(auto) {
    const E = this.activeExam;
    if (!E) return;
    const unanswered = E.qids.filter((id) => !(E.answers[id] || []).length).length;
    if (!auto && unanswered && !confirm(`未回答が ${unanswered} 問あります。未回答は不正解になります。採点しますか？`)) return;
    const byDomain = {};
    let correct = 0;
    for (const id of E.qids) {
      const q = this.byId[id];
      const sel = E.answers[id] || [];
      const ok = sel.length === q.correct_answers.length && sel.every((x) => q.correct_answers.includes(x));
      if (ok) correct += 1;
      const d = byDomain[q.domain] || (byDomain[q.domain] = { n: 0, c: 0 });
      d.n += 1;
      if (ok) d.c += 1;
      const rec = { qid: id, ts: Date.now(), correct: ok, sel, mode: "exam" };
      Store.put("attempts", rec);
      this.attempts.push(rec);
    }
    const result = { id: E.id, ts: Date.now(), qids: E.qids, answers: E.answers, total: E.qids.length, correct, rate: Util.pct(correct, E.qids.length), byDomain, durationSec: Math.min(E.limitSec, Math.round((Date.now() - E.startedAt) / 1000)) };
    Store.put("exams", result);
    this.exams.push(result);
    Store.del("meta", "activeExam");
    this.activeExam = null;
    this.invalidate();
    this.stopTimer();
    location.hash = "#/exam-result/" + result.id;
    if (location.hash === "#/exam-result/" + result.id) this.render();
  },
  startTimer() {
    this.stopTimer();
    this.timerId = setInterval(() => {
      const E = this.activeExam;
      const el = document.getElementById("exam-clock");
      if (!E || !el) return this.stopTimer();
      const remain = Math.round((E.startedAt + E.limitSec * 1000 - Date.now()) / 1000);
      el.textContent = Util.fmtClock(remain);
      if (remain <= 0) { this.stopTimer(); alert("制限時間になりました。採点します。"); this.finishExam(true); }
    }, 1000);
  },
  stopTimer() { if (this.timerId) clearInterval(this.timerId); this.timerId = null; },

  // ---------- 画面 ----------
  MENU: [["#/", "ホーム"], ["#/notes", "攻略ノート"], ["#/practice", "問題演習"], ["#/exam", "模擬試験"], ["#/mypage", "マイページ"]],
  renderMenu(path) {
    const match = (h) => {
      if (h === "#/") return path === "/";
      if (h === "#/notes") return path === "/notes" || path.startsWith("/note/") || path === "/cram";
      if (h === "#/practice") return path === "/practice" || path === "/quiz";
      if (h === "#/exam") return path === "/exam" || path.startsWith("/exam-");
      if (h === "#/mypage") return path.startsWith("/mypage") || path === "/bookmarks" || path === "/history" || path === "/settings";
      return false;
    };
    document.getElementById("menu").innerHTML = this.MENU.map(([h, l]) => `<li><a href="${h}" class="${match(h) ? "active" : ""}" ${match(h) ? 'aria-current="page"' : ""}>${l}</a></li>`).join("");
  },
  async render() {
    const path = decodeURIComponent(location.hash.replace(/^#/, "") || "/");
    const [, route, arg] = path.split("/");
    if (route !== "exam-run") this.stopTimer();
    const V = Views;
    let html;
    switch (route || "") {
      case "": html = V.home(); break;
      case "notes": html = V.notes(); break;
      case "note": {
        const taskId = arg || "0";
        if (!this.deck || this.deck.taskId !== taskId) this.deck = this.buildDeck(taskId);
        html = V.deck(); break;
      }
      case "cram": if (!this.cramDeck) this.cramDeck = { idx: 0 }; html = V.cram(); break;
      case "practice": html = V.practice(); break;
      case "quiz": html = V.quiz(); break;
      case "exam": html = V.examSetup(); break;
      case "exam-run": html = V.examRun(); break;
      case "exam-result": html = V.examResult(arg); break;
      case "mypage": html = V.mypage(arg || "bookmarks"); break;
      case "bookmarks": location.replace("#/mypage/bookmarks"); return;
      case "history": location.replace("#/mypage/history"); return;
      case "settings": location.replace("#/mypage/data"); return;
      case "lesson": {
        const l = this.byId[arg];
        const taskId = l && (l.exam_tasks || [])[0] ? l.exam_tasks[0] : "0";
        location.replace("#/note/" + taskId); return;
      }
      default: html = V.notFound();
    }
    document.getElementById("view").innerHTML = html;
    this.renderMenu(path.startsWith("/") ? path : "/" + path);
    document.title = "AWS SAA 合格ノート";
    requestAnimationFrame(() => this.fitAll());
    if (route === "exam-run" && this.activeExam) this.startTimer();
  },
  fitAll() {
    for (const el of document.querySelectorAll(".fit")) {
      el.style.fontSize = "";
      let size = parseFloat(getComputedStyle(el).fontSize) || 16;
      let guard = 0;
      while (el.scrollHeight > el.clientHeight + 2 && size > 11 && guard++ < 40) {
        size -= 0.5;
        el.style.fontSize = size + "px";
      }
    }
  },

  // ---------- 操作 ----------
  termClick(id) { this.showTerm(id); },
  async onAction(el) {
    const act = el.dataset.action, id = el.dataset.id;
    const Q = this.quiz, E = this.activeExam;
    switch (act) {
      case "practice-scope": this.practiceScope = el.dataset.scope; return this.render();
      case "practice-start": {
        const f = { scope: this.practiceScope, domain: document.getElementById("p-domain").value, count: document.getElementById("p-count").value };
        return this.startQuiz(this.pickQuestions(f).map((q) => q.id), "問題演習");
      }
      case "choose": {
        if (!Q || Q.done) return;
        const q = this.byId[Q.qids[Q.idx]];
        const st = Q.state[q.id] || (Q.state[q.id] = { sel: [], checked: false });
        if (st.checked) return;
        if (q.question_type === "single") st.sel = [id];
        else st.sel = st.sel.includes(id) ? st.sel.filter((x) => x !== id) : [...st.sel, id].sort();
        return this.render();
      }
      case "check": {
        const q = this.byId[Q.qids[Q.idx]];
        const st = Q.state[q.id];
        if (!st || !st.sel.length || st.checked) return;
        st.checked = true;
        st.ok = await this.recordAttempt(q.id, st.sel.slice().sort(), "practice");
        return this.render();
      }
      case "next": {
        if (Q.idx + 1 >= Q.qids.length) Q.done = true;
        else Q.idx += 1;
        return this.render();
      }
      case "bookmark": {
        if (this.isBookmarked(id)) { Store.del("bookmarks", id); this.bookmarks = this.bookmarks.filter((b) => b.id !== id); }
        else { const b = { id, kind: el.dataset.kind || "question", ts: Date.now() }; Store.put("bookmarks", b); this.bookmarks.push(b); }
        return this.render();
      }
      case "quiz-one": return this.startQuiz([id], "問題");
      case "quiz-review": {
        const ids = Stats.reviewTargets(this.attempts, this.D.questions).slice(0, 30).map((x) => x.qid);
        return this.startQuiz(Util.shuffle(ids), "苦手・復習");
      }
      case "quiz-exam-wrong": {
        const e = this.exams.find((x) => x.id === id);
        if (!e) return;
        const ids = e.qids.filter((qid) => { const q = this.byId[qid]; const sel = e.answers[qid] || []; return !(sel.length === q.correct_answers.length && sel.every((x) => q.correct_answers.includes(x))); });
        return this.startQuiz(ids, "模擬試験の不正解");
      }
      case "deck-prev": this.deck.idx = Math.max(0, this.deck.idx - 1); return this.render();
      case "deck-next": {
        this.deck.idx = Math.min(this.deck.slides.length - 1, this.deck.idx + 1);
        if (this.deck.idx === this.deck.slides.length - 1) this.markRead(this.deck.taskId);
        return this.render();
      }
      case "deck-quiz": {
        this.markRead(id);
        const qs = Util.shuffle(this.taskQuestions(id).map((q) => q.id));
        return this.startQuiz(qs, "ノートの確認：" + Views.taskTitle(id));
      }
      case "cram-prev": this.cramDeck.idx = Math.max(0, this.cramDeck.idx - 1); return this.render();
      case "cram-next": this.cramDeck.idx = Math.min(CRAM.length - 1, this.cramDeck.idx + 1); return this.render();
      case "exam-start": {
        const n = Math.max(5, Math.min(Number(document.getElementById("e-count").value), this.D.questions.length));
        const m = Math.max(5, Number(document.getElementById("e-minutes").value));
        if (this.D.questions.length < 5) return alert("問題数が不足しています。");
        return this.startExam(n, m);
      }
      case "exam-choose": {
        const q = this.byId[E.qids[E.idx]];
        let sel = E.answers[q.id] || [];
        if (q.question_type === "single") sel = [id];
        else sel = sel.includes(id) ? sel.filter((x) => x !== id) : [...sel, id];
        E.answers[q.id] = sel.sort();
        await this.saveExam();
        return this.render();
      }
      case "exam-prev": E.idx = Math.max(0, E.idx - 1); await this.saveExam(); return this.render();
      case "exam-next": E.idx = Math.min(E.qids.length - 1, E.idx + 1); await this.saveExam(); return this.render();
      case "exam-flag": { const qid = E.qids[E.idx]; E.flags[qid] = !E.flags[qid]; await this.saveExam(); return this.render(); }
      case "exam-submit": return this.finishExam(false);
      case "export": {
        const data = Store.exportAll();
        const blob = new Blob([JSON.stringify(data, null, 1)], { type: "application/json" });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = `aws-saa-backup-${new Date().toISOString().slice(0, 10)}.json`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 2000);
        return this.msg("エクスポートしました。ダウンロードフォルダを確認してください。", true);
      }
      case "import": {
        const f = document.getElementById("import-file").files[0];
        if (!f) return this.msg("ファイルを選んでください。", false);
        const mode = document.getElementById("import-mode").value;
        if (mode === "replace" && !confirm("今の学習データをすべて置き換えます。よろしいですか？")) return;
        try {
          const obj = JSON.parse(await f.text());
          Store.validateImport(obj);
          Store.importAll(obj, mode);
          await this.refresh();
          this.msg("読み込みました。", true);
        } catch (e) { this.msg("読み込みに失敗しました（今のデータは残っています）：" + e.message, false); }
        return;
      }
      case "reset": {
        if (!confirm("学習データをすべて削除します。元に戻せません。よろしいですか？")) return;
        if (prompt("確認のため「削除」と入力してください") !== "削除") return this.msg("キャンセルしました。", false);
        Store.resetAll();
        await this.refresh();
        this.activeExam = null;
        this.quiz = null;
        return this.msg("削除しました。", true);
      }
    }
  },
  msg(text, ok) { const el = document.getElementById("data-msg"); if (el) el.textContent = (ok ? "✓ " : "✗ ") + text; },

  showTerm(id) {
    const t = this.byId[id];
    if (!t) return;
    const dlg = document.getElementById("term-dialog");
    dlg.innerHTML = `<div class="term-box"><button class="term-close" data-close aria-label="閉じる">×</button><p class="term-reading">${Util.esc(t.reading || "")}${t.translation ? "／" + Util.esc(t.translation) : ""}</p><h2>${Util.esc(t.term)}</h2>${Util.md(t.simple_explanation || "")}<button class="btn secondary" data-close>閉じる</button></div>`;
    dlg.hidden = false;
  },
  closeTerm() { document.getElementById("term-dialog").hidden = true; },

  async init() {
    const view = document.getElementById("view");
    try {
      Store.open();
      await this.load();
    } catch (e) {
      view.innerHTML = `<div class="page"><div class="empty"><h1>起動エラー</h1><p>${Util.esc(e.message)}</p><p>サーバーが起動しているか確認して、ページを再読み込みしてください。</p></div></div>`;
      return;
    }
    document.body.addEventListener("click", (ev) => {
      const term = ev.target.closest("a.term");
      if (term) { ev.preventDefault(); return this.showTerm(term.dataset.term); }
      if (ev.target.closest("[data-close]")) { ev.preventDefault(); return this.closeTerm(); }
      if (ev.target.id === "term-dialog") return this.closeTerm();
      const t = ev.target.closest("[data-action]");
      if (t) { ev.preventDefault(); return this.onAction(t); }
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") return this.closeTerm();
      if (document.getElementById("term-dialog").hidden === false) return;
      const onDeck = !!this.deck && location.hash.startsWith("#/note/");
      const onCram = !!this.cramDeck && location.hash === "#/cram";
      if (e.key === "ArrowRight" && onDeck) { document.querySelector('[data-action="deck-next"]')?.click(); }
      if (e.key === "ArrowLeft" && onDeck) { document.querySelector('[data-action="deck-prev"]')?.click(); }
      if (e.key === "ArrowRight" && onCram) { document.querySelector('[data-action="cram-next"]')?.click(); }
      if (e.key === "ArrowLeft" && onCram) { document.querySelector('[data-action="cram-prev"]')?.click(); }
    });
    window.addEventListener("hashchange", () => {
      if (!location.hash.startsWith("#/note/")) this.deck = null;
      if (location.hash !== "#/cram") this.cramDeck = null;
      return this.render();
    });
    window.addEventListener("beforeunload", () => this.stopTimer());
    setInterval(() => fetch("/api/ping", { cache: "no-store" }).catch(() => {}), 15000);
    await this.render();
  },
};
window.App = App;
window.addEventListener("DOMContentLoaded", () => App.init());
