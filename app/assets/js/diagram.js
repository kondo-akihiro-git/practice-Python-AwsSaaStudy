/* 構成図: layers(上→下) と flows から SVG を生成する */
const Diagram = (() => {
  const esc = Util.esc;
  const NODE_W = 150, NODE_H = 46, ROW_H = 104, LABEL_W = 110, PAD = 16, WIDTH = 940;

  const render = (dg, nameOf) => {
    const layers = dg.layers || [];
    const pos = {};
    const height = layers.length * ROW_H + PAD * 2;
    const area = WIDTH - LABEL_W - PAD * 2;
    let svg = `<svg class="diagram" viewBox="0 0 ${WIDTH} ${height}" role="img" aria-label="構成図" xmlns="http://www.w3.org/2000/svg">`;
    svg += `<defs><marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#475569"/></marker></defs>`;
    layers.forEach((layer, li) => {
      const y = PAD + li * ROW_H;
      svg += `<rect x="${PAD}" y="${y}" width="${WIDTH - PAD * 2}" height="${ROW_H - 12}" rx="8" fill="${li % 2 ? "#f1f5f9" : "#e8eef7"}"/>`;
      svg += `<text x="${PAD + 10}" y="${y + (ROW_H - 12) / 2 + 5}" class="dg-layer">${esc(layer.name)}</text>`;
      const n = layer.nodes.length;
      layer.nodes.forEach((node, ni) => {
        const cx = PAD + LABEL_W + (area / n) * (ni + 0.5);
        const cy = y + (ROW_H - 12) / 2;
        pos[node.id] = { cx, cy, li, ni };
        const link = node.service ? `<a href="${Util.routeOf(node.service)}">` : "";
        const end = node.service ? "</a>" : "";
        svg += `${link}<g class="dg-node${node.service ? " dg-link" : ""}"><rect x="${cx - NODE_W / 2}" y="${cy - NODE_H / 2}" width="${NODE_W}" height="${NODE_H}" rx="8"/>`;
        svg += `<text x="${cx}" y="${cy + 5}" text-anchor="middle">${esc(node.label)}</text></g>${end}`;
      });
    });
    (dg.flows || []).forEach((f) => {
      const a = pos[f.from], b = pos[f.to];
      if (!a || !b) return;
      let d, lx, ly;
      if (a.li === b.li) {
        const dir = b.cx > a.cx ? 1 : -1;
        const x1 = a.cx + dir * NODE_W / 2, x2 = b.cx - dir * NODE_W / 2;
        const bow = Math.abs(a.ni - b.ni) > 1 ? 30 : 0;
        d = `M${x1},${a.cy} C${x1},${a.cy - bow} ${x2},${a.cy - bow} ${x2},${a.cy}`;
        lx = (x1 + x2) / 2; ly = a.cy - 6 - bow * 0.75;
      } else {
        const down = b.li > a.li;
        const y1 = a.cy + (down ? NODE_H / 2 : -NODE_H / 2), y2 = b.cy + (down ? -NODE_H / 2 : NODE_H / 2);
        const my = (y1 + y2) / 2;
        d = `M${a.cx},${y1} C${a.cx},${my} ${b.cx},${my} ${b.cx},${y2}`;
        lx = (a.cx + b.cx) / 2; ly = my;
      }
      svg += `<path d="${d}" class="dg-edge" marker-end="url(#arr)"/>`;
      if (f.label) {
        const w = Math.max(24, f.label.length * 12 + 10);
        svg += `<rect x="${lx - w / 2}" y="${ly - 11}" width="${w}" height="20" rx="4" class="dg-lbl-bg"/><text x="${lx}" y="${ly + 4}" text-anchor="middle" class="dg-lbl">${esc(f.label)}</text>`;
      }
    });
    return svg + "</svg>";
  };
  return { render };
})();
