/* Zoomable world map of reachable nodes.
   Natural Earth 1:50m at start, 1:10m loaded once you zoom in (world10.js).
   Natural Earth is in the public domain. Equal Earth projection. Nothing overlaps: nearby nodes merge into one marker that
   splits as you zoom, and every label is placed only where it collides with nothing. */
const A1 = 1.340264, A2 = -0.081106, A3 = 0.000893, A4 = 0.003796, M3 = Math.sqrt(3) / 2;
function proj(lon, lat) {
  const lam = lon * Math.PI / 180, th = Math.asin(M3 * Math.sin(lat * Math.PI / 180)), t2 = th * th, t6 = t2 * t2 * t2;
  return [100 * (2 * Math.sqrt(3) * lam * Math.cos(th)) / (3 * (9 * A4 * t6 * t2 + 7 * A3 * t6 + 3 * A2 * t2 + A1)),
          -100 * (A4 * t6 * t2 * th + A3 * t6 * th + A2 * t2 * th + A1 * th)];
}
const NAME_ALIAS = { "United States of America": "United States", "Czechia": "Czech Republic", "Dem. Rep. Congo": "DR Congo",
  "Bosnia and Herz.": "Bosnia and Herzegovina", "Central African Rep.": "Central African Republic", "Dominican Rep.": "Dominican Republic",
  "S. Sudan": "South Sudan", "Eq. Guinea": "Equatorial Guinea", "Solomon Is.": "Solomon Islands", "W. Sahara": "Western Sahara", "Macedonia": "North Macedonia" };
const SHORT = { "United States of America": "USA", "Russia": "Russia", "Central African Rep.": "C.A.R.", "Dem. Rep. Congo": "DR Congo", "United Kingdom": "UK", "United Arab Emirates": "UAE" };
let mapView = null, world10Loading = false;
let mapFocus = () => {}; // mapFocus("Germany") flies to a country, mapFocus(null) back to the world

