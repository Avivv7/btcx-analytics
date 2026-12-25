// Shared by all pages: charts, map and tables. Each part renders only where its container exists.
const D = window.BTCX_DATA;
const $ = (id) => document.getElementById(id);
const css = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
const fmt = (n, d = 0) => n == null ? "–" : Number(n).toLocaleString("en-US", { maximumFractionDigits: d, minimumFractionDigits: d });
const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const shortDate = (s) => { const [y, m, d] = s.split("-"); return `${+d} ${MONTHS[+m - 1]}`; };
const shortAddr = (a) => a.length > 22 ? a.slice(0, 12) + "…" + a.slice(-6) : a;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`); // user agents and place names come from outside
const tip = document.body.appendChild(Object.assign(document.createElement("div"), { className: "tip", id: "tip" }));
const NS = "http://www.w3.org/2000/svg";
function el(tag, attrs = {}, parent) { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }

function niceMax(v) { if (v <= 0) return 1; const p = Math.pow(10, Math.floor(Math.log10(v))); for (const m of [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]) if (m * p >= v) return m * p; return 10 * p; }

function showTip(container, x, y, html) {
  tip.innerHTML = html; tip.style.opacity = 1;
  const r = container.getBoundingClientRect(); const tw = tip.offsetWidth;
  let left = r.left + window.scrollX + x + 14;
  if (left + tw > window.scrollX + document.documentElement.clientWidth - 8) left = r.left + window.scrollX + x - tw - 14;
  tip.style.left = left + "px"; tip.style.top = (r.top + window.scrollY + y - 20) + "px";
}
function hideTip() { tip.style.opacity = 0; }

// Line chart with optional area wash, reference line and crosshair tooltip.
function lineChart(id, { labels, series, yFmt = (v) => fmt(v), yMax, ref, area = false, unit = "" }) {
  const box = $(id); box.innerHTML = "";
  const W = box.clientWidth || 500, H = 230, m = { t: 14, r: 50, b: 26, l: 44 };
  const iw = W - m.l - m.r, ih = H - m.t - m.b;
  const max = yMax ?? niceMax(Math.max(...series.flatMap((s) => s.values), ref ? ref.value : 0) * 1.05);
  const x = (i) => m.l + (labels.length === 1 ? iw / 2 : (i / (labels.length - 1)) * iw);
  const y = (v) => m.t + ih - (v / max) * ih;
  const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, role: "img" }, box);
  const ticks = 4;
  for (let k = 0; k <= ticks; k++) {
    const v = (max / ticks) * k;
    el("line", { x1: m.l, x2: m.l + iw, y1: y(v), y2: y(v), stroke: css("--grid"), "stroke-width": 1 }, svg);
    el("text", { x: m.l - 8, y: y(v) + 4, "text-anchor": "end" }, svg).textContent = yFmt(v);
  }
  const every = Math.max(1, Math.ceil(labels.length / Math.max(2, Math.floor(iw / 70))));
  labels.forEach((l, i) => { if (i % every === 0 || i === labels.length - 1) {
    if (i !== labels.length - 1 && labels.length - 1 - i < every / 2) return;
    el("text", { x: x(i), y: H - 6, "text-anchor": "middle" }, svg).textContent = shortDate(l); } });
  if (ref) {
    el("line", { x1: m.l, x2: m.l + iw, y1: y(ref.value), y2: y(ref.value), stroke: css("--text-secondary"), "stroke-width": 1.5, "stroke-dasharray": "6 4" }, svg);
    el("text", { x: m.l + iw + 6, y: y(ref.value) + 4 }, svg).textContent = ref.label;
  }
  series.forEach((s) => {
    const pts = s.values.map((v, i) => `${x(i)},${y(v)}`).join(" ");
    if (area) el("polygon", { points: `${x(0)},${y(0)} ${pts} ${x(s.values.length - 1)},${y(0)}`, fill: css("--series-1-wash") }, svg);
    el("polyline", { points: pts, fill: "none", stroke: s.color, "stroke-width": 2, "stroke-linejoin": "round", "stroke-linecap": "round" }, svg);
    const li = s.values.length - 1;
    el("circle", { cx: x(li), cy: y(s.values[li]), r: 4, fill: s.color, stroke: css("--surface-1"), "stroke-width": 2 }, svg);
    if (s.endLabel !== false) el("text", { x: x(li) + 8, y: y(s.values[li]) + 4, style: "fill:var(--text-primary);font-weight:600" }, svg).textContent = yFmt(s.values[li]) + unit;
  });
  const cross = el("line", { y1: m.t, y2: m.t + ih, stroke: css("--text-secondary"), "stroke-width": 1, opacity: 0 }, svg);
  const dots = series.map((s) => el("circle", { r: 4, fill: s.color, stroke: css("--surface-1"), "stroke-width": 2, opacity: 0 }, svg));
  const hit = el("rect", { x: m.l, y: m.t, width: iw, height: ih, fill: "transparent" }, svg);
  const move = (ev) => {
    const r = svg.getBoundingClientRect(); const px = (ev.clientX - r.left) * (W / r.width);
    const i = Math.max(0, Math.min(labels.length - 1, Math.round(((px - m.l) / iw) * (labels.length - 1))));
    cross.setAttribute("x1", x(i)); cross.setAttribute("x2", x(i)); cross.setAttribute("opacity", 0.5);
    dots.forEach((d, k) => { d.setAttribute("cx", x(i)); d.setAttribute("cy", y(series[k].values[i])); d.setAttribute("opacity", 1); });
    const rows = series.map((s) => `<div class="row"><span class="sw" style="background:${s.color}"></span>${s.name}<strong>${yFmt(s.values[i])}${unit}</strong></div>`).join("");
    showTip(box, x(i) * (r.width / W), y(series[0].values[i]) * (r.width / W), `<b>From ${shortDate(labels[i])}</b>${rows}`);
  };
  hit.addEventListener("mousemove", move); hit.addEventListener("touchstart", (e) => move(e.touches[0]), { passive: true });
  hit.addEventListener("mouseleave", () => { hideTip(); cross.setAttribute("opacity", 0); dots.forEach((d) => d.setAttribute("opacity", 0)); });
}

// Column chart, one series, with per-column hover.
function columnChart(id, { labels, values, yFmt = (v) => fmt(v), name }) {
  const box = $(id); box.innerHTML = "";
  const W = box.clientWidth || 500, H = 230, m = { t: 14, r: 12, b: 26, l: 44 };
  const iw = W - m.l - m.r, ih = H - m.t - m.b;
  const max = niceMax(Math.max(...values) * 1.08);
  const y = (v) => m.t + ih - (v / max) * ih;
  const band = iw / values.length, bw = Math.min(24, band * 0.62);
  const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, role: "img" }, box);
  for (let k = 0; k <= 4; k++) { const v = (max / 4) * k;
    el("line", { x1: m.l, x2: m.l + iw, y1: y(v), y2: y(v), stroke: css("--grid"), "stroke-width": 1 }, svg);
    el("text", { x: m.l - 8, y: y(v) + 4, "text-anchor": "end" }, svg).textContent = yFmt(v); }
  const every = Math.max(1, Math.ceil(values.length / Math.max(2, Math.floor(iw / 70))));
  const peak = values.indexOf(Math.max(...values));
  values.forEach((v, i) => {
    const cx = m.l + band * i + band / 2, top = y(v), h = m.t + ih - top, r = Math.min(4, h / 2, bw / 2);
    const path = `M${cx - bw / 2},${m.t + ih} V${top + r} Q${cx - bw / 2},${top} ${cx - bw / 2 + r},${top} H${cx + bw / 2 - r} Q${cx + bw / 2},${top} ${cx + bw / 2},${top + r} V${m.t + ih} Z`;
    const bar = el("path", { d: path, fill: css("--series-1") }, svg);
    if (i === values.length - 1 || i === peak) el("text", { x: cx, y: top - 5, "text-anchor": "middle", style: "fill:var(--text-primary);font-weight:600" }, svg).textContent = yFmt(v);
    if (i % every === 0) el("text", { x: cx, y: H - 6, "text-anchor": "middle" }, svg).textContent = shortDate(labels[i]);
    const hit = el("rect", { x: m.l + band * i, y: m.t, width: band, height: ih, fill: "transparent" }, svg);
    const r2 = () => svg.getBoundingClientRect().width / W;
    hit.addEventListener("mousemove", () => { bar.setAttribute("opacity", 0.8); showTip(box, cx * r2(), top * r2(), `<b>From ${shortDate(labels[i])}</b><div class="row">${name}<strong>${yFmt(v)}</strong></div>`); });
    hit.addEventListener("mouseleave", () => { bar.setAttribute("opacity", 1); hideTip(); });
  });
}

function table(id, cols, rows) {
  $(id).innerHTML = `<table><thead><tr>${cols.map((c) => `<th class="${c.num ? "num" : ""}">${c.h}</th>`).join("")}</tr></thead><tbody>` +
    rows.map((r) => `<tr>${cols.map((c) => `<td class="${c.num ? "num" : ""}${c.mono ? " mono" : ""}">${c.f(r)}</td>`).join("")}</tr>`).join("") + "</tbody></table>";
}

// Zoomable world map (Natural Earth 1:50m, Equal Earth projection), no tile server.
const A1 = 1.340264, A2 = -0.081106, A3 = 0.000893, A4 = 0.003796, M3 = Math.sqrt(3) / 2;
function proj(lon, lat) {
  const lam = lon * Math.PI / 180, th = Math.asin(M3 * Math.sin(lat * Math.PI / 180)), t2 = th * th, t6 = t2 * t2 * t2;
  return [100 * (2 * Math.sqrt(3) * lam * Math.cos(th)) / (3 * (9 * A4 * t6 * t2 + 7 * A3 * t6 + 3 * A2 * t2 + A1)),
          -100 * (A4 * t6 * t2 * th + A3 * t6 * th + A2 * t2 * th + A1 * th)];
}
const NAME_ALIAS = { "United States of America": "United States", "Czechia": "Czech Republic", "Dem. Rep. Congo": "DR Congo", "Bosnia and Herz.": "Bosnia and Herzegovina" };
let mapView = null;
function drawMap(N) {
  const box = $("map");
  const BASE = { x: -272, y: -132, w: 544, h: 240 };
  const v = mapView || { ...BASE };
  const svg = el("svg", { viewBox: `${v.x} ${v.y} ${v.w} ${v.h}`, role: "img", "aria-label": "Zoomable world map of reachable BTCX nodes" }, box);
  const byCountry = Object.fromEntries(N.countries);
  // graticule
  const g = el("g", {}, svg);
  for (let lon = -180; lon <= 180; lon += 30) { let d = ""; for (let lat = -58; lat <= 84; lat += 2) { const [x, y] = proj(lon, lat); d += (d ? "L" : "M") + x.toFixed(1) + "," + y.toFixed(1); } el("path", { d, class: "grat" }, g); }
  for (let lat = -30; lat <= 60; lat += 30) { let d = ""; for (let lon = -180; lon <= 180; lon += 3) { const [x, y] = proj(lon, lat); d += (d ? "L" : "M") + x.toFixed(1) + "," + y.toFixed(1); } el("path", { d, class: "grat" }, g); }
  // countries
  WORLD.forEach(([name, d]) => {
    const nm = NAME_ALIAS[name] || name, n = byCountry[nm] || 0;
    const p = el("path", { d, class: "land" + (n ? " has" : "") }, svg);
    p.addEventListener("mousemove", (e) => { if (dragging) return; const r = box.getBoundingClientRect();
      showTip(box, e.clientX - r.left, e.clientY - r.top, `<b>${esc(nm)}</b><div class="row">Reachable nodes<strong>${n}</strong></div>`); });
    p.addEventListener("mouseleave", hideTip);
  });
  // node markers + labels
  const marks = [...N.points].sort((a, b) => b.n - a.n).map((p) => {
    const [x, y] = proj(p.lon, p.lat);
    const c = el("circle", { cx: x, cy: y, fill: css("--series-1"), stroke: css("--surface-1") }, svg);
    const t = el("text", { x, y, class: "city" }, svg); t.textContent = `${p.city} · ${p.n}`;
    c.addEventListener("mousemove", (e) => { e.stopPropagation(); const r = box.getBoundingClientRect();
      showTip(box, e.clientX - r.left, e.clientY - r.top, `<b>${esc(p.city)}, ${esc(p.country)}</b><div class="row">Reachable nodes<strong>${p.n}</strong></div>`); });
    c.addEventListener("mouseleave", hideTip);
    return { p, c, t };
  });
  box.insertAdjacentHTML("beforeend", `<div class="mapctl"><button data-z="in" aria-label="Zoom in">+</button><button data-z="out" aria-label="Zoom out">−</button><button data-z="reset" aria-label="Reset view">⟲</button></div><div class="maphint">Scroll or pinch to zoom · drag to pan</div>`);
  box.insertAdjacentHTML("afterend", `<div class="credit">Map: Natural Earth 1:50m (public domain), Equal Earth projection · Locations approximate, city level</div>`);

  const pxPerUnit = () => box.getBoundingClientRect().width / v.w;
  function apply() {
    const minW = BASE.w / 14;
    v.w = Math.min(BASE.w, Math.max(minW, v.w)); v.h = v.w * BASE.h / BASE.w;
    v.x = Math.min(BASE.x + BASE.w - v.w, Math.max(BASE.x, v.x)); v.y = Math.min(BASE.y + BASE.h - v.h, Math.max(BASE.y, v.y));
    svg.setAttribute("viewBox", `${v.x} ${v.y} ${v.w} ${v.h}`);
    const k = pxPerUnit(), zoom = BASE.w / v.w;
    marks.forEach(({ p, c, t }) => {
      const rpx = 5 + 2.6 * Math.sqrt(p.n) + Math.min(4, zoom * 0.4);
      c.setAttribute("r", rpx / k); c.setAttribute("stroke-width", 2 / k);
      const show = zoom >= 2.5;
      t.style.display = show ? "" : "none";
      if (show) { t.setAttribute("font-size", 13 / k); t.setAttribute("stroke-width", 3.5 / k); t.setAttribute("dx", (rpx + 5) / k); t.setAttribute("dy", 4.5 / k); }
    });
    mapView = { ...v }; svg.classList.toggle("zoomed", zoom > 1.01);
    box.querySelector(".maphint").style.opacity = zoom > 1.01 ? 0 : 1;
  }
  function zoomAt(f, cx, cy) { // cx, cy in svg units
    const nw = Math.min(BASE.w, Math.max(BASE.w / 14, v.w / f)), s = nw / v.w;
    v.x = cx - (cx - v.x) * s; v.y = cy - (cy - v.y) * s; v.w = nw; apply();
  }
  const toSvg = (clientX, clientY) => { const r = box.getBoundingClientRect(); return [v.x + (clientX - r.left) / r.width * v.w, v.y + (clientY - r.top) / r.height * v.h]; };
  svg.addEventListener("wheel", (e) => { if (e.deltaY > 0 && v.w >= BASE.w) return; e.preventDefault(); hideTip(); const [cx, cy] = toSvg(e.clientX, e.clientY); zoomAt(Math.exp(-e.deltaY * 0.0022), cx, cy); }, { passive: false });
  svg.addEventListener("dblclick", (e) => { const [cx, cy] = toSvg(e.clientX, e.clientY); zoomAt(2, cx, cy); });
  let dragging = false; const ptrs = new Map(); let last = null, pinch = null;
  svg.addEventListener("pointerdown", (e) => { svg.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, [e.clientX, e.clientY]); last = [e.clientX, e.clientY];
    if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); } });
  svg.addEventListener("pointermove", (e) => {
    if (!ptrs.has(e.pointerId)) return; ptrs.set(e.pointerId, [e.clientX, e.clientY]);
    if (ptrs.size === 2 && pinch) { const [a, b] = [...ptrs.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      const [cx, cy] = toSvg((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); zoomAt(d / pinch, cx, cy); pinch = d; return; }
    const r = box.getBoundingClientRect(), dx = e.clientX - last[0], dy = e.clientY - last[1];
    if (!dragging && Math.hypot(dx, dy) < 3) return;
    dragging = true; svg.classList.add("drag"); hideTip();
    v.x -= dx / r.width * v.w; v.y -= dy / r.height * v.h; last = [e.clientX, e.clientY]; apply(); });
  const up = (e) => { ptrs.delete(e.pointerId); if (ptrs.size < 2) pinch = null; if (!ptrs.size) { setTimeout(() => { dragging = false; }, 0); svg.classList.remove("drag"); } };
  svg.addEventListener("pointerup", up); svg.addEventListener("pointercancel", up);
  box.querySelector(".mapctl").addEventListener("click", (e) => { const z = e.target.closest("button")?.dataset.z; if (!z) return;
    if (z === "reset") { Object.assign(v, BASE); apply(); } else zoomAt(z === "in" ? 1.8 : 1 / 1.8, v.x + v.w / 2, v.y + v.h / 2); });
  apply();
}

function tile(label, value, note, warn) {
  return `<div class="tile"><div class="label">${label}</div><div class="value">${value}</div>${note ? `<div class="note${warn ? " warn" : ""}">${note}</div>` : ""}</div>`;
}

// ---- page parts
const H = D && D.history, S = D && D.signers;
const last = H && H[H.length - 1];
const top2 = S && S.top.slice(0, 2).reduce((a, s) => a + s.share, 0);
const peak = H && H.reduce((a, b) => (b.capacity_tib > a.capacity_tib ? b : a), H[0]);

// Home: the dark ridge is the capacity curve since genesis.
function drawRidge(id) {
  const box = $(id); box.innerHTML = "";
  const W = box.clientWidth, h = box.clientHeight, base = h - 30, top = 74;
  const svg = el("svg", { viewBox: `0 0 ${W} ${h}`, role: "img", "aria-label": `Network capacity since genesis, peak ${fmt(peak.capacity_tib / 1024, 1)} PiB, now ${fmt(last.capacity_tib / 1024, 1)} PiB` }, box);
  const pts = H.map((r, i) => [(i / (H.length - 1)) * W, base - (r.capacity_tib / peak.capacity_tib) * (base - top)]);
  el("path", { d: `M0,${h} L${pts.map((p) => p.map((n) => n.toFixed(1)).join(",")).join(" L")} L${W},${h} Z`, class: "fill" }, svg);
  const pi = H.indexOf(peak), n = H.length - 1;
  const step = W < 700 ? 6 : 3, picks = [];
  for (let i = pi % step || step; i < n; i += step) picks.push(i);
  // a light web of nodes hangs over the ridge
  const sky = picks.map((i, k) => [pts[i][0] + W * 0.05, k % 2 ? 26 : 8]);
  const under = picks.map((i, k) => [Math.max(24, pts[i][0] - W * 0.04), Math.min(h - 12, pts[i][1] + (k % 2 ? 62 : 96))]);
  let d = ""; picks.forEach((i, k) => { d += `M${sky[k]}L${pts[i]}L${under[k]}`; if (k) d += `M${under[k - 1]}L${pts[i]}`; });
  el("path", { d, class: "web" }, svg);
  picks.forEach((i) => { el("circle", { cx: pts[i][0], cy: pts[i][1], r: 12, class: "ring" }, svg); el("circle", { cx: pts[i][0], cy: pts[i][1], r: 4, class: "dot" }, svg); });
  const label = el("text", { x: pts[pi][0], y: pts[pi][1] - 24, "text-anchor": "middle" }, svg);
  label.textContent = `Peak: ${fmt(peak.capacity_tib / 1024, 0)} PiB`;
}

function renderHome() {
  drawRidge("ridge");
  $("ridge-cap").textContent = `The ridge is the estimated network capacity since genesis: ${fmt(peak.capacity_tib / 1024)} PiB at its peak, ${fmt(last.capacity_tib / 1024)} PiB now.`;
  $("card-nodes").textContent = D.nodes ? `${fmt(D.nodes.reachable)} reachable` : "See the map";
  $("card-network").textContent = `${fmt(S.distinct)} block signers in 7 days`;
  $("card-coins").textContent = D.rich ? `${fmt(D.rich.holders)} addresses with a balance` : "See the rich list";
  const capChange = Math.round(100 * (last.capacity_tib / peak.capacity_tib - 1));
  $("tiles").innerHTML =
    tile("Network capacity", `${fmt(last.capacity_tib / 1024, 1)} PiB`, capChange < 0 ? `${capChange} % vs peak` : "at peak") +
    tile("Signers for majority", fmt(S.nakamoto), "Nakamoto coefficient, 7 days", S.nakamoto <= 2) +
    tile("Top two signers", `${fmt(top2, 1)} %`, "of blocks, 7 days", top2 > 50) +
    (D.nodes ? tile("Reachable nodes", fmt(D.nodes.reachable), `of ${fmt(D.nodes.known)} known addresses`) : "") +
    tile("Real transactions", `${fmt(last.tx_per_day)}/day`, "latest window") +
    tile("BTCX issued", `${fmt(D.issued_btcx / 1e6, 2)}M`, "of ~21M max");
}

function renderNetwork() {
  const labels = H.map((r) => r.date);
  lineChart("c-capacity", { labels, area: true, yFmt: (v) => fmt(v, v < 10 && v % 1 ? 1 : 0), unit: " PiB",
    series: [{ name: "Capacity", values: H.map((r) => r.capacity_tib / 1024), color: css("--series-1") }] });
  lineChart("c-conc", { labels, yMax: 100, yFmt: (v) => fmt(v), unit: " %", ref: { value: 50, label: "50 %" },
    series: [{ name: "Largest signer", values: H.map((r) => r.top1), color: css("--series-1") },
             { name: "Top two", values: H.map((r) => r.top2), color: css("--series-2") }] });
  columnChart("c-signers", { labels, values: H.map((r) => r.signers), name: "Signers" });
  lineChart("c-tx", { labels, area: true, series: [{ name: "Tx/day", values: H.map((r) => r.tx_per_day), color: css("--series-1") }] });

  const hcols = [{ h: "From", f: (r) => r.date }, { h: "Blocks", f: (r) => `${fmt(r.from)}–${fmt(r.to)}` }];
  table("t-capacity", [...hcols, { h: "Capacity (TiB)", num: 1, f: (r) => fmt(r.capacity_tib) }], H);
  table("t-conc", [...hcols, { h: "Largest", num: 1, f: (r) => fmt(r.top1, 1) + " %" }, { h: "Top two", num: 1, f: (r) => fmt(r.top2, 1) + " %" }, { h: "Nakamoto", num: 1, f: (r) => r.nakamoto }], H);
  table("t-signers", [...hcols, { h: "Signers", num: 1, f: (r) => r.signers }], H);
  table("t-tx", [...hcols, { h: "Tx/day", num: 1, f: (r) => fmt(r.tx_per_day) }].concat(H[0].unmoved != null ? [{ h: "Rewards never moved", num: 1, f: (r) => r.unmoved == null ? "–" : fmt(r.unmoved, 1) + " %" }] : []), H);

  $("signers-lead").textContent = `Blocks ${fmt(S.from)}–${fmt(S.to)}, the last ${fmt(S.blocks)} blocks or about ${Math.round(S.blocks / 720)} days. "Plots" counts distinct plot addresses that mined for a signer: one for most solo miners, many for pools.`;
  const smax = Math.max(60, Math.ceil(S.top[0].share / 10) * 10);
  $("b-signers").innerHTML = S.top.slice(0, 12).map((s, i) =>
    `<div class="bar-row"><div class="bar-label mono" title="${s.signer}">${shortAddr(s.signer)}<small>${s.plots} plot${s.plots === 1 ? "" : "s"} · ${fmt(s.blocks)} blocks${s.plots >= 5 ? '<span class="tag">pool</span>' : ""}</small></div>
     <div class="track"><div class="fill${i < 2 ? "" : " dim"}" style="width:${(100 * s.share) / smax}%"></div><div class="ref" style="left:${5000 / smax}%"></div></div>
     <div class="val">${fmt(s.share, 1)} %</div></div>`).join("") +
    `<div class="legend" style="margin-top:10px"><span><i style="background:var(--series-1)"></i>Two largest</span><span><i class="dash" style="border-color:var(--text-primary)"></i>50 % of blocks</span></div>`;
  table("t-sig", [{ h: "#", f: (r) => S.top.indexOf(r) + 1 }, { h: "Signer", mono: 1, f: (r) => r.signer }, { h: "Blocks", num: 1, f: (r) => fmt(r.blocks) },
    { h: "Share", num: 1, f: (r) => fmt(r.share, 2) + " %" }, { h: "Cumul.", num: 1, f: (r) => fmt(r.cum, 1) + " %" }, { h: "Plots", num: 1, f: (r) => r.plots }], S.top);
}

function renderCoins() {
  if (D.rich) {
    const R = D.rich;
    $("rich").innerHTML = `<div class="tiles four" style="margin-bottom:24px">` +
      tile("Largest address", `${fmt(R.top1, 1)} %`, "of all BTCX") + tile("Top 10 addresses", `${fmt(R.top10, 1)} %`, "of all BTCX") +
      tile("Top 100 addresses", `${fmt(R.top100, 1)} %`, "of all BTCX") + tile("Addresses for 50 %", fmt(R.n_for_50), `of ${fmt(R.holders)} with a balance`) +
      `</div><div class="card"><h3>Top ${R.top.length} addresses</h3><p class="desc">UTXO snapshot at block ${fmt(R.height)} · ${fmt(R.total_btcx)} BTCX in total</p><div class="scroll" id="t-rich"></div></div>`;
    const maxShare = R.top[0].share;
    table("t-rich", [{ h: "#", f: (r) => r.rank }, { h: "Address", mono: 1, f: (r) => `<span title="${r.address}">${shortAddr(r.address)}</span>` },
      { h: "BTCX", num: 1, f: (r) => fmt(r.btcx, 2) }, { h: "Share", num: 1, f: (r) => fmt(r.share, 2) + " %" },
      { h: "", f: (r) => `<div class="sharebar"><div style="width:${(100 * r.share) / maxShare}%"></div></div>` },
      { h: "Cumul.", num: 1, f: (r) => fmt(r.cum, 1) + " %" }, { h: "Mined", num: 1, f: (r) => r.mined == null ? "–" : r.mined + " %" },
      { h: "Blocks", num: 1, f: (r) => r.first == null ? "–" : `${fmt(r.first)}–${fmt(r.last)}` }], R.top);
  } else {
    $("rich").innerHTML = `<div class="empty">Rich list not included in this export (run publish.py with --db).</div>`;
  }
}

function renderNodes() {
  if (D.nodes) {
    const N = D.nodes;
    $("nodes-lead").textContent = `${N.reachable} nodes answered a BTCX handshake out of ${N.known} addresses known to the publishing node. Nodes behind NAT or firewalls cannot be counted, so this is a lower bound.`;
    const vmax = Math.max(1, ...N.versions.map((v) => v[1])), cmax = Math.max(1, ...N.countries.map((c) => c[1]));
    const bars = (list, max) => list.slice(0, 10).map(([k, v]) => `<div class="bar-row"><div class="bar-label" title="${esc(k)}">${esc(k)}</div><div class="track"><div class="fill" style="width:${(100 * v) / max}%"></div></div><div class="val">${v}</div></div>`).join("");
    $("nodes-body").innerHTML = `<div class="grid2">` + (N.points.length ? `<div class="card wide map"><div id="map"></div></div>` : "") +
      `<div class="card" id="breakdown"><h3>By country</h3><p class="desc">Approximate location</p><div class="bars">${bars(N.countries, cmax)}</div></div>` +
      `<div class="card"><h3>By software version</h3><p class="desc">User agent reported in the handshake</p><div class="bars">${bars(N.versions, vmax)}</div></div></div>`;
    if (N.points.length && window.WORLD) drawMap(N);
  } else {
    $("nodes-lead").textContent = "";
    $("nodes-body").innerHTML = `<div class="empty">Node scan not included in this export.</div>`;
  }
}

function render() {
  if ($("ridge")) renderHome();
  if ($("c-capacity")) renderNetwork();
  if ($("rich")) renderCoins();
  if ($("nodes-body")) renderNodes();
}

if (!D) document.querySelector("main").insertAdjacentHTML("afterbegin", `<div class="empty">No data.js found. Run publish.py first.</div>`);
else {
  document.querySelectorAll("[data-stamp]").forEach((e) => { e.innerHTML = `Data: block <b>${fmt(D.tip)}</b>, ${D.tip_time}`; });
  render();
  let t, w = innerWidth;
  addEventListener("resize", () => { if (innerWidth === w) return; w = innerWidth; clearTimeout(t); t = setTimeout(render, 150); });
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", render);
}

const menuBtn = document.querySelector(".menu-btn");
menuBtn.addEventListener("click", () => menuBtn.setAttribute("aria-expanded", document.querySelector(".head").classList.toggle("open")));
