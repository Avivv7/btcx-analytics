/* Research page, rendered from window.RESEARCH (docs/research.js). */
(function () {
  if (!R) return;
  revealSlides();
  const url = (id) => R.sources[id].url;
  $("paper-list").innerHTML = R.papers.map((p) => `<li class="${p.own ? "own" : ""}"><b>${p.year}</b><div><h3>${p.title}</h3><p>${p.note}</p><span>${p.authors}</span></div><a class="${p.own ? "pill" : "ghost"}" href="${p.pdf}"${p.own ? " download" : ' target="_blank" rel="noopener"'} aria-label="${p.title}, PDF">PDF</a></li>`).join("");
  for (const k of ["burst", "chia"]) $(k + "-why").innerHTML = R[k].why.map((w) => `<li><h3>${w.t}</h3><p>${w.d} <a href="${url(w.src)}" target="_blank" rel="noopener">Source</a></p></li>`).join("");

  // what is left of the peak: 100 blocks per row
  const rows = R.remaining.filter((r) => r.name !== "Chia price").map((r) => [r.name, 100 * r.now / r.peak]);
  if (D) { const cap = D.history.map((h) => h.capacity_tib); rows.push(["BTCX capacity", 100 * cap[cap.length - 1] / Math.max(...cap), true]); }
  $("v-left").innerHTML = rows.map(([name, pct, own]) => `<div class="${own ? "own" : ""}"><h3>${name}<b>${pct < 1 ? "under 1" : fmt(pct)} %</b></h3><div class="cells" aria-hidden="true">${Array.from({ length: 100 }, (_, i) => `<i class="${i < Math.round(pct) ? "full" : ""}"></i>`).join("")}</div></div>`).join("");
})();
