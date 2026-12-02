/* アプリ本体: 状態管理・ルーティング・操作ハンドラ */
const App = {
  D: null, byId: {}, attempts: [], lessonRecs: [], bookmarks: [], exams: [],
  quiz: null, activeExam: null, timerId: null, searchIndex: null, touchNext: true,

  nameOf(id) { const it = this.byId[id]; return it ? (it.name || it.title || it.term || id) : id; },
  isBookmarked(id) { return this.bookmarks.some((b) => b.id === id); },
  lessonRec(id) { return this.lessonRecs.find((r) => r.id === id); },
  lessonState(l) { return Stats.lessonStatus(l, this.lessonRec(l.id), this.attempts, this.D.questions); },

  async load() {
    const res = await fetch("/api/content", { cache: "no-store" });
    if (!res.ok) throw new Error("コンテンツを読み込めませんでした（HTTP " + res.status + "）");
    this.D = await res.json();
    this.byId = {};
    for (const k of ["lessons", "services", "terms", "comparisons", "architectures", "questions"]) for (const it of this.D[k]) this.byId[it.id] = it;
    Util.setNameOf((id) => this.nameOf(id));
    await this.refresh();
    const meta = await DB.get("meta", "activeExam");
    this.activeExam = meta ? meta.value : null;
  },
  async refresh() {
    [this.attempts, this.lessonRecs, this.bookmarks, this.exams] = await Promise.all([DB.getAll("attempts"), DB.getAll("lessons"), DB.getAll("bookmarks"), DB.getAll("exams")]);
  },

  // ---------- 検索 ----------
  buildIndex() {
    const strip = (o) => JSON.stringify(o, (k, v) => (k === "sources" || k === "id" || k.startsWith("related") || k === "last_verified" || k === "review_status" ? undefined : v));
    const idx = [];
    const add = (kind, it, title, snippetSrc) => idx.push({ kind, id: it.id, title, text: (title + " " + strip(it)).toLowerCase(), snippet: snippetSrc });
    for (const l of this.D.lessons) add("lesson", l, l.title, l.introduction || "");
    for (const s of this.D.services) add("service", s, `${s.name} ${s.official_name || ""} ${s.abbreviation || ""}`, s.overview || "");
    for (const t of this.D.terms) add("term", t, `${t.term} ${t.translation} ${t.reading}`, t.simple_explanation || "");
    for (const c of this.D.comparisons) add("comparison", c, c.title, c.summary || "");
    for (const c of this.D.architectures) add("architecture", c, c.title, c.summary || "");
    for (const q of this.D.questions) add("question", q, q.question.slice(0, 40), q.question.slice(0, 100));
    this.searchIndex = idx;
  },
  search(query) {
    if (!this.searchIndex) this.buildIndex();
    const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
    if (!terms.length) return [];
    const out = [];
    for (const e of this.searchIndex) {
      if (!terms.every((t) => e.text.includes(t))) continue;
      const inTitle = terms.every((t) => e.title.toLowerCase().includes(t));
      out.push({ ...e, score: (inTitle ? 10 : 0) + ({ service: 3, term: 3, lesson: 2, comparison: 2, architecture: 1, question: 0 })[e.kind] });
    }
    return out.sort((a, b) => b.score - a.score).slice(0, 60);
  },

  // ---------- 記録 ----------
  async recordAttempt(qid, sel, mode) {
    const q = this.byId[qid];
    const correct = sel.length === q.correct_answers.length && sel.every((x) => q.correct_answers.includes(x));
    const rec = { qid, ts: Date.now(), correct, sel, mode };
    await DB.put("attempts", rec);
    this.attempts.push(rec);
    return correct;
  },
  async touchLesson(id) {
    const old = this.lessonRec(id) || { id, count: 0 };
    const rec = { ...old, opened: true, firstOpened: old.firstOpened || Date.now(), lastOpened: Date.now(), count: (old.count || 0) + 1 };
    await DB.put("lessons", rec);
    this.lessonRecs = this.lessonRecs.filter((r) => r.id !== id).concat(rec);
  },

  // ---------- 演習 ----------
  startQuiz(qids, label) {
    if (!qids.length) { alert("該当する問題がありません。"); return; }
    this.quiz = { qids, idx: 0, state: {}, label, done: false };
    location.hash = "#/quiz";
    if (location.hash === "#/quiz") this.render();
  },
  pickQuestions(f) {
    let qs = this.D.questions.slice();
    if (f.domain) qs = qs.filter((q) => String(q.domain) === String(f.domain));
    if (f.task) qs = qs.filter((q) => q.task === f.task);
    if (f.service) qs = qs.filter((q) => (q.related_services || []).includes(f.service));
    if (f.difficulty) qs = qs.filter((q) => q.difficulty === f.difficulty);
    if (f.type) qs = qs.filter((q) => q.question_type === f.type);
    const answered = new Set(this.attempts.map((a) => a.qid));
    if (f.scope === "unanswered") qs = qs.filter((q) => !answered.has(q.id));
    if (f.scope === "wrong") { const w = new Set(Stats.wrongQuestionIds(this.attempts)); qs = qs.filter((q) => w.has(q.id)); }
    if (f.scope === "bookmarked") qs = qs.filter((q) => this.isBookmarked(q.id));
    if (f.scope === "weak") {
      const s = Stats.summarize(this.attempts, this.D.questions);
      const wc = new Set(Stats.weakList(s.byCategory).map((w) => w.key));
      const ws = new Set(Stats.weakList(s.byService).map((w) => w.key));
      const rv = new Set(Stats.reviewTargets(this.attempts, this.D.questions).map((r) => r.qid));
      qs = qs.filter((q) => wc.has(q.category) || (q.related_services || []).some((x) => ws.has(x)) || rv.has(q.id));
    }
    qs = Util.shuffle(qs);
    const n = Number(f.count);
    return n > 0 ? qs.slice(0, n) : qs;
  },

  // ---------- 模擬試験 ----------
  startExam(count, minutes) {
    const g = this.D.exam_guide;
    const pool = Util.shuffle(this.D.questions);
    const picked = [];
    const quotas = g.domains.map((d) => ({ id: d.id, n: Math.round((count * d.weight) / 100) }));
    for (const qt of quotas) picked.push(...pool.filter((q) => q.domain === qt.id).slice(0, qt.n));
    const have = new Set(picked.map((q) => q.id));
    for (const q of pool) { if (picked.length >= count) break; if (!have.has(q.id)) picked.push(q); }
    const qids = Util.shuffle(picked.slice(0, count).map((q) => q.id));
    this.activeExam = { id: "exam-" + Date.now(), qids, answers: {}, flags: {}, idx: 0, startedAt: Date.now(), limitSec: minutes * 60 };
    this.saveExam();
    location.hash = "#/exam-run";
  },
  saveExam() { return DB.put("meta", { key: "activeExam", value: this.activeExam }); },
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
      d.n += 1; if (ok) d.c += 1;
      if (sel.length) await this.recordAttempt(id, sel, "exam");
      else { const rec = { qid: id, ts: Date.now(), correct: false, sel: [], mode: "exam" }; await DB.put("attempts", rec); this.attempts.push(rec); }
    }
    const result = { id: E.id, ts: Date.now(), qids: E.qids, answers: E.answers, total: E.qids.length, correct, rate: Util.pct(correct, E.qids.length), byDomain, durationSec: Math.min(E.limitSec, Math.round((Date.now() - E.startedAt) / 1000)) };
    await DB.put("exams", result);
    this.exams.push(result);
    await DB.del("meta", "activeExam");
    this.activeExam = null;
    this.stopTimer();
    location.hash = "#/exam-result/" + result.id;
  },
  startTimer() {
    this.stopTimer();
    this.timerId = setInterval(() => {
      const E = this.activeExam;
      const el = document.getElementById("exam-clock");
      if (!E || !el) return this.stopTimer();
      const remain = Math.round((E.startedAt + E.limitSec * 1000 - Date.now()) / 1000);
      el.textContent = Views.fmtClock(remain);
      if (remain <= 0) { this.stopTimer(); alert("制限時間になりました。採点します。"); this.finishExam(true); }
    }, 1000);
  },
  stopTimer() { if (this.timerId) clearInterval(this.timerId); this.timerId = null; },

  // ---------- ルーティング ----------
  MENU: [
    ["#/", "ダッシュボード"], ["#/fundamentals", "AWSの基礎知識"], ["#/domains", "試験分野別学習"], ["#/services", "AWSサービス辞典"],
    ["#/comparisons", "サービス比較"], ["#/architectures", "アーキテクチャ教材"], ["#/glossary", "用語辞典"], ["#/practice", "問題演習"],
    ["#/wrong", "間違えた問題"], ["#/exam", "模擬試験"], ["#/weak", "苦手分野の復習"], ["#/bookmarks", "ブックマーク"],
    ["#/history", "学習履歴"], ["#/settings", "設定・データ管理"],
  ],
  renderMenu(path) {
    document.getElementById("menu").innerHTML = this.MENU.map(([h, l]) => {
      const base = h.replace("#", "");
      const active = base === "/" ? path === "/" : path === base || path.startsWith(base + "/") || (base === "/domains" && path.startsWith("/lesson/") && this.byId[path.split("/")[2]]?.category?.startsWith("domain")) || (base === "/fundamentals" && path.startsWith("/lesson/") && this.byId[path.split("/")[2]]?.category === "fundamentals");
      return `<li><a href="${h}" class="${active ? "active" : ""}" ${active ? 'aria-current="page"' : ""}>${l}</a></li>`;
    }).join("");
  },
  async render() {
    const path = decodeURIComponent(location.hash.replace(/^#/, "") || "/");
    const [, route, arg, arg2] = path.split("/");
    const V = Views;
    let html;
    if (route !== "exam-run") this.stopTimer();
    switch (route || "") {
      case "": html = V.dashboard(); break;
      case "fundamentals": html = V.fundamentals(); break;
      case "domains": html = V.domains(); break;
      case "lesson":
        // 教材を開いたときだけ閲覧履歴を更新する（ブックマーク等の再描画では増やさない）
        if (this.touchNext && this.byId[arg]) { await this.touchLesson(arg); }
        this.touchNext = false;
        html = V.lesson(arg);
        break;
      case "services": html = V.services(); break;
      case "service": html = V.service(arg); break;
      case "comparisons": html = V.comparisons(); break;
      case "comparison": html = V.comparison(arg); break;
      case "architectures": html = V.architectures(); break;
      case "architecture": html = V.architecture(arg); break;
      case "glossary": html = V.glossary(); break;
      case "term": html = V.term(arg); break;
      case "practice": html = V.practiceSetup(arg ? { [arg]: arg2 } : {}); break;
      case "quiz": html = V.quiz(); break;
      case "wrong": this.quiz = null; html = V.practiceSetup({ scope: "wrong" }); break;
      case "weak": html = V.weak(); break;
      case "exam": html = V.examSetup(); break;
      case "exam-run": html = V.examRun(); if (this.activeExam) this.startTimer(); break;
      case "exam-result": html = V.examResult(arg); break;
      case "bookmarks": html = V.bookmarks(); break;
      case "history": html = V.history(); break;
      case "settings": html = V.settings(); break;
      case "search": html = V.search(arg || ""); break;
      default: html = V.notFound();
    }
    const view = document.getElementById("view");
    view.innerHTML = html;
    this.renderMenu(path.startsWith("/") ? path : "/" + path);
    document.title = "AWS SAA 完全学習システム";
  },
  rerender(keepScroll = true) { const y = window.scrollY; return this.render().then(() => { if (keepScroll) window.scrollTo(0, y); }); },

  // ---------- 操作 ----------
  async onAction(el) {
    const act = el.dataset.action, id = el.dataset.id;
    const Q = this.quiz, E = this.activeExam;
    switch (act) {
      case "bookmark": {
        if (this.isBookmarked(id)) { await DB.del("bookmarks", id); this.bookmarks = this.bookmarks.filter((b) => b.id !== id); }
        else { const b = { id, kind: el.dataset.kind, ts: Date.now() }; await DB.put("bookmarks", b); this.bookmarks.push(b); }
        return this.rerender();
      }
      case "complete": {
        const r = this.lessonRec(id) || { id, opened: true };
        const rec = { ...r, completed: !r.completed, completedAt: Date.now() };
        await DB.put("lessons", rec);
        this.lessonRecs = this.lessonRecs.filter((x) => x.id !== id).concat(rec);
        return this.rerender();
      }
      case "choose": {
        if (E && location.hash === "#/exam-run") {
          const q = this.byId[E.qids[E.idx]];
          let sel = E.answers[q.id] || [];
          if (q.question_type === "single") sel = [id];
          else sel = sel.includes(id) ? sel.filter((x) => x !== id) : [...sel, id];
          E.answers[q.id] = sel.sort();
          await this.saveExam();
          return this.rerender();
        }
        if (!Q) return;
        const q = this.byId[Q.qids[Q.idx]];
        const st = Q.state[q.id] || (Q.state[q.id] = { sel: [], checked: false });
        if (st.checked) return;
        if (q.question_type === "single") st.sel = [id];
        else st.sel = st.sel.includes(id) ? st.sel.filter((x) => x !== id) : [...st.sel, id];
        return this.rerender();
      }
      case "check": {
        const q = this.byId[Q.qids[Q.idx]];
        const st = Q.state[q.id];
        if (!st || !st.sel.length || st.checked) return;
        st.checked = true;
        st.ok = await this.recordAttempt(q.id, st.sel.slice().sort(), "practice");
        return this.rerender(false);
      }
      case "next": {
        if (Q.idx + 1 >= Q.qids.length) Q.done = true; else Q.idx += 1;
        await this.render(); return window.scrollTo(0, 0);
      }
      case "goto": E.idx = Number(el.dataset.i); await this.saveExam(); await this.render(); return window.scrollTo(0, 0);
      case "prev": E.idx = Math.max(0, E.idx - 1); await this.saveExam(); await this.render(); return window.scrollTo(0, 0);
      case "next-exam": E.idx = Math.min(E.qids.length - 1, E.idx + 1); await this.saveExam(); await this.render(); return window.scrollTo(0, 0);
      case "flag": { const id2 = E.qids[E.idx]; E.flags[id2] = !E.flags[id2]; await this.saveExam(); return this.rerender(); }
      case "submit-exam": return this.finishExam(false);
      case "quiz-lesson": return this.startQuiz(Util.shuffle(this.D.questions.filter((q) => (q.related_lessons || []).includes(id)).map((q) => q.id)), "教材の確認問題：" + this.nameOf(id));
      case "quiz-review": return this.startQuiz(Stats.reviewTargets(this.attempts, this.D.questions).slice(0, 20).map((t) => t.qid), "苦手・復習");
      case "quiz-one": return this.startQuiz([id], "問題");
      case "quiz-exam-wrong": {
        const e = this.exams.find((x) => x.id === id);
        const ids = e.qids.filter((qid) => { const q = this.byId[qid]; const sel = e.answers[qid] || []; return !(sel.length === q.correct_answers.length && sel.every((x) => q.correct_answers.includes(x))); });
        return this.startQuiz(ids, "模擬試験の不正解の復習");
      }
      case "export": {
        const data = await DB.exportAll();
        const blob = new Blob([JSON.stringify(data, null, 1)], { type: "application/json" });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = `aws-saa-study-backup-${new Date().toISOString().slice(0, 10)}.json`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 2000);
        return this.msg("エクスポートしました（ダウンロードフォルダを確認してください）。", true);
      }
      case "import": {
        const f = document.getElementById("import-file").files[0];
        if (!f) return this.msg("ファイルを選んでください。", false);
        const mode = document.getElementById("import-mode").value;
        if (mode === "replace" && !confirm("現在の学習データをすべて置き換えます。よろしいですか？")) return;
        try {
          const obj = JSON.parse(await f.text());
          DB.validateImport(obj);
          await DB.importAll(obj, mode);
          await this.refresh();
          this.msg("インポートしました。", true);
        } catch (e) { this.msg("インポートに失敗しました（既存データは変更されていません）：" + e.message, false); }
        return;
      }
      case "reset": {
        if (!confirm("学習履歴をすべて削除します。元に戻せません。よろしいですか？")) return;
        if (prompt("確認のため「削除」と入力してください") !== "削除") return this.msg("キャンセルしました。", false);
        await DB.resetAll(); await this.refresh(); this.activeExam = null; this.quiz = null;
        return this.msg("削除しました。", true);
      }
    }
  },
  msg(text, ok) { const el = document.getElementById("data-msg"); if (el) el.textContent = (ok ? "✓ " : "✗ ") + text; },

  async init() {
    const view = document.getElementById("view");
    try { await DB.open(); await this.load(); }
    catch (e) { view.innerHTML = `<h1>起動エラー</h1><div class="card warn"><p>${Util.esc(e.message)}</p><p>サーバーが起動しているか確認し、ページを再読み込みしてください。</p></div>`; return; }
    document.body.addEventListener("click", (ev) => {
      const t = ev.target.closest("[data-action]");
      if (t) { ev.preventDefault(); return this.onAction(t); }
      const tl = ev.target.closest("a[data-term]");
      if (tl) { ev.preventDefault(); return this.showTerm(tl.dataset.term); }
      if (ev.target.id === "term-dialog") this.closeTerm();
      if (ev.target.closest("[data-close]")) this.closeTerm();
    });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") this.closeTerm(); });
    document.body.addEventListener("submit", (ev) => {
      ev.preventDefault();
      if (ev.target.id === "search-form") { const q = document.getElementById("search-input").value.trim(); if (q) location.hash = "#/search/" + encodeURIComponent(q); return; }
      const fd = Object.fromEntries(new FormData(ev.target).entries());
      if (ev.target.id === "practice-form") return this.startQuiz(this.pickQuestions(fd), "問題演習");
      if (ev.target.id === "exam-form") {
        const n = Math.max(5, Math.min(Number(fd.count), this.D.questions.length)), m = Math.max(5, Number(fd.minutes));
        if (this.D.questions.length < 5) return alert("問題数が不足しています。");
        return this.startExam(n, m);
      }
    });
    window.addEventListener("hashchange", () => { this.touchNext = true; return this.render().then(() => window.scrollTo(0, 0)); });
    window.addEventListener("beforeunload", () => this.stopTimer());
    await this.render();
  },
  showTerm(id) {
    const t = this.byId[id];
    const dlg = document.getElementById("term-dialog");
    if (!t) return;
    dlg.innerHTML = `<div class="box"><h2 id="term-dialog-title" style="margin-top:0">${Util.esc(t.term)}</h2><p class="muted small">${Util.esc(t.reading)}／${Util.esc(t.translation)}</p>${Util.md(t.simple_explanation)}${Util.md(t.detailed_explanation)}<p><a class="btn" href="#/term/${id}" data-close>詳しく見る</a><button class="btn secondary" data-close>閉じる</button></p></div>`;
    dlg.hidden = false;
    dlg.querySelector("button").focus();
  },
  closeTerm() { document.getElementById("term-dialog").hidden = true; },
};
window.addEventListener("DOMContentLoaded", () => App.init());
