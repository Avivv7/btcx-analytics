/* Home page: capacity ridge, live figures. */
// The dark ridge is the capacity curve since genesis.
function drawRidge() {
  const H = D.history, last = H[H.length - 1], peak = H.reduce((a, b) => (b.capacity_tib > a.capacity_tib ? b : a), H[0]);
  const box = $("ridge"); box.innerHTML = "";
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
  $("ridge-cap").textContent = `The ridge is the estimated network capacity since genesis: ${fmt(peak.capacity_tib / 1024)} PiB at its peak, ${fmt(last.capacity_tib / 1024)} PiB now.`;
}
if (D) {
  drawRidge();
  let t, w = innerWidth; addEventListener("resize", () => { if (innerWidth === w) return; w = innerWidth; clearTimeout(t); t = setTimeout(drawRidge, 150); });
  if (D.nodes) $("card-nodes").textContent = `${fmt(D.nodes.reachable)} reachable`;
  const S = D.signers, last = D.history[D.history.length - 1], two = S.top.slice(0, 2).reduce((a, s) => a + s.share, 0);
  $("live").innerHTML = tile("Network capacity", `${fmt(last.capacity_tib / 1024, 1)} PiB`, "estimated from the chain") +
    (D.nodes ? tile("Reachable nodes", fmt(D.nodes.reachable), `in ${fmt(D.nodes.countries.length)} countries`) : "") +
    tile("BTCX issued", `${fmt(D.issued_btcx / 1e6, 2)}M`, "of about 21M") + tile("Block height", fmt(D.tip), D.tip_time.slice(0, 10));
  $("now-text").innerHTML = `BTCX is young: two addresses signed ${fmt(two)} % of the blocks in the last ${Math.round(S.blocks / 720)} days. <a href="network.html#signers">See who signs the blocks</a>`;
  const E = { lo: last.capacity_tib * 1.0995 * 0.3 / 1000, hi: last.capacity_tib * 1.0995 / 1000 }; // same W/TB range as the Facts page
  $("sticker").textContent = `All disks on the network together: about ${fmt(E.lo)} to ${fmt(E.hi)} kW`;
  $("card-network").textContent = `${fmt(D.signers.distinct)} block signers in 7 days`;
}
