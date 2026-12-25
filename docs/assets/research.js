/* Research page, rendered from window.RESEARCH (docs/research.js). */
(function () {
  if (!R) return;
  const c = (ids) => cite(ids, true), url = (id) => R.sources[id].url;
  const srcCol = { h: "sources", v: (r) => [].concat(r.src).map(url).join(" ") };

  // papers
  $("paper-cards").innerHTML = R.papers.map((p) => `<div class="card paper"><div class="doc"><i style="top:18px"></i><i style="top:28px;right:24px"></i><i style="top:38px"></i><i style="top:48px;right:30px"></i><b>${p.year}</b></div>
    <div><h3>${p.title}</h3><div class="meta">${p.key}</div><p>${p.idea.split(/(?<=\.) /)[0]}</p>
    <div class="acts"><a class="btn-s acc" href="${p.pdf}">Read the paper (PDF)</a></div><details><summary>Publication details</summary><p>${p.authors}<br>${p.where}<br>${p.published}</p><p><a href="${url(p.page)}">ePrint page</a> · <a href="${url(p.doi)}">Publisher DOI</a>${p.alt ? ` · <a href="${url(p.alt)}">Conference PDF</a>` : ""}</p></details></div></div>`).join("");
  $("further").innerHTML = `<ul class="srclist">${R.further.map((f) => `<li><a href="${url(f.src)}"><b>${f.title}</b></a> (${f.year}). <span style="color:var(--text-secondary)">${f.note}</span></li>`).join("")}</ul>`;

  // timeline
  const event = (t) => `<li class="${t.who === "paper" ? "res" : t.who}"><div class="when">${t.date}</div><div class="what"><span class="who ${t.who === "paper" ? "res" : t.who}">${{ paper: "Research", burst: "Burst", chia: "Chia", btcx: "BTCX" }[t.who]}</span><b>${t.what}</b>${c(t.src)}<span>${t.detail}</span></div></li>`;
  const main = ["2013", "Aug 2014", "Apr 2021", "Mar 2021", "3 May 2026"];
  $("tl-short").innerHTML = R.timeline.filter((t) => main.includes(t.date)).map(event).join("");
  $("tl").innerHTML = R.timeline.map(event).join("");
  $("dl-tl").innerHTML = dlButtons("proof-of-space-timeline", [{ h: "date", v: (r) => r.date }, { h: "project", v: (r) => r.who }, { h: "event", v: (r) => r.what }, { h: "detail", v: (r) => r.detail }, srcCol], R.timeline);

  // Burst + Chia
  for (const k of ["burst", "chia"]) {
    const P = R[k];
    $(k + "-fails").innerHTML = P.lessons.map((l) => `<details><summary>${l.t}</summary><p>${l.d}${c(l.src)}</p></details>`).join("");
    table("t-" + k, [{ h: "Metric", f: (r) => r.metric }, { h: "Value", f: (r) => `<b>${r.value}</b>` }, { h: "", f: (r) => c(r.src) }], P.data);
    $("dl-" + k).innerHTML = dlButtons(k + "-data", [{ h: "metric", v: (r) => r.metric }, { h: "value", v: (r) => r.value }, srcCol], P.data);
  }

  // peak vs today (+ BTCX live)
  const rows = R.remaining.map((r) => ({ ...r, pct: 100 * r.now / r.peak, live: false }));
  if (D) { const H = D.history, last = H[H.length - 1], pk = H.reduce((a, b) => (b.capacity_tib > a.capacity_tib ? b : a), H[0]);
    rows.push({ name: "BTCX capacity", peak: Math.round(pk.capacity_tib), now: Math.round(last.capacity_tib), unit: "TiB", src: ["own_node"], pct: 100 * last.capacity_tib / pk.capacity_tib, live: true }); }
  const pf = (v) => v >= 10 ? fmt(v, 0) : v >= 1 ? fmt(v, 1) : fmt(v, 2);
  $("b-peak").innerHTML = rows.map((r) => `<div class="bar-row"><div class="bar-label">${r.name}${r.live ? '<span class="tag">live</span>' : ""}<small>${fmt(r.now, r.now < 0.01 ? 5 : r.now < 10 ? 2 : 0)} of ${fmt(r.peak, r.peak < 1 ? 4 : 0)} ${r.unit}</small></div>
    <div class="track"><div class="fill${r.live ? "" : " dim"}" style="width:${r.pct}%"></div></div><div class="val">${pf(r.pct)} %</div></div>`).join("") +
    `<div class="legend" style="margin-top:10px"><span>Full bar = 100 % of the all-time high. Prices in USD.</span></div>`;
  table("t-peak", [{ h: "Series", f: (r) => r.name }, { h: "Peak", num: 1, f: (r) => fmt(r.peak, r.peak < 10 ? 4 : 2) }, { h: "Now", num: 1, f: (r) => fmt(r.now, r.now < 10 ? 5 : 2) }, { h: "Unit", f: (r) => r.unit }, { h: "Left", num: 1, f: (r) => pf(r.pct) + " %" }, { h: "", f: (r) => c(r.src) }], rows);
  $("dl-peak").innerHTML = dlButtons("peak-vs-today", [{ h: "series", v: (r) => r.name }, { h: "peak", v: (r) => r.peak }, { h: "now", v: (r) => r.now }, { h: "unit", v: (r) => r.unit }, { h: "pct_of_peak", v: (r) => r.pct.toFixed(3) }, srcCol], rows);

  // takeaways
  const T = R.btcx.takeaways;
  table("t-take", [{ h: "Learned from", f: (r) => `<span class="who ${r.from === "Chia" ? "chia" : r.from === "Burst" ? "burst" : "res"}">${r.from}</span>` },
    { h: "Problem", f: (r) => `<b>${r.lesson}</b>` }, { h: "How BTCX handles it", f: (r) => r.answer + c(r.src) }], T);
  $("dl-take").innerHTML = dlButtons("btcx-lessons", [{ h: "from", v: (r) => r.from }, { h: "problem", v: (r) => r.lesson }, { h: "btcx", v: (r) => r.answer }, srcCol], T);

  // sources
  $("srclist").insertAdjacentHTML("beforebegin", `<p class="desc" style="margin:0 0 8px">Static copies for scripts: ${["research.json","sources.csv","timeline.csv","burst.csv","chia.csv","bitcoin-vs-btcx.csv","peak-vs-today.csv"].map((f) => `<a href="data/${f}">${f}</a>`).join(" · ")}</p>`);
  $("srclist").innerHTML = SRC_IDS.map((id) => `<li id="src-${id}"><a href="${R.sources[id].url}">${R.sources[id].title}</a></li>`).join("");
  $("dl-all").onclick = () => download("btcx-research-data.json", JSON.stringify(R, null, 2), "application/json");
  const mark = () => { document.querySelectorAll(".hit").forEach((e) => e.classList.remove("hit")); if (location.hash.startsWith("#src-")) document.getElementById(location.hash.slice(1))?.classList.add("hit"); };
  mark(); addEventListener("hashchange", mark);
})();
