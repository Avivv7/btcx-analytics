/* History page, rendered from window.RESEARCH (docs/research.js). */
(function () {
  if (!R) return;
  revealSlides();
  const url = (id) => R.sources[id].url;
  // the story as a stack: every attempt rests on the one before, a click leads to its chapter
  const AGES = [["2026", "BTCX", "btcx", "own"], ["2021", "Chia", "chia", "btc"], ["2014", "Burstcoin", "burst", "btc"], ["2013", "The first papers", "papers", "both"]], box = $("ages");
  function drawAges(first) {
    const W = box.clientWidth, small = W < 480, dx = small ? 26 : 60, dy = small ? 14 : 28, h = small ? 54 : 76, gap = small ? 12 : 18, room = small ? 52 : 84, shift = small ? 6 : 16, w = W - room - dx - 3 * shift - 2, H = dy + AGES.length * (h + gap) + 4;
    box.innerHTML = "";
    const svg = el("svg", { width: W, height: H, viewBox: `0 0 ${W} ${H}`, class: first ? "drop" : "" }, box);
    for (let i = AGES.length - 1; i >= 0; i--) {
      const [year, name, id, cls] = AGES[i], y = dy + i * (h + gap), x = room + [2, 0, 3, 1][i] * shift;
      const a = el("a", { href: `#${id}`, class: "layer", "aria-label": `${year}: ${name}`, style: `--d:${(AGES.length - 1 - i) * 160}ms;--px:-16px;--py:7px` }, svg);
      el("text", { x: 0, y: y + h / 2 + 7, class: "head" }, a).textContent = year;
      slab(a, { x, y, w, h, dx, dy, cls, text: name });
    }
  }
  drawAges(true); { let t, w = innerWidth; addEventListener("resize", () => { if (innerWidth === w) return; w = innerWidth; clearTimeout(t); t = setTimeout(drawAges, 150); }); }

  $("paper-list").innerHTML = R.papers.map((p) => `<li class="${p.own ? "own" : ""}"><b>${p.year}</b><div><h3>${p.title}</h3><p>${p.note}</p><span>${p.authors}</span></div><a class="${p.own ? "pill" : "ghost"}" href="${p.pdf}"${p.own ? " download" : ' target="_blank" rel="noopener"'} aria-label="${p.title}, PDF">PDF</a></li>`).join("");
  for (const k of ["burst", "chia"]) $(k + "-why").innerHTML = R[k].why.map((w) => `<li><h3>${w.t}</h3><p>${w.d} <a href="${url(w.src)}" target="_blank" rel="noopener">Source</a></p></li>`).join("");

  // what is left of the peak: 100 blocks per row, all full at first, then the lost ones fade
  const rows = R.remaining.filter((r) => r.name !== "Chia price").map((r) => [r.name, 100 * r.now / r.peak]);
  if (D) { const cap = D.history.map((h) => h.capacity_tib); rows.push(["BTCX capacity", 100 * cap[cap.length - 1] / Math.max(...cap), true]); }
  $("v-left").innerHTML = rows.map(([name, pct, own]) => `<div class="${own ? "own" : ""}"><h3>${name}<b>${pct < 1 ? "under 1" : fmt(pct)} %</b></h3><div class="cells" aria-hidden="true">${Array.from({ length: 100 }, (_, i) => `<i class="${i < Math.round(pct) ? "full" : ""}" style="--i:${99 - i}"></i>`).join("")}</div></div>`).join("");
})();
