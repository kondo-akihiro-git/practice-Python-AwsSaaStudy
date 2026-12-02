/* 集計ロジック（画面から独立した純粋関数） */
const Stats = (() => {
  const WEAK_RATE = 60; // 正答率がこの値(%)未満なら苦手
  const MIN_ATTEMPTS = 3; // 苦手判定に必要な最低回答数
  const RECENT_N = 20;

  const bump = (map, key, correct) => {
    if (key === undefined || key === null) return;
    const e = map[key] || (map[key] = { n: 0, c: 0 });
    e.n += 1;
    if (correct) e.c += 1;
  };

  const latestByQ = (attempts) => {
    const m = new Map();
    for (const a of attempts) {
      const prev = m.get(a.qid);
      if (!prev || a.ts >= prev.ts) m.set(a.qid, a);
    }
    return m;
  };

  const summarize = (attempts, questions) => {
    const qmap = new Map(questions.map((q) => [q.id, q]));
    const s = { total: 0, correct: 0, byDomain: {}, byCategory: {}, byService: {}, byDifficulty: {}, byType: {}, recent: { n: 0, c: 0 }, uniqueAnswered: 0, latestCorrect: 0 };
    for (const a of attempts) {
      const q = qmap.get(a.qid);
      if (!q) continue;
      s.total += 1;
      if (a.correct) s.correct += 1;
      bump(s.byDomain, q.domain, a.correct);
      bump(s.byCategory, q.category, a.correct);
      for (const sv of q.related_services || []) bump(s.byService, sv, a.correct);
      bump(s.byDifficulty, q.difficulty, a.correct);
      bump(s.byType, q.question_type, a.correct);
    }
    const sorted = attempts.filter((a) => qmap.has(a.qid)).sort((x, y) => y.ts - x.ts).slice(0, RECENT_N);
    for (const a of sorted) { s.recent.n += 1; if (a.correct) s.recent.c += 1; }
    const latest = latestByQ(attempts.filter((a) => qmap.has(a.qid)));
    s.uniqueAnswered = latest.size;
    for (const a of latest.values()) if (a.correct) s.latestCorrect += 1;
    return s;
  };

  const rate = (e) => (e && e.n ? Math.round((e.c / e.n) * 100) : null);

  // 苦手分野: 回答数が十分で正答率が低い順
  const weakList = (byMap, minN = MIN_ATTEMPTS) =>
    Object.entries(byMap)
      .filter(([, e]) => e.n >= minN && rate(e) < WEAK_RATE)
      .map(([key, e]) => ({ key, n: e.n, c: e.c, rate: rate(e) }))
      .sort((a, b) => a.rate - b.rate || b.n - a.n);

  const perQuestionRecord = (attempts) => {
    const m = new Map();
    for (const a of attempts) {
      const e = m.get(a.qid) || { n: 0, c: 0, last: null };
      e.n += 1;
      if (a.correct) e.c += 1;
      if (!e.last || a.ts >= e.last.ts) e.last = a;
      m.set(a.qid, e);
    }
    return m;
  };

  // 復習対象: 直近の回答が不正解、または累積正答率が低い。古い回答ほど優先
  const reviewTargets = (attempts, questions) => {
    const qids = new Set(questions.map((q) => q.id));
    const rec = perQuestionRecord(attempts);
    const out = [];
    for (const [qid, e] of rec) {
      if (!qids.has(qid)) continue;
      const wrongNow = !e.last.correct;
      const lowRate = e.n >= 2 && e.c / e.n < WEAK_RATE / 100;
      if (wrongNow || lowRate) out.push({ qid, last: e.last.ts, n: e.n, c: e.c });
    }
    return out.sort((a, b) => a.last - b.last);
  };

  const wrongQuestionIds = (attempts) => {
    const latest = latestByQ(attempts);
    return [...latest.values()].filter((a) => !a.correct).map((a) => a.qid);
  };

  // 教材の状態: 読んだだけでは「学習済み」にならない。関連問題の成績が悪ければ「復習が必要」
  const lessonStatus = (lesson, rec, attempts, questions) => {
    const related = questions.filter((q) => (q.related_lessons || []).includes(lesson.id)).map((q) => q.id);
    const pq = perQuestionRecord(attempts);
    let n = 0, c = 0;
    for (const id of related) { const e = pq.get(id); if (e) { n += e.n; c += e.c; } }
    const poor = n >= 2 && c / n < WEAK_RATE / 100;
    let status;
    if (!rec || !rec.opened) status = "unread";
    else if (rec.completed) status = "done";
    else status = "learning";
    if (status !== "unread" && poor) status = "review";
    return { status, relatedQuestions: related.length, answered: n, correct: c };
  };

  const STATUS_LABEL = { unread: "未学習", learning: "学習中", done: "学習済み", review: "復習が必要" };
  const STATUS_ICON = { unread: "○", learning: "◐", done: "●", review: "▲" };

  return { summarize, rate, weakList, reviewTargets, wrongQuestionIds, latestByQ, perQuestionRecord, lessonStatus, STATUS_LABEL, STATUS_ICON, WEAK_RATE, MIN_ATTEMPTS };
})();
if (typeof module !== "undefined") module.exports = Stats;
