/* Facts page: energy, mining, launch, Bitcoin vs BTCX. */
(function () {
  if (!R) return;
  const E = R.energy, H = D ? D.history : null, last = H ? H[H.length - 1] : null;
  const TIB_TB = 1.099511627776;
  const capTB = last ? last.capacity_tib * TIB_TB : null;
  const kwLo = capTB ? capTB * E.w_per_tb_low / 1000 : null, kwHi = capTB ? capTB * E.w_per_tb_high / 1000 : null;
  const btcGW = E.btc_twh * 1e3 / 8760, btcAltGW = E.btc_alt_twh * 1e3 / 8760;
  const ratio = kwHi ? sig2(btcGW * 1e6 / kwHi) : null;

  // 1) energy
  if (kwHi) {
    $("f-energy").innerHTML = `All BTCX disks together draw an estimated ${fmt(kwLo)} to ${fmt(kwHi)} kW. Even the high figure is about 1/${fmt(ratio)} of Bitcoin mining. The computers running the miner are not included.${cite([E.btc_src, E.w_src])}`;
    const row = (name, sub, w, txt, cls) => `<div class="row"><div class="name">${name}<small>${sub}</small></div><div><div class="bar ${cls}" style="width:${100 * w / (btcGW * 1e6)}%"></div></div><div class="v">${txt}</div></div>`;
    $("energy-bars").innerHTML = row("Bitcoin", "whole network", btcGW * 1e6, `${fmt(btcGW, 1)} million kW`, "") + row("BTCX", "disks, high estimate", kwHi, `${fmt(kwHi)} kW`, "acc");
    $("energy-note").textContent = `Both bars use the same scale; BTCX's true bar would be thinner than a pixel. ${E.note}`;
  }
  // 2) mining, 3) launch
  $("c-mining").innerHTML = cite(["btcx_ann", "phoenix_android", "signum_read"]);
  $("c-launch").innerHTML = cite(["btcx_ann"]);
  // coins counted in the UTXO set, not derived from the block height
  const U = D && D.rich;
  if (U && Math.abs(U.total_btcx - U.height * 10) < 0.01) $("launch-check").textContent = " We counted the coins on our own node: they match the blocks exactly.";
  if (U) $("equation").innerHTML = `<div><b>${fmt(U.height)}</b><span>blocks</span></div><i>×</i><div><b>10</b><span>BTCX per block</span></div><i>${Math.abs(U.total_btcx - U.height * 10) < 0.01 ? "=" : "≠"}</i><div class="sum"><b>${fmt(U.total_btcx)}</b><span>BTCX in existence</span></div>`;

  if (kwHi) {
    const calc = [
      { k: "BTCX network capacity (estimated from chain)", v: `${fmt(last.capacity_tib)} TiB = ${fmt(capTB)} TB`, s: "own_node" },
      { k: "Disk power, low (current 18 TB drive, idle)", v: `${E.w_per_tb_low} W/TB → ${fmt(kwLo, 1)} kW → ${fmt(kwLo * 8.76, 0)} MWh/yr`, s: E.w_src },
      { k: "Disk power, high (assumption: older drives + overhead)", v: `${E.w_per_tb_high} W/TB → ${fmt(kwHi, 1)} kW → ${fmt(kwHi * 8.76, 0)} MWh/yr`, s: "" },
      { k: "Bitcoin mining, annualised Dec 2025", v: `${E.btc_twh} TWh/yr → ${fmt(btcGW, 2)} GW`, s: E.btc_src },
      { k: "Bitcoin mining, Cambridge 2025 report", v: `${E.btc_alt_twh} TWh/yr → ${fmt(btcAltGW, 2)} GW`, s: E.btc_alt_src },
      { k: "Ratio, pessimistic (Bitcoin ÷ BTCX high)", v: `≈ ${fmt(ratio)} : 1`, s: "" }];
    table("t-energy", [{ h: "Step", f: (r) => r.k }, { h: "Value", f: (r) => r.v }, { h: "Source", f: (r) => r.s ? cite(r.s) : "assumption" }], calc);
    $("dl-energy").innerHTML = dlButtons("btcx-energy-estimate", [{ h: "step", v: (r) => r.k }, { h: "value", v: (r) => r.v }, { h: "source", v: (r) => r.s ? R.sources[r.s].url : "assumption" }], calc);
  }

  // 4) Bitcoin vs BTCX
  const S = R.btcx.specs;
  table("t-compare", [{ h: "", f: (r) => r.metric }, { h: "Bitcoin", f: (r) => `<span class="same">${r.btc}</span>` },
    { h: "BTCX", f: (r) => `${r.btcx}${cite(r.src)}` }, { h: "", f: (r) => `<span class="chip ${r.same ? "same" : "diff"}">${r.same ? "same" : "different"}</span>` }], S);
  document.querySelector("#t-compare table").classList.add("compare");
  $("dl-compare").innerHTML = dlButtons("bitcoin-vs-btcx", [{ h: "topic", v: (r) => r.metric }, { h: "bitcoin", v: (r) => r.btc }, { h: "btcx", v: (r) => r.btcx }, { h: "same", v: (r) => r.same }, { h: "source", v: (r) => R.sources[r.src].url }], S);

})();
