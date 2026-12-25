/* Home page: capacity in blocks, live figures. */
// ---- capacity since genesis, stacked from blocks of storage
function drawStack() {
  const H = D.history, PER = 4, box = $("stack"), W = box.clientWidth, n = H.length, pib = (r) => r.capacity_tib / 1024;
  const peak = H.reduce((a, b) => (b.capacity_tib > a.capacity_tib ? b : a), H[0]), last = H[n - 1];
  const col = W / n, gap = Math.max(2, col * 0.12), w = col - gap, h = Math.min(13, w * 0.5), rows = Math.ceil(pib(peak) / PER), top = 26, ht = rows * (h + 3) + top;
  box.innerHTML = "";
  const svg = el("svg", { viewBox: `0 0 ${W} ${ht}`, role: "img", "aria-label": `Estimated network capacity since genesis: peak ${fmt(pib(peak))} PiB, now ${fmt(pib(last))} PiB` }, box);
  H.forEach((r, i) => {
    const g = el("g", { class: i === n - 1 ? "col now" : "col" }, svg), k = Math.max(1, Math.round(pib(r) / PER));
    for (let j = 0; j < k; j++) el("rect", { x: i * col + gap / 2, y: ht - (j + 1) * (h + 3), width: w, height: h, rx: 1.5 }, g);
    if (r === peak || r === last) el("text", { x: Math.min(W - 2, i * col + col / 2 + (r === last ? w / 2 : 0)), y: ht - k * (h + 3) - 9, "text-anchor": r === last ? "end" : "middle" }, svg).textContent = `${fmt(pib(r))} PiB`;
    const hit = el("rect", { x: i * col, y: 0, width: col, height: ht, class: "hit" }, svg);
    hit.addEventListener("mousemove", () => showTip(box, i * col + col / 2, ht - k * (h + 3), `<b>From ${shortDate(r.date)}</b>${fmt(pib(r), 1)} PiB`));
    hit.addEventListener("mouseleave", hideTip);
  });
  $("stack-cap").textContent = `Estimated capacity since the first block in May 2026, two weeks per column. One block stands for ${PER} PiB.`;
}
if (D) {
  const S = D.signers, last = D.history[D.history.length - 1], two = S.top.slice(0, 2).reduce((a, s) => a + s.share, 0), pib = last.capacity_tib / 1024;
  const E = R ? R.energy : null, tb = last.capacity_tib * 1.099511627776;
  if (E) {
    $("s-power").textContent = `${fmt(tb * E.w_per_tb_low / 1000)} to ${fmt(tb * E.w_per_tb_high / 1000)} kW`;
    $("s-power-text").textContent = `is our estimate for all BTCX disks together. Bitcoin mining draws about ${fmt(E.btc_twh / 8.76, 1)} million kW.`;
  }
  $("s-cap").textContent = `${fmt(pib)} PiB`;
  $("s-coins").textContent = fmt(D.rich ? D.rich.total_btcx : D.issued_btcx);
  if (D.nodes) $("card-nodes").textContent = `${fmt(D.nodes.reachable)} reachable in ${fmt(D.nodes.countries.length)} countries`;
  $("card-network").textContent = `${fmt(S.distinct)} block signers in 7 days`;
  $("now-text").innerHTML = `BTCX is young: two addresses signed ${fmt(two)} % of the blocks in the last ${Math.round(S.blocks / 720)} days. <a href="network.html#signers">See who signs the blocks</a>`;
  $("live").innerHTML = [["Network capacity", `${fmt(pib, 1)} PiB`], D.nodes && ["Reachable nodes", fmt(D.nodes.reachable)], ["BTCX issued", `${fmt(D.issued_btcx / 1e6, 2)}M`], ["Block height", fmt(D.tip)]]
    .filter(Boolean).map(([k, v]) => `<div><b>${v}</b><span>${k}</span></div>`).join("");
  drawStack();
  let t, w = innerWidth; addEventListener("resize", () => { if (innerWidth === w) return; w = innerWidth; clearTimeout(t); t = setTimeout(drawStack, 150); });
}
