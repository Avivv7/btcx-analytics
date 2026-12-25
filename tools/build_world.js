// Builds docs/world.js (1:50m + label anchors) and docs/world10.js (1:10m, loaded on zoom).
// Data: Natural Earth via the world-atlas npm package (public domain). Usage: node build_world.js <outdir>
const topo = require("topojson-client");
const fs = require("fs"), path = require("path");
const out = process.argv[2] || ".";
const A1 = 1.340264, A2 = -0.081106, A3 = 0.000893, A4 = 0.003796, M = Math.sqrt(3) / 2;
function proj(lon, lat) {
  const lam = lon * Math.PI / 180, th = Math.asin(M * Math.sin(lat * Math.PI / 180));
  const t2 = th * th, t6 = t2 * t2 * t2;
  const x = (2 * Math.sqrt(3) * lam * Math.cos(th)) / (3 * (9 * A4 * t6 * t2 + 7 * A3 * t6 + 3 * A2 * t2 + A1));
  const y = A4 * t6 * t2 * th + A3 * t6 * th + A2 * t2 * th + A1 * th;
  return [x * 100, -y * 100];
}
function build(file, q, minStep, withLabels) {
  const T = require("world-atlas/" + file);
  const fc = topo.feature(T, T.objects.countries);
  const rows = [];
  for (const f of fc.features) {
    const name = f.properties.name;
    if (!name || name === "Antarctica" || !f.geometry) continue;
    const polys = f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates;
    let d = "", best = null;
    for (const poly of polys) {
      poly.forEach((ring, ri) => {
        let seg = "", prev = null, off = 0, px = null, py = null, lx = null, ly = null; const pts = [];
        ring.forEach(([lo0, la]) => {
          if (prev !== null) { if (lo0 - prev > 180) off -= 360; else if (lo0 - prev < -180) off += 360; }
          prev = lo0;
          const [x, y] = proj(lo0 + off, la); pts.push([x, y]);
          if (lx !== null && Math.hypot(x - lx, y - ly) < minStep) return;
          lx = x; ly = y;
          const rx = Math.round(x / q), ry = Math.round(y / q);
          if (px === null) seg = "M" + +(rx * q).toFixed(3) + "," + +(ry * q).toFixed(3);
          else { const dx = rx - px, dy = ry - py; if (!dx && !dy) return;
            const sx = +(dx * q).toFixed(3), sy = +(dy * q).toFixed(3);
            seg += "l" + sx + (sy < 0 ? "" : ",") + sy; }
          px = rx; py = ry;
        });
        d += seg + "Z";
        if (ri === 0 && withLabels) { // outer ring: area-weighted centroid + bbox
          let A = 0, cx = 0, cy = 0, x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
          for (let i = 0; i < pts.length - 1; i++) { const [a, b] = pts[i], [c, e] = pts[i + 1], k = a * e - c * b; A += k; cx += (a + c) * k; cy += (b + e) * k; }
          for (const [x, y] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
          A /= 2; if (Math.abs(A) > 1e-9 && (!best || Math.abs(A) > best.A)) best = { A: Math.abs(A), cx: cx / (6 * A), cy: cy / (6 * A), w: x1 - x0, h: y1 - y0 };
        }
      });
    }
    d = d.replace(/(^|[,l-])0\./g, "$1.");
    rows.push(withLabels && best ? [name, d, +best.cx.toFixed(2), +best.cy.toFixed(2), +best.w.toFixed(2), +best.h.toFixed(2)] : [name, d]);
  }
  return rows;
}
const w50 = build("countries-50m.json", 0.1, 0, true);
const w10 = build("countries-10m.json", 0.02, 0.06, false);
const s50 = "window.WORLD = " + JSON.stringify(w50) + ";\n", s10 = "window.WORLD10 = " + JSON.stringify(w10) + ";\n";
fs.writeFileSync(path.join(out, "world.js"), s50); fs.writeFileSync(path.join(out, "world10.js"), s10);
console.log("world.js", w50.length, (s50.length / 1024).toFixed(0) + " KB; world10.js", w10.length, (s10.length / 1024).toFixed(0) + " KB");
