/* 保存: すべてブラウザの localStorage に保存する（IndexedDBは使わない） */
const Store = (() => {
  const KEY = "awsSaaStudy.v1";
  const VERSION = 1;
  const EMPTY = () => ({ version: VERSION, attempts: [], bookmarks: [], lessons: [], exams: [], notesRead: [], meta: {} });
  let data = EMPTY();
  let memoryOnly = false;
  let seq = 1;

  const clone = (o) => JSON.parse(JSON.stringify(o));

  const save = () => {
    if (memoryOnly) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch (_e) {
      memoryOnly = true; // 保存できない環境でも、その場の学習は続けられる
    }
  };

  const open = () => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.version === VERSION) data = Object.assign(EMPTY(), parsed);
      }
    } catch (_e) {
      memoryOnly = true;
      data = EMPTY();
    }
    const maxSeq = data.attempts.reduce((m, a) => Math.max(m, Number(a.seq) || 0), 0);
    seq = maxSeq + 1;
    return data;
  };

  const getAll = (name) => clone(data[name] || []);

  const put = (name, rec) => {
    const list = data[name] || (data[name] = []);
    if (name === "attempts") {
      const item = { ...rec, seq: seq++ };
      list.push(item);
      save();
      return item;
    }
    if (name === "meta") {
      data.meta[rec.key] = rec.value;
      save();
      return rec;
    }
    const i = list.findIndex((x) => x.id === rec.id);
    if (i >= 0) list[i] = rec;
    else list.push(rec);
    save();
    return rec;
  };

  const del = (name, id) => {
    if (name === "meta") delete data.meta[id];
    else data[name] = (data[name] || []).filter((x) => x.id !== id);
    save();
  };

  const getMeta = (key) => (data.meta ? data.meta[key] : undefined);

  const exportAll = () => clone({ ...data, exportedAt: new Date().toISOString() });

  const validateImport = (obj) => {
    if (!obj || typeof obj !== "object") throw new Error("JSONの形式が正しくありません。");
    if (obj.version !== VERSION) throw new Error("このバックアップの形式には対応していません。");
    for (const k of ["attempts", "bookmarks", "lessons", "exams", "notesRead"]) {
      if (!Array.isArray(obj[k])) throw new Error(`${k} の形式が正しくありません。`);
    }
    if (obj.meta && typeof obj.meta !== "object") throw new Error("meta の形式が正しくありません。");
  };

  const attemptKey = (a) => `${a.qid}|${a.ts}|${a.mode || ""}|${JSON.stringify(a.sel || [])}`;

  const importAll = (obj, mode) => {
    validateImport(obj);
    if (mode === "replace") {
      data = Object.assign(EMPTY(), clone(obj), { version: VERSION });
    } else {
      const seenAttempts = new Set(data.attempts.map(attemptKey));
      const seenBookmarks = new Set(data.bookmarks.map((b) => b.id));
      const seenExams = new Set(data.exams.map((e) => e.id));
      const seenLessons = new Map(data.lessons.map((l) => [l.id, l]));
      for (const a of obj.attempts) {
        const k = attemptKey(a);
        if (seenAttempts.has(k)) continue;
        seenAttempts.add(k);
        data.attempts.push({ ...a, seq: seq++ });
      }
      for (const b of obj.bookmarks) if (!seenBookmarks.has(b.id)) { seenBookmarks.add(b.id); data.bookmarks.push(b); }
      for (const e of obj.exams) if (!seenExams.has(e.id)) { seenExams.add(e.id); data.exams.push(e); }
      for (const l of obj.lessons) seenLessons.set(l.id, l);
      data.lessons = [...seenLessons.values()];
      data.notesRead = [...new Set([...(data.notesRead || []), ...(obj.notesRead || [])])];
      data.meta = Object.assign({}, data.meta, obj.meta || {});
    }
    seq = data.attempts.reduce((m, a) => Math.max(m, Number(a.seq) || 0), 0) + 1;
    save();
  };

  const resetAll = () => { data = EMPTY(); save(); };

  return { open, getAll, put, del, getMeta, exportAll, validateImport, importAll, resetAll, isMemoryOnly: () => memoryOnly };
})();
