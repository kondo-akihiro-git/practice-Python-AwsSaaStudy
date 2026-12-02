/* IndexedDB ラッパー: 学習履歴の保存・エクスポート・インポート */
const DB = (() => {
  const NAME = "aws-saa-study";
  const VERSION = 1;
  const STORES = {
    attempts: { keyPath: "seq", autoIncrement: true }, // 問題の回答履歴
    lessons: { keyPath: "id" }, // 教材の進捗
    bookmarks: { keyPath: "id" }, // ブックマーク(教材/サービス/問題など)
    exams: { keyPath: "id" }, // 模擬試験結果
    meta: { keyPath: "key" }, // 進行中の試験・設定など
  };
  let dbp = null;

  const open = () => {
    if (dbp) return dbp;
    dbp = new Promise((resolve, reject) => {
      if (!window.indexedDB) return reject(new Error("このブラウザは IndexedDB に対応していません"));
      const req = indexedDB.open(NAME, VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        for (const [name, opt] of Object.entries(STORES)) if (!db.objectStoreNames.contains(name)) db.createObjectStore(name, opt);
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    return dbp;
  };

  const tx = async (store, mode, fn) => {
    const db = await open();
    return new Promise((resolve, reject) => {
      const t = db.transaction(store, mode);
      const s = t.objectStore(store);
      let result;
      const r = fn(s);
      if (r) r.onsuccess = () => { result = r.result; };
      t.oncomplete = () => resolve(result);
      t.onerror = () => reject(t.error);
      t.onabort = () => reject(t.error);
    });
  };

  const getAll = (store) => tx(store, "readonly", (s) => s.getAll());
  const get = (store, key) => tx(store, "readonly", (s) => s.get(key));
  const put = (store, value) => tx(store, "readwrite", (s) => s.put(value));
  const del = (store, key) => tx(store, "readwrite", (s) => s.delete(key));
  const clear = (store) => tx(store, "readwrite", (s) => s.clear());

  const FORMAT = "aws-saa-study-v1";
  const exportAll = async () => {
    const data = {};
    for (const name of Object.keys(STORES)) data[name] = await getAll(name);
    return { format: FORMAT, exportedAt: new Date().toISOString(), data };
  };

  // 取り込み前に形式を検証し、既存データは mode=replace のときのみ置き換える
  const validateImport = (obj) => {
    if (!obj || obj.format !== FORMAT || typeof obj.data !== "object") throw new Error("形式が正しくありません（aws-saa-study-v1 のファイルを選んでください）");
    for (const name of Object.keys(STORES)) {
      if (!Array.isArray(obj.data[name])) throw new Error(`${name} のデータがありません。ファイルが壊れている可能性があります`);
    }
    for (const a of obj.data.attempts) if (!a.qid || typeof a.correct !== "boolean" || !a.ts) throw new Error("回答履歴の形式が不正です");
  };

  // 回答履歴には一意キーがないため、取込時に qid+ts+mode+選択肢 で重複を判定する
  const attemptKey = (a) => `${a.qid}|${a.ts}|${a.mode || ""}|${JSON.stringify(a.sel || [])}`;

  const importAll = async (obj, mode) => {
    validateImport(obj);
    const db = await open();
    const seen = new Set();
    if (mode !== "replace") for (const a of await getAll("attempts")) seen.add(attemptKey(a));
    return new Promise((resolve, reject) => {
      const t = db.transaction(Object.keys(STORES), "readwrite");
      for (const name of Object.keys(STORES)) {
        const s = t.objectStore(name);
        if (mode === "replace") s.clear();
        for (const rec of obj.data[name]) {
          const copy = { ...rec };
          if (name === "attempts") {
            const k = attemptKey(copy);
            if (seen.has(k)) continue; // 同じ回答を二重に取り込まない
            seen.add(k);
            delete copy.seq; // 連番は振り直す
          }
          s.put(copy);
        }
      }
      t.oncomplete = () => resolve(true);
      t.onerror = () => reject(t.error);
      t.onabort = () => reject(t.error);
    });
  };

  const resetAll = async () => { for (const name of Object.keys(STORES)) await clear(name); };

  return { open, getAll, get, put, del, clear, exportAll, importAll, resetAll, validateImport, STORES };
})();
