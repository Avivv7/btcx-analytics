/* Facts page: one statement per slide, ending in the interactive Bitcoin vs BTCX. */
(function () {
  if (!R) return;
  const E = R.energy, H = D ? D.history : null, last = H ? H[H.length - 1] : null;
  const STORAGE = [[0.1, "100 GB"], [1, "1 TB"], [4, "4 TB"], [18, "18 TB"], [100, "100 TB"], [1000, "1,000 TB"]]; // TB, label
  const TIB_TB = 1.099511627776;
  const capTB = last ? last.capacity_tib * TIB_TB : null;
  const kwLo = capTB ? capTB * E.w_per_tb_low / 1000 : null, kwHi = capTB ? capTB * E.w_per_tb_high / 1000 : null;
  const btcGW = E.btc_twh * 1e3 / 8760, ratio = kwHi ? sig2(btcGW * 1e6 / kwHi) : null;
  const cells = (n, mark) => Array.from({ length: n }, (_, i) => `<i${mark(i) ? ' class="hot"' : ""} style="--i:${i}"></i>`).join("");

  // ---- slides
  $("v-title").innerHTML = cells(96, (i) => 7 - Math.floor(i / 12) === [0, 0, 1, 1, 2, 3, 3, 4, 5, 5, 6, 7][i % 12]);
  if (kwHi) {
    $("f-energy").textContent = `All BTCX disks together draw an estimated ${fmt(kwLo)} to ${fmt(kwHi)} kW, without the computers they sit in. Bitcoin mining draws about ${fmt(ratio)} times as much.`;
    $("v-energy").innerHTML = `<div class="btc"><b>${fmt(btcGW, 1)} million kW</b><span>Bitcoin</span></div><div class="us"><i></i><div><b>${fmt(kwHi)} kW</b><span>BTCX. To scale, this dot would be smaller than a pixel.</span></div></div>`;
  }
  $("v-share").innerHTML = cells(200, (i) => i === 109);
  const POOLS = [["Foundry", 25.1], ["AntPool", 20.8], ["F2Pool", 15.2]], rest = 100 - POOLS.reduce((a, p) => a + p[1], 0);
  $("v-pools").innerHTML = POOLS.map(([n, v]) => `<div style="flex:${v}"><b>${fmt(v)} %</b><span>${n}</span></div>`).join("") + `<div class="rest" style="flex:${rest}"><b>${fmt(rest)} %</b><span>all others</span></div>`;
  if (D) $("why-btcx").innerHTML = `BTCX is not there yet either: two addresses signed ${fmt(D.signers.top.slice(0, 2).reduce((a, s) => a + s.share, 0))} % of its blocks in the last ${Math.round(D.signers.blocks / 720)} days. <a href="network.html#signers">See who signs</a>`;
  // coins counted in the UTXO set, not derived from the block height
  const U = D && D.rich;
  if (U) {
    const same = Math.abs(U.total_btcx - U.height * 10) < 0.01;
    if (same) $("launch-check").textContent = " We counted the coins on our own node, and they match the blocks exactly.";
    $("equation").innerHTML = `<div><b>${fmt(U.height)}</b><span>blocks</span></div><i>×</i><div><b>10</b><span>BTCX per block</span></div><i>${same ? "=" : "≠"}</i><div class="sum"><b>${fmt(U.total_btcx)}</b><span>BTCX in existence</span></div>`;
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

  // ---- moving between slides: dots and arrow keys; the snapping itself is CSS
  const slides = [...document.querySelectorAll(".slide")], dots = $("dots");
  dots.innerHTML = slides.map((s) => `<button type="button" aria-label="${s.querySelector("h1, h2").textContent}"></button>`).join("");
  const marks = [...dots.children]; let now = 0;
  const go = (i) => { if (slides[i]) slides[i].scrollIntoView({ block: "start" }); };
  marks.forEach((b, i) => b.addEventListener("click", () => go(i)));
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    now = slides.indexOf(e.target); e.target.classList.add("on");
    marks.forEach((b, k) => b.setAttribute("aria-current", k === now ? "step" : "false"));
  }), { rootMargin: "-50% 0px -49% 0px" });
  slides.forEach((s) => io.observe(s));
  addEventListener("keydown", (e) => {
    if (e.target.closest("input, [role=tab]") || e.ctrlKey || e.metaKey || e.altKey) return;
    const d = { ArrowDown: 1, PageDown: 1, ArrowRight: 1, ArrowUp: -1, PageUp: -1, ArrowLeft: -1 }[e.key];
    if (!d || !slides[now + d] || slides[now].offsetHeight > innerHeight) return;
    e.preventDefault(); go(now + d);
  });
})();
