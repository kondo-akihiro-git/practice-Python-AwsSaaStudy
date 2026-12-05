/* アプリ本体: 左目次＋右の1画面。チェックはポイント単位で localStorage に保存。
   URL は #/note/<ノートID>/<ページ番号>/<ページ内のポイント番号>。 */
const App = {
  checked: new Set(),
  note: null,
  sectionIdx: 0,
  pointIdx: 0,
  totalPoints: 0,
  memoryOnly: false,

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
        const sIdx = Number.isInteger(rawS) ? Math.max(0, Math.min(secs.length - 1, rawS)) : 0;
        const rawP = Number(parts[3]);
        const n = secs[sIdx].points.length;
        const pIdx = Number.isInteger(rawP) ? (rawP < 0 ? n - 1 : Math.min(n - 1, rawP)) : 0;
        return { note, sIdx, pIdx };
      }
    }
    return { note: NOTES[0], sIdx: 0, pIdx: 0 };
  },

  render() {
    const { note, sIdx, pIdx } = this.parse();
    this.note = note;
    this.sectionIdx = sIdx;
    this.pointIdx = pIdx;
    const canonical = `#/note/${note.id}/${sIdx}/${pIdx}`;
    if (location.hash !== canonical) history.replaceState(null, "", canonical);

    document.getElementById("view").innerHTML = Views.page(note, sIdx, pIdx);
    this.updateTotals();
    this.markActive();
    const sec = Views.sectionsOf(note)[sIdx];
    document.title = `${sec.title} | AWS SAA 合格ノート`;
    this.fit();
  },

  /* 1画面に収める: はみ出す間は文字の大きさを少しずつ下げる（縦横スクロールさせない） */
  fit() {
    const screen = document.getElementById("screen");
    const main = document.querySelector("main");
    if (!screen || !main) return;
    const fits = () => screen.scrollHeight <= main.clientHeight && screen.scrollWidth <= main.clientWidth;
    let scale = 1;
    screen.style.setProperty("--s", scale);
    while (!fits() && scale > 0.6) {
      scale = Math.round((scale - 0.04) * 100) / 100;
      screen.style.setProperty("--s", scale);
    }
    // 最小まで下げても収まらない極端に小さい画面だけ、読めなくなるのを避けてスクロールを許す
    main.classList.toggle("overflow", !fits());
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
    const tab = document.querySelector(".tab.on");
    if (tab) {
      tab.classList.toggle("ck", on);
      const mark = tab.querySelector(".tab-mark");
      if (mark) mark.textContent = on ? "✓" : String(this.pointIdx + 1);
    }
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

  /* ←→: ページ内のポイントを進み、端まで来たら前後のページへ */
  step(dir) {
    const secs = Views.sectionsOf(this.note);
    const n = secs[this.sectionIdx].points.length;
    let next;
    if (this.pointIdx + dir >= 0 && this.pointIdx + dir < n) {
      next = `#/note/${this.note.id}/${this.sectionIdx}/${this.pointIdx + dir}`;
    } else {
      const target = Views.neighbor(this.note.id, this.sectionIdx, dir);
      if (!target) return;
      next = `#/note/${target.noteId}/${target.sIdx}/${dir > 0 ? 0 : -1}`;
    }
    location.hash = next;
  },

  onAction(el) {
    const a = el.dataset.action;
    if (a === "menu") return this.toggleMenu();
    if (a === "next") return this.step(1);
    if (a === "prev") return this.step(-1);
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