function drawMap(N, opts = {}) {
  const box = $("map"); box.innerHTML = "";
  const BASE = { x: -272, y: -132, w: 544, h: 240 }, MAXZ = 40;
  // on narrow screens the map starts closer in, centred on Europe, so it is not a thin strip
  const narrow = box.clientWidth < 600, MAXW = narrow ? 300 : BASE.w, RATIO = BASE.h / MAXW, HOME = narrow ? { x: -118, y: BASE.y, w: MAXW, h: BASE.h } : BASE;
  const v = mapView && mapView.narrow === narrow ? mapView : { ...HOME };
  const svg = el("svg", { viewBox: `${v.x} ${v.y} ${v.w} ${v.h}`, role: "img", "aria-label": "Zoomable world map of reachable BTCX nodes" }, box);
  const byCountry = Object.fromEntries(N.countries);
  const gLand = el("g", {}, svg), gCl = el("g", {}, svg), gLead = el("g", {}, svg), gMark = el("g", {}, svg), gLab = el("g", {}, svg);

  let dragging = false;
  const lands = {}, countries = [];
  WORLD.forEach(([name, d, lx, ly, bw, bh]) => {
    const nm = NAME_ALIAS[name] || name, n = byCountry[nm] || 0;
    const p = el("path", { d, class: "land" + (n ? " has" : "") }, gLand);
    lands[name] = p;
    p.addEventListener("mousemove", (e) => { if (dragging) return; const r = box.getBoundingClientRect();
      showTip(box, e.clientX - r.left, e.clientY - r.top, `<b>${nm}</b><div class="row">Reachable nodes<strong>${n}</strong></div>`); });
    p.addEventListener("mouseleave", hideTip);
    if (lx != null) { const t = el("text", { x: lx, y: ly, class: "clabel" + (n ? " has" : ""), "text-anchor": "middle" }, gCl); t.textContent = SHORT[name] || name; t.style.display = "none";
      countries.push({ name, t, lx, ly, bw, bh, label: SHORT[name] || name, n }); }
  });
  countries.sort((a, b) => b.bw * b.bh - a.bw * a.bh);

  const pts = N.points.map((p) => { const [x, y] = proj(p.lon, p.lat); return { ...p, x, y }; });
  const pool = []; // reusable marker elements
  function marker(i) {
    if (!pool[i]) {
      const g = el("g", { class: "cluster" }, gMark);
      const c = el("circle", { fill: css("--series-1"), stroke: css("--surface-1") }, g);
      const num = el("text", { class: "count" }, g);
      const lab = el("text", { class: "city" }, gLab);
      const lead = el("line", { class: "leader" }, gLead);
      g.addEventListener("mousemove", (e) => { if (dragging || !g._cl) return; e.stopPropagation(); const r = box.getBoundingClientRect(), cl = g._cl;
        const rows = cl.items.slice(0, 8).map((p) => `<div class="row">${esc(p.city)}, ${esc(p.country)}<strong>${p.n}</strong></div>`).join("") + (cl.items.length > 8 ? `<div class="row">+${cl.items.length - 8} more</div>` : "");
        showTip(box, e.clientX - r.left, e.clientY - r.top, `<b>${cl.items.length > 1 ? `${cl.items.length} cities · ${cl.n} nodes` : `${cl.n} node${cl.n > 1 ? "s" : ""}`}</b>${rows}${cl.items.length > 1 ? '<div class="row" style="margin-top:4px">Click to zoom in</div>' : ""}`); });
      g.addEventListener("mouseleave", hideTip);
      g.addEventListener("click", () => { if (dragging || !g._cl || g._cl.items.length < 2) return; hideTip(); moved(); fly(around(g._cl.x, g._cl.y, v.w / 3)); });
      pool[i] = { g, c, num, lab, lead };
    }
    return pool[i];
  }

  box.insertAdjacentHTML("beforeend", `<div class="mapctl"><button data-z="in" aria-label="Zoom in">+</button><button data-z="out" aria-label="Zoom out">−</button><button data-z="reset" aria-label="Reset view">⟲</button></div><div class="maphint">Click a marker to zoom in</div><div class="loading-detail">Loading detailed borders…</div>`);

  const radius = (n, zoom) => 6 + 3 * Math.sqrt(n) + Math.min(3, zoom * 0.25);
  let raf = 0;
  function apply() {
    v.w = Math.min(MAXW, Math.max(BASE.w / MAXZ, v.w)); v.h = v.w * RATIO;
    v.x = Math.min(BASE.x + BASE.w - v.w, Math.max(BASE.x, v.x)); v.y = Math.min(BASE.y + BASE.h - v.h, Math.max(BASE.y, v.y));
    svg.setAttribute("viewBox", `${v.x} ${v.y} ${v.w} ${v.h}`);
    mapView = { ...v, narrow }; svg.classList.toggle("zoomed", v.w < MAXW); // unzoomed, touch scrolls the page
    if (!raf) raf = requestAnimationFrame(layout);
    if (BASE.w / v.w >= 2.5) loadDetail();
  }
  function layout() {
    raf = 0;
    const k = box.getBoundingClientRect().width / v.w, zoom = BASE.w / v.w;
    const sx = (x) => (x - v.x) * k, sy = (y) => (y - v.y) * k, W = v.w * k, H = v.h * k;
    // 1) cluster in screen space so markers never overlap
    const sorted = [...pts].sort((a, b) => b.n - a.n), cls = [];
    for (const p of sorted) {
      const px = sx(p.x), py = sy(p.y);
      let hit = null;
      for (const c of cls) { if (Math.hypot(c.px - px, c.py - py) < c.r + radius(p.n, zoom) + 3) { hit = c; break; } }
      if (hit) { hit.items.push(p); hit.n += p.n; const w = hit.items.length;
        hit.x = hit.items.reduce((s, q) => s + q.x * q.n, 0) / hit.n; hit.y = hit.items.reduce((s, q) => s + q.y * q.n, 0) / hit.n;
        hit.px = sx(hit.x); hit.py = sy(hit.y); hit.r = radius(hit.n, zoom); }
      else cls.push({ items: [p], n: p.n, x: p.x, y: p.y, px, py, r: radius(p.n, zoom) });
    }
    // second pass: merging can move a cluster onto a neighbour, so merge until stable
    for (let again = true; again;) { again = false;
      for (let i = 0; i < cls.length && !again; i++) for (let j = i + 1; j < cls.length; j++) {
        const a = cls[i], b = cls[j];
        if (Math.hypot(a.px - b.px, a.py - b.py) < a.r + b.r + 3) {
          a.items.push(...b.items); a.n += b.n; a.x = a.items.reduce((s, q) => s + q.x * q.n, 0) / a.n; a.y = a.items.reduce((s, q) => s + q.y * q.n, 0) / a.n;
          a.px = sx(a.x); a.py = sy(a.y); a.r = radius(a.n, zoom); cls.splice(j, 1); again = true; break; }
      } }
    // 2) occupied rectangles (screen px): markers first, then labels by priority
    const occ = cls.map((c) => [c.px - c.r - 2, c.py - c.r - 2, c.px + c.r + 2, c.py + c.r + 2]);
    const free = (b) => b[0] >= 2 && b[1] >= 2 && b[2] <= W - 2 && b[3] <= H - 2 && !occ.some((o) => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]);
    const FS = 13, cw = FS * 0.56;
    pool.forEach((m) => { m.g.style.display = "none"; m.lab.style.display = "none"; m.lead.style.display = "none"; });
    cls.sort((a, b) => b.n - a.n).forEach((c, i) => {
      const m = marker(i); m.g._cl = c; m.g.style.display = "";
      m.c.setAttribute("cx", c.x); m.c.setAttribute("cy", c.y); m.c.setAttribute("r", c.r / k); m.c.setAttribute("stroke-width", 2 / k);
      m.num.setAttribute("x", c.x); m.num.setAttribute("y", c.y); m.num.setAttribute("dy", 4.4 / k); m.num.setAttribute("font-size", (c.n > 9 ? 11.5 : 12.5) / k);
      m.num.textContent = c.n;
      const text = c.items.length === 1 ? c.items[0].city : `${c.items.length} cities`;
      const tw = text.length * cw + 4, th = FS + 4;
      // candidate spots: right, left, above, below, then diagonals further out with a leader line
      const cands = [[1, 0], [-1, 0], [0, -1], [0, 1], [1, -1], [-1, -1], [1, 1], [-1, 1]].flatMap(([dx, dy], idx) => [0, 14, 30].map((gap) => ({ dx, dy, gap, idx })));
      for (const { dx, dy, gap } of cands) {
        const off = c.r + 5 + gap;
        let lx = c.px + dx * off, ly = c.py + dy * off;
        const bx0 = dx > 0 ? lx : dx < 0 ? lx - tw : lx - tw / 2, by0 = dy > 0 ? ly : dy < 0 ? ly - th : ly - th / 2;
        const b = [bx0, by0, bx0 + tw, by0 + th];
        if (!free(b)) continue;
        occ.push(b);
        m.lab.style.display = ""; m.lab.textContent = text;
        m.lab.setAttribute("x", v.x + (bx0 + 2) / k); m.lab.setAttribute("y", v.y + (by0 + th - 5) / k);
        m.lab.setAttribute("font-size", FS / k); m.lab.setAttribute("stroke-width", 3.5 / k);
        if (gap > 0) { const ax = c.px + dx * (c.r + 1), ay = c.py + dy * (c.r + 1);
          const ex = Math.min(Math.max(ax, b[0]), b[2]), ey = Math.min(Math.max(ay, b[1]), b[3]);
          m.lead.style.display = ""; m.lead.setAttribute("x1", v.x + ax / k); m.lead.setAttribute("y1", v.y + ay / k); m.lead.setAttribute("x2", v.x + ex / k); m.lead.setAttribute("y2", v.y + ey / k); }
        break;
      }
    });
    // 3) country names, largest first, only where they fit inside the country and hit nothing
    const CF = 10.5, ccw = CF * 0.66;
    countries.forEach((c) => {
      c.t.style.display = "none";
      const w = c.label.length * ccw + 6, h = CF + 4, bwpx = c.bw * k, bhpx = c.bh * k;
      if (bwpx < w * 1.15 || bhpx < h * 1.6) return;
      const px = sx(c.lx), py = sy(c.ly), b = [px - w / 2, py - h / 2, px + w / 2, py + h / 2];
      if (!free(b)) return;
      occ.push(b);
      c.t.style.display = ""; c.t.setAttribute("font-size", CF / k); c.t.setAttribute("dy", (CF * 0.35) / k);
    });
    box.querySelector(".maphint").style.opacity = zoom > 1.01 ? 0 : 1;
  }
  function loadDetail() {
    if (window.WORLD10) return swapDetail();
    if (world10Loading) return; world10Loading = true;
    const tag = box.querySelector(".loading-detail"); tag.classList.add("on");
    const s = document.createElement("script"); s.src = "world10.js";
    s.onload = () => { tag.classList.remove("on"); swapDetail(); };
    s.onerror = () => { tag.classList.remove("on"); };
    document.head.appendChild(s);
  }
  let swapped = false;
  function swapDetail() { if (swapped || !window.WORLD10) return; swapped = true; WORLD10.forEach(([name, d]) => { if (lands[name]) lands[name].setAttribute("d", d); }); }
  function zoomAt(f, cx, cy) {
    const nw = Math.min(MAXW, Math.max(BASE.w / MAXZ, v.w / f)), s = nw / v.w;
    v.x = cx - (cx - v.x) * s; v.y = cy - (cy - v.y) * s; v.w = nw; apply();
  }
  const toSvg = (clientX, clientY) => { const r = box.getBoundingClientRect(); return [v.x + (clientX - r.left) / r.width * v.w, v.y + (clientY - r.top) / r.height * v.h]; };
  // the plain wheel keeps scrolling the page; pinching (or Ctrl/Cmd + wheel) zooms
  svg.addEventListener("wheel", (e) => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); flight++; goal = null; moved(); hideTip(); const [cx, cy] = toSvg(e.clientX, e.clientY); zoomAt(Math.exp(-e.deltaY * 0.008), cx, cy); }, { passive: false });
  svg.addEventListener("dblclick", (e) => { const [cx, cy] = toSvg(e.clientX, e.clientY); zoomAt(2, cx, cy); });
  const ptrs = new Map(); let last = null, pinch = null;
  svg.addEventListener("pointerdown", (e) => { ptrs.set(e.pointerId, [e.clientX, e.clientY]); last = [e.clientX, e.clientY];
    if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); } });
  svg.addEventListener("pointermove", (e) => {
    if (!ptrs.has(e.pointerId)) return; ptrs.set(e.pointerId, [e.clientX, e.clientY]);
    if (ptrs.size === 2 && pinch) { const [a, b] = [...ptrs.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      const [cx, cy] = toSvg((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); zoomAt(d / pinch, cx, cy); pinch = d; return; }
    const r = box.getBoundingClientRect(), dx = e.clientX - last[0], dy = e.clientY - last[1];
    if (!dragging && Math.hypot(dx, dy) < 4) return;
    if (!dragging) svg.setPointerCapture(e.pointerId);
    if (!dragging) moved(); dragging = true; svg.classList.add("drag"); hideTip();
    v.x -= dx / r.width * v.w; v.y -= dy / r.height * v.h; last = [e.clientX, e.clientY]; apply(); });
  const up = (e) => { ptrs.delete(e.pointerId); if (ptrs.size < 2) pinch = null; if (!ptrs.size) { setTimeout(() => { dragging = false; }, 0); svg.classList.remove("drag"); } };
  svg.addEventListener("pointerup", up); svg.addEventListener("pointercancel", up);
  box.querySelector(".mapctl").addEventListener("click", (e) => { const z = e.target.closest("button")?.dataset.z; if (!z) return;
    moved(); if (z === "reset") fly(HOME); else { const g = goal || v; fly(around(g.x + g.w / 2, g.y + g.w * RATIO / 2, g.w * (z === "in" ? 1 / 1.8 : 1.8))); } });

  // ---- smooth moves
  const around = (cx, cy, w) => { w = Math.min(MAXW, Math.max(BASE.w / MAXZ, w)); return { x: cx - w / 2, y: cy - w * RATIO / 2, w }; };
  let flight = 0, goal = null; // goal: where the current move ends, so quick clicks add up
  const moved = () => box.dispatchEvent(new CustomEvent("mapmoved"));
  function fly(to) {
    const from = { x: v.x, y: v.y, w: v.w }, t0 = performance.now(), id = ++flight; goal = to;
    const ms = matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : 650;
    const s = (now) => { if (id !== flight) return; const t = Math.min(1, Math.max(0, (now - t0) / ms)), k = t * t * (3 - 2 * t); for (const a of ["x", "y", "w"]) v[a] = from[a] + (to[a] - from[a]) * k; apply(); if (t < 1) requestAnimationFrame(s); else goal = null; };
    requestAnimationFrame(s);
  }
  svg.addEventListener("pointerdown", () => { flight++; goal = null; });
  mapFocus = (country) => {
    const p = pts.filter((q) => q.country === country); if (!p.length) return fly(HOME);
    const xs = p.map((q) => q.x), ys = p.map((q) => q.y), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    fly(around((x0 + x1) / 2, (y0 + y1) / 2, Math.max(46, (x1 - x0) * 1.7, (y1 - y0) * 1.9 / RATIO)));
  };
  apply();
  if (BASE.w / v.w >= 2.5) loadDetail();
}
