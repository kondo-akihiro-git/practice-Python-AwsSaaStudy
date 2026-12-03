/* 保存: チェックしたポイントだけを localStorage に保存する（Mac対応） */
const Store = (() => {
  const KEY = "awsSaaStudy.v2";
  const VERSION = 2;
  let data = { version: VERSION, checked: [] };
  let memoryOnly = false;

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
        if (parsed && parsed.version === VERSION && Array.isArray(parsed.checked)) {
          data = { version: VERSION, checked: parsed.checked.filter((x) => typeof x === "string") };
        }
      }
    } catch (_e) {
      memoryOnly = true;
      data = { version: VERSION, checked: [] };
    }
    return data;
  };

  const checked = () => new Set(data.checked);

  const toggle = (key, on) => {
    const set = new Set(data.checked);
    if (on) set.add(key);
    else set.delete(key);
    data.checked = [...set];
    save();
    return set;
  };

  return { open, checked, toggle, isMemoryOnly: () => memoryOnly };
})();
