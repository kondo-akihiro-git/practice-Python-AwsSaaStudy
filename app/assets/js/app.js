/* アプリ本体: 左目次＋右ページの構成。チェックはポイント単位で localStorage に保存 */
const App = {
  checked: new Set(),
  note: null,
  sectionIdx: 0,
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
      const toggle = ev.target.closest("[data-toggle]");
      if (toggle) { ev.preventDefault(); return this.toggleNote(toggle.dataset.toggle); }
      const action = ev.target.closest("[data-action]");
      if (action) { ev.preventDefault(); return this.onAction(action); }
      if (ev.target.closest(".s-link, .note-link, .brand, .side-foot a")) this.closeMenu();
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
      if (e.target.closest("input, textarea, select")) return;
      if (e.key === "ArrowRight") this.goSection(this.sectionIdx + 1);
      if (e.key === "ArrowLeft") this.goSection(this.sectionIdx - 1);
    });
    document.getElementById("scrim").addEventListener("click", () => this.closeMenu());
    window.addEventListener("hashchange", () => this.render());
    this.render();
  },

  parse() {
    const path = decodeURIComponent(location.hash.replace(/^#/, ""));
    const parts = path.split("/").filter(Boolean);
    if (parts[0] === "note") {
      const note = NOTES.find((n) => n.id === parts[1]);
      if (note) {
        const secs = Views.sectionsOf(note);
        const raw = Number(parts[2]);
        const sIdx = Number.isInteger(raw) ? Math.max(0, Math.min(secs.length - 1, raw)) : 0;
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
    this.updateCrumb();
    this.updateTotals();
    this.markActive();
    const sec = Views.sectionsOf(note)[sIdx];
    document.title = `${sec.title} | AWS SAA 合格ノート`;
    const main = document.querySelector("main");
    if (main) main.scrollTop = 0;
  },

  updateCrumb() {
    const n = this.note;
    const group = Views.GROUPS.find((g) => g.ids.includes(n.id));
    const secs = Views.sectionsOf(n);
    document.getElementById("crumb").innerHTML =
      `<span class="crumb-group">${Util.esc(group ? group.label : n.tag)}</span>
       <span class="crumb-sep">/</span>
       <span class="crumb-note">${Util.esc(Views.SHORT[n.id] || n.title)}</span>
       <span class="crumb-pos">${this.sectionIdx + 1} / ${secs.length}</span>`;
    document.getElementById("head-progress").textContent = `${this.noteDone(n)} / ${n.points.length} 覚えた`;
  },

  updateTotals() {
    const c = this.checked.size;
    const pct = Util.pct(c, this.totalPoints);
    document.getElementById("side-count").textContent = `${c} / ${this.totalPoints}`;
    document.getElementById("side-bar").style.width = `${pct}%`;
    if (this.note) document.getElementById("head-progress").textContent = `${this.noteDone(this.note)} / ${this.note.points.length} 覚えた`;
  },

  updateCounts(noteId) {
    const n = NOTES.find((x) => x.id === noteId);
    if (!n) return;
    const noteEl = document.querySelector(`[data-count="${noteId}"]`);
    if (noteEl) noteEl.textContent = `${this.noteDone(n)}/${n.points.length}`;
    const secs = Views.sectionsOf(n);
    secs.forEach((sec, sIdx) => {
      const el = document.querySelector(`[data-sec-count="${noteId}@${sIdx}"]`);
      if (el) el.textContent = `${Views.sectionDone(n, sec)}/${sec.points.length}`;
    });
  },

  syncPoint(key, on) {
    for (const cb of document.querySelectorAll(`[data-check="${key}"]`)) cb.checked = on;
    const wrap = document.querySelector(`[data-point-wrap="${key}"]`);
    if (wrap) wrap.classList.toggle("checked", on);
  },

  markActive() {
    const id = this.note.id;
    for (const item of document.querySelectorAll(".note-item")) {
      const on = item.dataset.note === id;
      item.classList.toggle("open", on);
      item.querySelector(".chev")?.setAttribute("aria-expanded", String(on));
    }
    for (const a of document.querySelectorAll(".s-link.active")) a.classList.remove("active");
    const active = document.querySelector(`[data-section="${id}@${this.sectionIdx}"]`);
    if (active) {
      active.classList.add("active");
      active.setAttribute("aria-current", "page");
      requestAnimationFrame(() => active.scrollIntoView({ block: "nearest" }));
    }
  },

  toggleNote(id) {
    const item = document.querySelector(`.note-item[data-note="${id}"]`);
    if (!item) return;
    const open = !item.classList.contains("open");
    if (open) {
      for (const other of document.querySelectorAll(".note-item.open")) {
        if (other !== item) {
          other.classList.remove("open");
          other.querySelector(".chev")?.setAttribute("aria-expanded", "false");
        }
      }
      item.classList.add("open");
      item.querySelector(".chev")?.setAttribute("aria-expanded", "true");
    } else {
      item.classList.remove("open");
      item.querySelector(".chev")?.setAttribute("aria-expanded", "false");
    }
  },

  goSection(idx) {
    const target = Views.neighbor(this.note.id, this.sectionIdx, idx > this.sectionIdx ? 1 : -1);
    const secs = Views.sectionsOf(this.note);
    let next;
    if (target) next = `#/note/${target.noteId}/${target.sIdx}`;
    else {
      const clamped = Math.max(0, Math.min(secs.length - 1, idx));
      next = `#/note/${this.note.id}/${clamped}`;
    }
    if (location.hash === next) this.render();
    else location.hash = next;
  },

  onAction(el) {
    if (el.dataset.action === "menu") return this.toggleMenu();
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
