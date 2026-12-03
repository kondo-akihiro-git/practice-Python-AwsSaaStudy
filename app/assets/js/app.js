/* アプリ本体: ノート一覧と1ポイント1画面のノート。進み具合は localStorage に保存 */
const App = {
  checked: new Set(),
  note: null,
  pointIdx: 0,
  totalPoints: 0,
  memoryOnly: false,

  pointKey(noteId, idx) { return `${noteId}#${idx}`; },
  noteDone(n) { return n.points.reduce((c, _p, i) => c + (this.checked.has(this.pointKey(n.id, i)) ? 1 : 0), 0); },

  // ブラウザが開いている間だけ /api/ping を送る。閉じると送信が止まり、サーバーが自動終了する。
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
    document.body.addEventListener("click", (ev) => {
      const t = ev.target.closest("[data-action]");
      if (t) { ev.preventDefault(); return this.onAction(t); }
    });
    document.body.addEventListener("change", (ev) => {
      const cb = ev.target.closest("[data-check]");
      if (!cb) return;
      this.checked = Store.toggle(cb.dataset.check, cb.checked);
      this.updateProgress();
    });
    document.addEventListener("keydown", (e) => {
      if (!this.note || !location.hash.startsWith("#/note/")) return;
      if (e.key === "ArrowRight") document.querySelector('[data-action="next"]')?.click();
      if (e.key === "ArrowLeft") document.querySelector('[data-action="prev"]')?.click();
    });
    window.addEventListener("hashchange", () => this.render());
    this.render();
  },

  render() {
    const path = decodeURIComponent(location.hash.replace(/^#/, "") || "/");
    const parts = path.split("/");
    const route = parts[1] || "";
    if (route === "note") {
      const id = parts[2] || "0";
      const note = NOTES.find((n) => n.id === id);
      if (!note) { this.note = null; }
      else {
        if (parts[3] !== undefined && parts[3] !== "") {
          const start = Number(parts[3]);
          this.pointIdx = Number.isInteger(start) ? Math.max(0, Math.min(note.points.length - 1, start)) : 0;
        } else if (!this.note || this.note.id !== id) {
          this.pointIdx = 0;
        }
        this.note = note;
      }
    } else {
      this.note = null;
    }
    let html;
    if (route === "note") html = this.note ? Views.deck() : Views.notFound();
    else if (route === "" || route === "notes") html = Views.home();
    else html = Views.notFound();
    document.getElementById("view").innerHTML = html;
    this.updateGlobal();
    document.title = this.note ? `${this.note.title} | AWS SAA 合格ノート` : "AWS SAA 合格ノート";
    requestAnimationFrame(() => this.fitAll());
  },

  updateGlobal() {
    const el = document.getElementById("global-progress");
    if (el) el.textContent = `覚えた ${this.checked.size} / ${this.totalPoints}`;
  },

  updateProgress() {
    this.updateGlobal();
    if (!this.note) return;
    const n = this.note;
    const c = this.noteDone(n);
    const wrap = document.querySelector(".note-progress");
    if (wrap) {
      const span = wrap.querySelector("span");
      if (span) span.textContent = `${c} / ${n.points.length} ポイント覚えた`;
      const bar = wrap.querySelector(".bar > span");
      if (bar) bar.style.width = `${Util.pct(c, n.points.length)}%`;
    }
    const card = document.querySelector(`.note-card[href="#/note/${n.id}"]`);
    if (card) {
      const p = card.querySelector(".bar > span");
      if (p) p.style.width = `${Util.pct(c, n.points.length)}%`;
      const line = card.querySelector(".note-foot-line span");
      if (line) line.textContent = c === n.points.length ? "✓ 完了" : `${c} / ${n.points.length} ポイント`;
      card.classList.toggle("done", c === n.points.length);
    }
  },

  goTo(idx) {
    const max = this.note.points.length - 1;
    this.pointIdx = Math.max(0, Math.min(max, idx));
    const next = `#/note/${this.note.id}/${this.pointIdx}`;
    if (location.hash === next) this.render();
    else location.hash = next;
  },

  onAction(el) {
    if (el.dataset.action === "prev") return this.goTo(this.pointIdx - 1);
    if (el.dataset.action === "next") return this.goTo(this.pointIdx + 1);
  },

  fitAll() {
    for (const el of document.querySelectorAll(".fit")) {
      el.style.fontSize = "";
      let size = parseFloat(getComputedStyle(el).fontSize) || 16;
      let guard = 0;
      while (el.scrollHeight > el.clientHeight + 2 && size > 12 && guard++ < 60) {
        size -= 0.25;
        el.style.fontSize = size + "px";
      }
    }
  },
};
window.App = App;
window.addEventListener("DOMContentLoaded", () => App.init());
