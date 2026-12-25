/* History page, rendered from window.RESEARCH (docs/research.js). */
(function () {
  if (!R) return;
  const url = (id) => R.sources[id].url;
  $("paper-list").innerHTML = R.papers.map((p) => `<li class="${p.own ? "own" : ""}"><b>${p.year}</b><div><h3>${p.title}</h3><p>${p.note}</p><span>${p.authors}</span></div><a class="${p.own ? "pill" : "ghost"}" href="${p.pdf}"${p.own ? " download" : ' target="_blank" rel="noopener"'} aria-label="${p.title}, PDF">PDF</a></li>`).join("");
  for (const k of ["burst", "chia"]) $(k + "-why").innerHTML = R[k].why.map((w) => `<li><b>${w.t}</b> <span>${w.d}</span> <a href="${url(w.src)}" target="_blank" rel="noopener">Source</a></li>`).join("");

  // what is left of the peak, in percent, for the 3D model
  window.LEFT = R.remaining.filter((r) => r.name !== "Chia price").map((r) => [r.name, 100 * r.now / r.peak]);
  if (D) { const cap = D.history.map((h) => h.capacity_tib); window.LEFT.push(["BTCX capacity", 100 * cap[cap.length - 1] / Math.max(...cap), true]); }
})();
