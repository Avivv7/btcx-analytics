/* Facts page: energy, why it matters, mining, launch, interactive Bitcoin vs BTCX. */
(function () {
  if (!R) return;
  const E = R.energy, H = D ? D.history : null, last = H ? H[H.length - 1] : null;
  const STORAGE = [[0.1, "100 GB"], [1, "1 TB"], [4, "4 TB"], [18, "18 TB"], [100, "100 TB"], [1000, "1,000 TB"]]; // TB, label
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
  // citations written into the HTML as data-cite="id id"
  document.querySelectorAll("[data-cite]").forEach((e) => { e.innerHTML = cite(e.dataset.cite.split(" ")); });
  if (D) $("why-btcx").textContent = `two addresses signed ${fmt(D.signers.top.slice(0, 2).reduce((a, s) => a + s.share, 0))} % of its blocks in the last ${Math.round(D.signers.blocks / 720)} days`;

  // mining, launch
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

  // Bitcoin vs BTCX, one topic at a time. draw(v) returns [Bitcoin, BTCX], each { big, text, extra }.
  const squares = (n) => `<div class="blocks" aria-hidden="true">${"<i></i>".repeat(n)}</div>`;
  const meter = (pct) => `<div class="meter" aria-hidden="true"><i style="width:${pct}%"></i></div>`;
  const mined = (years) => { let left = years, sum = 0, part = 50; while (left > 0) { sum += part * Math.min(left, 4) / 4; left -= 4; part /= 2; } return sum; }; // % of 21 million, halving every 4 years
  const every = (days) => days < 1 ? `${fmt(Math.max(1, days * 24))} hours` : days < 60 ? `${fmt(days)} days` : days < 730 ? `${fmt(days / 30.44)} months` : `${fmt(days / 365.25)} years`;
  const topics = [
    { name: "Mining", same: false, title: "Free disk space is enough", slider: { label: "Your free storage", min: 0, max: 5, value: 1, show: (i) => STORAGE[i][1] },
      draw: (i) => [
        { big: "0 blocks", text: "Disk space cannot mine Bitcoin. You need special machines called ASICs." },
        capTB ? { big: `1 block in ${every(capTB / STORAGE[i][0] / 720)}`, text: "On average, if the network stays at its estimated size. Luck decides when." } : { big: "A share of the blocks", text: "It grows with your share of all storage on the network." }] },
    { name: "Blocks", same: false, title: "Five times as many blocks", slider: { label: "Time passed", min: 1, max: 12, value: 3, show: (n) => n < 6 ? `${n * 10} minutes` : `${Math.floor(n / 6)} h${n % 6 ? ` ${n % 6 * 10} min` : ""}` },
      draw: (n) => [{ big: `${n} ${n === 1 ? "block" : "blocks"}`, text: "One about every 10 minutes.", extra: squares(n) }, { big: `${n * 5} blocks`, text: "One about every 2 minutes.", extra: squares(n * 5) }] },
    { name: "Supply", same: true, title: "The same 21 million, on the same curve", slider: { label: "Years after launch", min: 0, max: 40, value: 8, show: (y) => `${y} ${y === 1 ? "year" : "years"}` },
      draw: (y) => { const p = mined(y), t = `${fmt(p * 0.21, 1)} of 21 million coins. The reward halves about every four years.`; return [{ big: `${fmt(p, 1)} % mined`, text: t, extra: meter(p) }, { big: `${fmt(p, 1)} % mined`, text: t, extra: meter(p) }]; } },
    { name: "Difficulty", same: false, title: "It reacts at once when miners come or go",
      draw: () => [{ big: "Every 2 weeks", text: "Adjusts after 2,016 blocks. Until then blocks can come too fast or too slowly." }, { big: "Every 2 minutes", text: "Adjusts a little with every block." }] },
    { name: "Pools", same: false, title: "A pool never holds your coins",
      draw: () => [{ big: "The pool pays you", text: "Rewards usually go to the pool first. You trust it to pass on your share." }, { big: "You keep control", text: "You assign your plots to a pool on the chain and can take that back at any time." }] }];
  const duel = $("duel");
  duel.innerHTML = `<div class="tabs" role="tablist" aria-label="Topics">${topics.map((t, i) => `<button type="button" role="tab" id="duel-t${i}" aria-controls="duel-p">${t.name}<small>${t.same ? "same" : "different"}</small></button>`).join("")}</div>
    <div id="duel-p" role="tabpanel"><h3 class="duel-title"></h3><label class="dial"><span></span><output></output><input type="range"></label><div class="versus"><div><h3>Bitcoin</h3><div class="out"></div></div><div><h3>BTCX</h3><div class="out"></div></div></div></div>`;
  const tabs = [...duel.querySelectorAll("[role=tab]")], dial = duel.querySelector(".dial"), input = dial.querySelector("input"), outs = duel.querySelectorAll(".out");
  let topic = topics[0];
  const render = () => {
    const v = +input.value;
    if (topic.slider) { dial.querySelector("output").textContent = topic.slider.show(v); input.setAttribute("aria-valuetext", topic.slider.show(v)); topic.slider.value = v; }
    topic.draw(v).forEach((r, i) => { outs[i].innerHTML = `<b>${r.big}</b><p>${r.text}</p>${r.extra || ""}`; });
  };
  const pick = (i) => {
    topic = topics[i];
    tabs.forEach((b, k) => { b.setAttribute("aria-selected", k === i); b.tabIndex = k === i ? 0 : -1; });
    $("duel-p").setAttribute("aria-labelledby", `duel-t${i}`);
    duel.querySelector(".duel-title").textContent = topic.title;
    dial.hidden = !topic.slider;
    if (topic.slider) { const s = topic.slider; input.min = s.min; input.max = s.max; input.value = s.value; dial.querySelector("span").textContent = s.label; }
    render();
  };
  tabs.forEach((b, i) => {
    b.addEventListener("click", () => pick(i));
    b.addEventListener("keydown", (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); const n = (i + d + tabs.length) % tabs.length; pick(n); tabs[n].focus(); });
  });
  input.addEventListener("input", render);
  pick(0);

  // the full table
  const S = R.btcx.specs;
  table("t-compare", [{ h: "", f: (r) => r.metric }, { h: "Bitcoin", f: (r) => `<span class="same">${r.btc}</span>` },
    { h: "BTCX", f: (r) => `${r.btcx}${cite(r.src)}` }, { h: "", f: (r) => `<span class="chip ${r.same ? "same" : "diff"}">${r.same ? "same" : "different"}</span>` }], S);
  document.querySelector("#t-compare table").classList.add("compare");
  $("dl-compare").innerHTML = dlButtons("bitcoin-vs-btcx", [{ h: "topic", v: (r) => r.metric }, { h: "bitcoin", v: (r) => r.btc }, { h: "btcx", v: (r) => r.btcx }, { h: "same", v: (r) => r.same }, { h: "source", v: (r) => R.sources[r.src].url }], S);

})();
