/* Network page: capacity history, signer concentration, rich list. */
function render() {
  const H = D.history, last = H[H.length - 1], S = D.signers;
  const peak = H.reduce((a, b) => (b.capacity_tib > a.capacity_tib ? b : a), H[0]);
  const capChange = Math.round(100 * (last.capacity_tib / peak.capacity_tib - 1));
  const top2 = S.top.length > 1 ? S.top[0].share + S.top[1].share : (S.top[0] || {}).share;


  $("tiles").innerHTML =
    tile("Network capacity", `${fmt(last.capacity_tib / 1024, 1)} PiB`, capChange < 0 ? `${capChange} % vs peak` : "at peak") +
    tile("Signers for majority", fmt(S.nakamoto), "Nakamoto coefficient, 7 days", S.nakamoto <= 2) +
    tile("Top two signers", `${fmt(top2, 1)} %`, "of blocks, 7 days", top2 > 50) +
    tile("Real transactions", `${fmt(last.tx_per_day)}/day`, "latest two weeks");

  const labels = H.map((r) => r.date);
  lineChart("c-capacity", { labels, area: true, yFmt: (v) => fmt(v, v < 10 && v % 1 ? 1 : 0), unit: " PiB",
    series: [{ name: "Capacity", values: H.map((r) => r.capacity_tib / 1024), color: css("--series-1") }] });
  lineChart("c-conc", { labels, yMax: 100, yFmt: (v) => fmt(v), unit: " %", ref: { value: 50, label: "50 %" },
    series: [{ name: "Largest signer", values: H.map((r) => r.top1), color: css("--series-1") },
             { name: "Top two", values: H.map((r) => r.top2), color: css("--series-2") }] });
  columnChart("c-signers", { labels, values: H.map((r) => r.signers), name: "Signers" });
  lineChart("c-tx", { labels, area: true, series: [{ name: "Tx/day", values: H.map((r) => r.tx_per_day), color: css("--series-1") }] });

  const hcols = [{ h: "From", f: (r) => r.date }, { h: "Blocks", f: (r) => `${fmt(r.from)}–${fmt(r.to)}` }];
  table("t-capacity", [...hcols, { h: "Capacity (TiB)", num: 1, f: (r) => fmt(r.capacity_tib) }], H);
  table("t-conc", [...hcols, { h: "Largest", num: 1, f: (r) => fmt(r.top1, 1) + " %" }, { h: "Top two", num: 1, f: (r) => fmt(r.top2, 1) + " %" }, { h: "Nakamoto", num: 1, f: (r) => r.nakamoto }], H);
  table("t-signers", [...hcols, { h: "Signers", num: 1, f: (r) => r.signers }], H);
  const hcsv = [{ h: "from_date", v: (r) => r.date }, { h: "from_block", v: (r) => r.from }, { h: "to_block", v: (r) => r.to }, { h: "capacity_tib", v: (r) => r.capacity_tib },
    { h: "signers", v: (r) => r.signers }, { h: "top1_pct", v: (r) => r.top1 }, { h: "top2_pct", v: (r) => r.top2 }, { h: "nakamoto", v: (r) => r.nakamoto }, { h: "tx_per_day", v: (r) => r.tx_per_day }, { h: "rewards_unmoved_pct", v: (r) => r.unmoved }];
  table("t-tx", [...hcols, { h: "Tx/day", num: 1, f: (r) => fmt(r.tx_per_day) }].concat(H[0].unmoved != null ? [{ h: "Rewards never moved", num: 1, f: (r) => r.unmoved == null ? "–" : fmt(r.unmoved, 1) + " %" }] : []), H);

  ["t-capacity", "t-conc", "t-signers", "t-tx"].forEach((id) => dlAfter(id, dlButtons("btcx-history", hcsv, H)));
  $("signers-lead").textContent = `The last ${fmt(S.blocks)} blocks, about ${Math.round(S.blocks / 720)} days. More than half of all blocks in one hand would be a risk; the dashed line marks that point.`;
  const smax = Math.max(60, Math.ceil(S.top[0].share / 10) * 10);
  const others = S.blocks - S.top.slice(0, 5).reduce((a, s) => a + s.blocks, 0), op = 100 * others / S.blocks;
  const rest = S.distinct > 5 ? `<div class="bar-row"><div class="bar-label">${fmt(S.distinct - 5)} others<small>${fmt(others)} blocks</small></div><div class="track"><div class="fill dim" style="width:${Math.min(100, 100 * op / smax)}%"></div></div><div class="val">${fmt(op, 1)} %</div></div>` : "";
  $("b-signers").innerHTML = S.top.slice(0, 5).map((s, i) =>
    `<div class="bar-row"><div class="bar-label mono" title="${s.signer}">${shortAddr(s.signer)}<small>${s.plots} plot${s.plots === 1 ? "" : "s"} · ${fmt(s.blocks)} blocks${s.plots >= 5 ? '<span class="tag">pool</span>' : ""}</small></div>
     <div class="track"><div class="fill${i < 2 ? "" : " dim"}" style="width:${(100 * s.share) / smax}%"></div><div class="ref" style="left:${5000 / smax}%"></div></div>
     <div class="val">${fmt(s.share, 1)} %</div></div>`).join("") + rest +
    `<div class="legend" style="margin-top:10px"><span><i style="background:var(--series-1)"></i>Two largest</span><span><i class="dash" style="border-color:var(--text-primary)"></i>50 % of blocks</span></div>`;
  table("t-sig", [{ h: "#", f: (r) => S.top.indexOf(r) + 1 }, { h: "Signer", mono: 1, f: (r) => r.signer }, { h: "Blocks", num: 1, f: (r) => fmt(r.blocks) },
    { h: "Share", num: 1, f: (r) => fmt(r.share, 2) + " %" }, { h: "Cumul.", num: 1, f: (r) => fmt(r.cum, 1) + " %" }, { h: "Plots", num: 1, f: (r) => r.plots }], S.top);
  dlAfter("t-sig", dlButtons("btcx-signers", [{ h: "rank", v: (r) => S.top.indexOf(r) + 1 }, { h: "signer", v: (r) => r.signer }, { h: "blocks", v: (r) => r.blocks }, { h: "share_pct", v: (r) => r.share }, { h: "cum_pct", v: (r) => r.cum }, { h: "plots", v: (r) => r.plots }], S.top, S));

  if (D.rich) {
    const RL = D.rich;
    const wasOpen = $("rich-all") && $("rich-all").open;
    $("rich").innerHTML = `<div class="tiles" style="margin-bottom:18px">` +
      tile("Largest address", `${fmt(RL.top1, 1)} %`, "of all BTCX") + tile("Top 10 addresses", `${fmt(RL.top10, 1)} %`, "of all BTCX") +
      tile("Top 100 addresses", `${fmt(RL.top100, 1)} %`, "of all BTCX") + tile("Addresses for 50 %", fmt(RL.n_for_50), `of ${fmt(RL.holders)} with a balance`) +
      `</div><div class="card"><h3>Ten largest addresses</h3><p class="desc">UTXO snapshot at block ${fmt(RL.height)} · ${fmt(RL.total_btcx)} BTCX in total</p><div class="scroll" id="t-rich"></div><details${wasOpen ? " open" : ""} id="rich-all"><summary>Show all ${RL.top.length}</summary><div class="scroll" id="t-rich-all"></div></details></div>`;
    const maxShare = RL.top[0].share;
    const richCols = [{ h: "#", f: (r) => r.rank }, { h: "Address", mono: 1, f: (r) => `<span title="${r.address}">${shortAddr(r.address)}</span>` },
      { h: "BTCX", num: 1, f: (r) => fmt(r.btcx, 2) }, { h: "Share", num: 1, f: (r) => fmt(r.share, 2) + " %" },
      { h: "", f: (r) => `<div class="sharebar"><div style="width:${(100 * r.share) / maxShare}%"></div></div>` },
      { h: "Cumul.", num: 1, f: (r) => fmt(r.cum, 1) + " %" }, { h: "Mined", num: 1, f: (r) => r.mined == null ? "–" : r.mined + " %" },
      { h: "Blocks", num: 1, f: (r) => r.first == null ? "–" : `${fmt(r.first)}–${fmt(r.last)}` }];
    table("t-rich", richCols.filter((c) => !["Cumul.", "Mined", "Blocks"].includes(c.h)), RL.top.slice(0, 10));
    table("t-rich-all", richCols, RL.top);
    dlAfter("t-rich-all", dlButtons("btcx-richlist", [{ h: "rank", v: (r) => r.rank }, { h: "address", v: (r) => r.address }, { h: "btcx", v: (r) => r.btcx }, { h: "share_pct", v: (r) => r.share }, { h: "cum_pct", v: (r) => r.cum }, { h: "mined_pct", v: (r) => r.mined }, { h: "first_block", v: (r) => r.first }, { h: "last_block", v: (r) => r.last }], RL.top, RL));
  } else {
    $("rich").innerHTML = `<div class="empty">Rich list not included in this export (run publish.py with --db).</div>`;
  }

}

if (!D) document.querySelector(".wrap").innerHTML = `<div class="empty">No data.js found. Run publish.py first.</div>`;
else { render(); let t; addEventListener("resize", () => { clearTimeout(t); t = setTimeout(render, 150); });
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", render);
  document.querySelectorAll("details.more").forEach((d) => d.addEventListener("toggle", () => { if (d.open) render(); })); // charts need their real width
}
