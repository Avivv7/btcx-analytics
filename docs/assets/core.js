/* Shared helpers for all pages: formatting, SVG charts, tables, tooltips, CSV downloads, nav. */
const D = window.BTCX_DATA;
const $ = (id) => document.getElementById(id);
const css = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
const fmt = (n, d = 0) => n == null ? "–" : Number(n).toLocaleString("en-US", { maximumFractionDigits: d, minimumFractionDigits: d });
const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const shortDate = (s) => { const [y, m, d] = s.split("-"); return `${+d} ${MONTHS[+m - 1]}`; };
const shortAddr = (a) => a.length > 22 ? a.slice(0, 12) + "…" + a.slice(-6) : a;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`); // for text that comes from other nodes or services
const tip = $("tip");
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

function tile(label, value, note, warn) {
  return `<div class="tile${warn ? " alert" : ""}"><div class="label">${label}</div><div class="value">${value}</div>${note ? `<div class="note${warn ? " warn" : ""}">${note}</div>` : ""}</div>`;
}

// CSV/JSON download of exactly the data a chart or table shows.
function toCSV(cols, rows) {
  const q = (v) => { const s = v == null ? "" : String(v); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  return [cols.map((c) => q(c.h)).join(","), ...rows.map((r) => cols.map((c) => q(c.v(r))).join(","))].join("\n") + "\n";
}
function download(name, text, type = "text/csv") {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type: type + ";charset=utf-8" }));
  a.download = name; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
function dlButtons(name, cols, rows, json) {
  const id = "dl" + Math.random().toString(36).slice(2, 8);
  setTimeout(() => {
    const box = document.getElementById(id); if (!box) return;
    box.querySelector("[data-f=csv]").onclick = () => download(name + ".csv", toCSV(cols, rows));
    box.querySelector("[data-f=json]").onclick = () => download(name + ".json", JSON.stringify(json ?? rows, null, 2), "application/json");
  });
  return `<div class="dl" id="${id}"><button class="btn-s" data-f="csv" type="button">CSV</button><button class="btn-s" data-f="json" type="button">JSON</button></div>`;
}

// put download buttons after a table, replacing the ones from an earlier render
function dlAfter(id, html) { const n = $(id).nextElementSibling; if (n && n.classList.contains("dl")) n.remove(); $(id).insertAdjacentHTML("afterend", html); }
// a link to something inside a closed <details> opens it
function openHash() { const t = location.hash.length > 1 && document.getElementById(location.hash.slice(1)); if (!t) return; for (let d = t.closest("details"); d; d = d.parentElement.closest("details")) d.open = true; t.scrollIntoView({ block: t.id.startsWith("src-") ? "center" : "start" }); }
addEventListener("load", openHash); addEventListener("hashchange", openHash);

// nav: highlight current page, mobile menu
(function () {
  const page = (location.pathname.split("/").pop() || "index.html").replace(/\.html$/, "") || "index";
  document.querySelectorAll(".nav .links a[data-p]").forEach((a) => { if (a.dataset.p === page) { a.classList.add("on"); a.setAttribute("aria-current", "page"); } });
  const b = document.querySelector(".burger"), n = document.querySelector(".nav");
  if (!n) return;
  const open = (on) => { n.classList.toggle("open", on); b.setAttribute("aria-expanded", on); };
  b.addEventListener("click", () => open(!n.classList.contains("open")));
  addEventListener("keydown", (ev) => { if (ev.key === "Escape") open(false); });
  matchMedia("(max-width: 760px)").addEventListener("change", () => open(false));
  const moved = () => n.classList.toggle("moved", scrollY > 8); // a thin line once the page has moved
  addEventListener("scroll", moved, { passive: true }); moved();
})();

// the donation address in the footer: a click copies it
document.querySelectorAll("[data-copy]").forEach((b) => b.addEventListener("click", async () => {
  try { await navigator.clipboard.writeText(b.dataset.copy); b.classList.add("done"); setTimeout(() => b.classList.remove("done"), 1600); }
  catch { getSelection().selectAllChildren(b); } // not allowed to copy: select it instead
}));

const R = window.RESEARCH;

// slides fade in once they reach the middle of the screen (Get BTCX)
function revealSlides() {
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) e.target.classList.add("on"); }), { rootMargin: "0px 0px -35% 0px" });
  document.querySelectorAll(".slide").forEach((s) => io.observe(s));
}
const sig2 = (x) => { const p = Math.pow(10, Math.floor(Math.log10(x)) - 1); return Math.round(x / p) * p; };
