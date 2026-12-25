/* Landing page: facts, energy comparison, Bitcoin vs BTCX, short history. */
(function () {
  if (!R) return;
  const E = R.energy, H = D ? D.history : null, last = H ? H[H.length - 1] : null;
  const TIB_TB = 1.099511627776;
  const capTB = last ? last.capacity_tib * TIB_TB : null;
  const kwLo = capTB ? capTB * E.w_per_tb_low / 1000 : null, kwHi = capTB ? capTB * E.w_per_tb_high / 1000 : null;
  const btcGW = E.btc_twh * 1e3 / 8760, btcAltGW = E.btc_alt_twh * 1e3 / 8760;
  const ratio = kwHi ? sig2(btcGW * 1e6 / kwHi) : null;

  // live bar + sticker
  if (D) {
    const N = D.nodes;
    $("live").innerHTML = `<div><span><i class="dot"></i>Block height</span><b>${fmt(D.tip)}</b></div>` +
      `<div><span>Network capacity</span><b>${fmt(last.capacity_tib / 1024, 1)} PiB</b></div>` +
      (N ? `<div><span>Reachable nodes</span><b>${fmt(N.reachable)}</b></div>` : "") +
      `<div><span>BTCX issued</span><b>${fmt(D.issued_btcx / 1e6, 2)} M</b></div>` +
      `<div><span>Updated</span><b style="font-size:17px">${D.generated}</b></div>`;
    $("sticker").textContent = `All disks: ${fmt(kwLo)}–${fmt(kwHi)} kW`;
  } else { $("live").style.display = "none"; $("sticker").style.display = "none"; }

  // fact cards
  $("f-ratio").textContent = ratio ? `1 / ${fmt(ratio)}` : "–";
  $("f-energy").innerHTML = kwHi
    ? `of Bitcoin's power draw, even on our pessimistic estimate. All BTCX disks together draw about ${fmt(kwLo)}–${fmt(kwHi)} kW; Bitcoin mining runs at about ${fmt(btcGW, 1)} GW (${E.btc_twh} TWh a year).${cite([E.btc_src, E.w_src])}`
    : `Bitcoin mining runs at about ${fmt(btcGW, 1)} GW.${cite(E.btc_src)}`;
  $("f-access").innerHTML = `No ASICs, no mining rigs. A PC, laptop or Raspberry Pi with spare disk space mines BTCX, and the Phoenix wallet plots and mines on Android phones.${cite(["btcx_ann", "phoenix_android"])} Mining power grows with the space you add, not with the electricity you burn.`;
  $("f-reuse").innerHTML = `Plots are written once and then mostly read: each block touches only a tiny slice of the files, about 0.025 % in classic proof of capacity.${cite("signum_read")} The developers recommend spinning drives; an SSD gives no real advantage.${cite("btcx_ann")} Disks that are too small or too old for a NAS still count, terabyte for terabyte.`;
  if (D) {
    $("f-issued").textContent = `${fmt(D.issued_btcx)} BTCX`;
    const exact = D.issued_btcx === D.tip * 10;
    $("f-fair").innerHTML = `exist at block ${fmt(D.tip)}: ${exact ? "exactly" : "compare with"} blocks × 10 BTCX reward. No premine, no ICO, no dev tax.${cite(["btcx_ann", "own_node"])}`;
  } else $("f-fair").innerHTML = `No premine, no ICO, no dev tax.${cite("btcx_ann")}`;
  $("f-pools").innerHTML = `Pooling is part of consensus. A miner assigns forging rights to a pool and can revoke them; the pool never holds the miner's coins or plots.${cite("btcx_ann")}`;
  $("f-research").innerHTML = `2013: the proof-of-space papers.${cite(["dfkp_eprint", "abfg_eprint"])} 2014: Burstcoin, the first coin mined with hard drives.${cite("wiki_pos")} 2021: Chia.${cite("chia_y1")} BTCX takes what they learned onto Bitcoin's code base. <a href="research.html">The full story →</a>`;

  // energy bars (linear scale on purpose: BTCX is a sliver)
  const rows = [
    { name: "Bitcoin", sub: `${E.btc_twh} TWh a year`, w: btcGW * 1e9, txt: `${fmt(btcGW, 1)} GW`, cls: "" },
    ...(kwHi ? [{ name: "BTCX, high", sub: `${E.w_per_tb_high} W per TB`, w: kwHi * 1e3, txt: `${fmt(kwHi)} kW`, cls: "acc" },
                { name: "BTCX, low", sub: `${E.w_per_tb_low} W per TB`, w: kwLo * 1e3, txt: `${fmt(kwLo)} kW`, cls: "acc" }] : [])];
  const maxW = rows[0].w;
  $("energy-bars").innerHTML = rows.map((r) => `<div class="row"><div class="name">${r.name}<small>${r.sub}</small></div><div><div class="bar ${r.cls}" style="width:${Math.max(0, 100 * r.w / maxW)}%"></div></div><div class="v">${r.txt}</div></div>`).join("") +
    `<div class="note">Same linear scale for all bars: BTCX's bar is about 1/${fmt(ratio)} of Bitcoin's, thinner than a pixel. ${E.note}${cite([E.btc_src, E.w_src])}</div>`;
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

  // Bitcoin vs BTCX
  const S = R.btcx.specs;
  table("t-compare", [{ h: "", f: (r) => r.metric }, { h: "Bitcoin", f: (r) => `<span class="same">${r.btc}</span>` },
    { h: "BTCX", f: (r) => `${r.btcx}${cite(r.src)}` }, { h: "", f: (r) => `<span class="chip ${r.same ? "same" : "diff"}">${r.same ? "same" : "different"}</span>` }], S);
  document.querySelector("#t-compare table").classList.add("compare");
  $("dl-compare").innerHTML = dlButtons("bitcoin-vs-btcx", [{ h: "topic", v: (r) => r.metric }, { h: "bitcoin", v: (r) => r.btc }, { h: "btcx", v: (r) => r.btcx }, { h: "same", v: (r) => r.same }, { h: "source", v: (r) => R.sources[r.src].url }], S);

  // short timeline + takeaways
  const pick = ["2013", "Aug 2014", "Mar 2021", "Apr 2021", "May 2021", "3 May 2026"];
  $("tl-short").innerHTML = R.timeline.filter((t) => pick.includes(t.date)).map((t) =>
    `<li class="${t.who === "paper" ? "res" : t.who}"><div class="when">${t.date.replace("3 May ", "")}</div><div class="what"><b>${t.what}</b>${cite(t.src)}<span>${t.detail}</span></div></li>`).join("");
  table("t-take", [{ h: "From", f: (r) => `<span class="who ${r.from === "Chia" ? "chia" : r.from === "Burst" ? "burst" : "res"}">${r.from}</span>` },
    { h: "Problem", f: (r) => r.lesson }, { h: "BTCX", f: (r) => r.answer + cite(r.src) }], R.btcx.takeaways);

  // honest box
  if (D) {
    const Sg = D.signers, top2 = Sg.top[0].share + (Sg.top[1] ? Sg.top[1].share : 0);
    const peak = H.reduce((a, b) => (b.capacity_tib > a.capacity_tib ? b : a), H[0]);
    const drop = Math.round(100 * (1 - last.capacity_tib / peak.capacity_tib));
    $("honest-text").textContent = `In the last ${Math.round(Sg.blocks / 720)} days two addresses signed ${fmt(top2, 0)} % of all blocks, and estimated capacity is ${drop} % below its peak of ${fmt(peak.capacity_tib / 1024, 1)} PiB. BTCX is young; we publish these numbers so anyone can track how they develop.`;
  }
})();
