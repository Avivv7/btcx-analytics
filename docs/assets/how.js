/* How it works: the two figures below the 3D story. */
// ---- one hour of blocks: waiting times as chance would have them, and after Time Bending (cube root, mean kept at 120 s)
(function () {
  const N = 30, HOUR = 3600, order = Array.from({ length: N }, (_, i) => i * 11 % N); // a fixed mix of short and long waits
  const waits = (bend) => { const w = order.map((i) => { const x = -Math.log(1 - (i + 0.5) / N); return bend ? Math.cbrt(x) : x; }), sum = w.reduce((a, b) => a + b, 0); return w.map((v) => v / sum * HOUR); };
  $("v-beat").innerHTML = [["Left to chance", false], ["BTCX", true]].map(([name, own]) => {
    const w = waits(own), long = Math.max(...w); let t = 0;
    const marks = w.map((v) => { const from = t; t += v; return `${v === long ? `<em style="left:${from / HOUR * 100}%;width:${v / HOUR * 100}%"></em>` : ""}<i style="left:${t / HOUR * 100}%"></i>`; }).join("");
    return `<div class="${own ? "own" : ""}"><b>${name}</b><span>longest wait ${fmt(long / 60, 1)} min</span><div>${marks}</div></div>`;
  }).join("");
  // ---- minimum plotting work by year, doubling with each scaling level
  $("v-work").innerHTML = [[2026, 1], [2030, 2], [2038, 4], [2054, 8]].map(([y, n], k) => `<div class="${k ? "" : "now"}"><b>${y}</b><span>${"<i></i>".repeat(n)}</span><em>${n}×</em></div>`).join("");
  revealSlides();
})();
