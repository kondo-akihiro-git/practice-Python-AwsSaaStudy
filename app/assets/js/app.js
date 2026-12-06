/* アプリ本体: 左目次と右の1画面。チェックはポイント単位で localStorage に保存。
   URL は #/note/<ノートID>/<ページ番号>。1画面にそのページの全ポイントを出す。 */
const App = {
  checked: new Set(),
  note: null,
  sectionIdx: 0,
  totalPoints: 0,
  memoryOnly: false,
  tocHidden: false,
  UI_KEY: "awsSaaStudy.ui",

  pointKey(noteId, idx) { return `${noteId}#${idx}`; },
  noteDone(n) { return n.points.reduce((c, _p, i) => c + (this.checked.has(this.pointKey(n.id, i)) ? 1 : 0), 0); },

  heartbeat() {
    const ping = () => fetch("/api/ping", { cache: "no-store" }).catch(() => {});
    ping();
    setInterval(ping, 15000);
  },

  init() {
    this.heartbeat();
    Store.open();
    this.memoryOnly = Store.isMemoryOnly();
    this.checked = Store.checked();
    try { this.tocHidden = JSON.parse(localStorage.getItem(this.UI_KEY) || "{}").tocHidden === true; } catch (_e) { this.tocHidden = false; }
    document.body.classList.toggle("toc-hidden", this.tocHidden);
    this.totalPoints = NOTES.reduce((n, note) => n + note.points.length, 0);

    document.getElementById("tree").innerHTML = Views.tree();
    this.updateTotals();

    document.body.addEventListener("click", (ev) => {
      const action = ev.target.closest("[data-action]");
      if (action) { ev.preventDefault(); return this.onAction(action); }
      if (ev.target.closest(".toc-link, .brand")) this.closeMenu();
    });
    document.body.addEventListener("change", (ev) => {
      const cb = ev.target.closest("[data-check]");
      if (!cb) return;
      this.checked = Store.toggle(cb.dataset.check, cb.checked);
      this.syncPoint(cb.dataset.check, cb.checked);
      this.updateTotals();
      this.updateCounts(this.note.id);
    });
    document.addEventListener("keydown", (e) => {
      if (!this.note) return;
      if (e.key === "Escape") return this.closeMenu();
      // チェックを付けた直後でも ←→ で進めるよう、チェックボックスは除外しない
      if (e.target instanceof Element && e.target.closest('input:not([type="checkbox"]), textarea, select')) return;
      if (e.key === "ArrowRight") this.step(1);
      if (e.key === "ArrowLeft") this.step(-1);
    });
    document.getElementById("scrim").addEventListener("click", () => this.closeMenu());
    window.addEventListener("hashchange", () => this.render());
    window.addEventListener("resize", () => this.fit());
    this.render();
  },

  parse() {
    const path = decodeURIComponent(location.hash.replace(/^#/, ""));
    const parts = path.split("/").filter(Boolean);
    if (parts[0] === "note") {
      const note = NOTES.find((n) => n.id === parts[1]);
      if (note) {
        const secs = Views.sectionsOf(note);
        const rawS = Number(parts[2]);
        const sIdx = Number.isInteger(rawS) ? (rawS < 0 ? secs.length - 1 : Math.min(secs.length - 1, rawS)) : 0;
        return { note, sIdx };
      }
    }
    return { note: NOTES[0], sIdx: 0 };
  },

  render() {
    const { note, sIdx } = this.parse();
    this.note = note;
    this.sectionIdx = sIdx;
    const canonical = `#/note/${note.id}/${sIdx}`;
    if (location.hash !== canonical) history.replaceState(null, "", canonical);

    document.getElementById("view").innerHTML = Views.page(note, sIdx);
    this.updateTotals();
    this.markActive();
    const sec = Views.sectionsOf(note)[sIdx];
    document.title = `${sec.title} | AWS SAA 合格ノート`;
    document.querySelector("main").scrollTop = 0;
    this.fit();
  },

  /* 1画面に収める: カードの列数(3/2/1)ごとに、はみ出さない最大の文字倍率を探し、
     いちばん大きく読める列数を選ぶ(縦横スクロールさせない)。幅900px以下はスマホ扱いで縦スクロールを許す。 */
  fit() {
    const screen = document.getElementById("screen");
    const cards = document.getElementById("cards");
    const main = document.querySelector("main");
    if (!screen || !cards || !main) return;
    const narrow = window.matchMedia("(max-width: 900px)").matches;
    const fits = () => screen.scrollHeight <= main.clientHeight && screen.scrollWidth <= main.clientWidth;
    const tryCols = (cols) => {
      cards.style.setProperty("--cols", cols);
      let scale = 1;
      screen.style.setProperty("--s", scale);
      while (!fits() && scale > 0.55) {
        scale = Math.round((scale - 0.03) * 100) / 100;
        screen.style.setProperty("--s", scale);
      }
      return fits() ? scale : 0;
    };
    if (narrow) {
      cards.style.setProperty("--cols", 1);
      screen.style.setProperty("--s", 1);
      main.classList.add("overflow");
      return;
    }
    const n = cards.children.length;
    const width = main.clientWidth;
    const candidates = [1, 2, 3].filter((c) => c <= n && width / c >= 340);
    let best = { cols: candidates[candidates.length - 1] || 1, scale: 0 };
    for (const c of candidates) {
      const sc = tryCols(c);
      if (sc > best.scale + 0.001) best = { cols: c, scale: sc };
    }
    if (best.scale > 0) {
      tryCols(best.cols);
      main.classList.remove("overflow");
    } else {
      // 最小まで下げても収まらない小さい画面だけ、読めなくなるのを避けて縦スクロールを許す
      cards.style.setProperty("--cols", best.cols);
      screen.style.setProperty("--s", 0.8);
      main.classList.add("overflow");
    }
  },

  updateTotals() {
    const c = this.checked.size;
    const pct = Util.pct(c, this.totalPoints);
    document.getElementById("side-count").textContent = `${c} / ${this.totalPoints}`;
    document.getElementById("side-bar").style.width = `${pct}%`;
  },

  updateCounts(noteId) {
    const n = NOTES.find((x) => x.id === noteId);
    if (!n) return;
    Views.sectionsOf(n).forEach((sec, sIdx) => {
      const el = document.querySelector(`[data-sec-count="${noteId}@${sIdx}"]`);
      if (!el) return;
      const done = Views.sectionDone(n, sec);
      el.textContent = `${done}/${sec.points.length}`;
      el.closest(".toc-link")?.classList.toggle("done", done === sec.points.length);
    });
  },

  syncPoint(key, on) {
    const wrap = document.querySelector(`[data-point-wrap="${key}"]`);
    if (wrap) wrap.classList.toggle("checked", on);
  },

  markActive() {
    for (const a of document.querySelectorAll(".toc-link.active")) {
      a.classList.remove("active");
      a.removeAttribute("aria-current");
    }
    const active = document.querySelector(`[data-section="${this.note.id}@${this.sectionIdx}"]`);
    if (active) {
      active.classList.add("active");
      active.setAttribute("aria-current", "page");
      requestAnimationFrame(() => active.scrollIntoView({ block: "nearest" }));
    }
  },

  /* ←→: 前後のページへ */
  step(dir) {
    const target = Views.neighbor(this.note.id, this.sectionIdx, dir);
    if (!target) return;
    location.hash = `#/note/${target.noteId}/${target.sIdx}`;
  },

  onAction(el) {
    const a = el.dataset.action;
    if (a === "menu") return this.toggleMenu();
    if (a === "toc") return this.toggleToc();
    if (a === "next") return this.step(1);
    if (a === "prev") return this.step(-1);
  },

  /* PCで目次を隠す/表示する。選んだ状態は次に開いたときも保つ */
  toggleToc() {
    this.tocHidden = !this.tocHidden;
    document.body.classList.toggle("toc-hidden", this.tocHidden);
    try { localStorage.setItem(this.UI_KEY, JSON.stringify({ tocHidden: this.tocHidden })); } catch (_e) { /* 保存できなくても切り替えは効く */ }
    const btn = document.querySelector('[data-action="toc"]');
    if (btn) btn.textContent = this.tocHidden ? "目次を表示" : "目次を隠す";
    this.fit();
  },

  toggleMenu() {
    const open = document.body.classList.toggle("menu-open");
    const btn = document.querySelector('[data-action="menu"]');
    if (btn) btn.setAttribute("aria-expanded", String(open));
    document.getElementById("scrim").hidden = !open;
  },

  closeMenu() {
    if (!document.body.classList.contains("menu-open")) return;
    document.body.classList.remove("menu-open");
    document.querySelector('[data-action="menu"]')?.setAttribute("aria-expanded", "false");
    document.getElementById("scrim").hidden = true;
  },
};
window.App = App;
window.addEventListener("DOMContentLoaded", () => App.init());
