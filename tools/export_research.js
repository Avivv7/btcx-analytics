// Writes docs/data/*.json|csv from docs/research.js so the research data can be fetched without a browser.
const fs = require("fs"), path = require("path");
global.window = {}; require(path.resolve(__dirname, "../docs/research.js")); const R = window.RESEARCH;
const out = path.resolve(__dirname, "../docs/data"); fs.mkdirSync(out, { recursive: true });
const q = (v) => { const s = v == null ? "" : String(v); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
const csv = (name, head, rows) => fs.writeFileSync(path.join(out, name), [head.join(","), ...rows.map((r) => r.map(q).join(","))].join("\n") + "\n");
const u = (ids) => [].concat(ids).map((i) => R.sources[i].url).join(" ");
fs.writeFileSync(path.join(out, "research.json"), JSON.stringify(R, null, 2) + "\n");
csv("sources.csv", ["n", "id", "title", "url"], Object.entries(R.sources).map(([id, s], i) => [i + 1, id, s.title, s.url]));
csv("timeline.csv", ["date", "project", "event", "detail", "sources"], R.timeline.map((t) => [t.date, t.who, t.what, t.detail, u(t.src)]));
csv("burst.csv", ["metric", "value", "source"], R.burst.data.map((d) => [d.metric, d.value, u(d.src)]));
csv("chia.csv", ["metric", "value", "source"], R.chia.data.map((d) => [d.metric, d.value, u(d.src)]));
csv("bitcoin-vs-btcx.csv", ["topic", "bitcoin", "btcx", "same", "source"], R.btcx.specs.map((s) => [s.metric, s.btc, s.btcx, s.same, u(s.src)]));
csv("peak-vs-today.csv", ["series", "peak", "now", "unit", "pct_of_peak", "sources"], R.remaining.map((r) => [r.name, r.peak, r.now, r.unit, (100 * r.now / r.peak).toFixed(3), u(r.src)]));
console.log(fs.readdirSync(out).join(" "));
