/* Comparison page: an interactive stack of what Bitcoin and BTCX share, then one statement per slide. */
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

  // ---- Bitcoin vs BTCX as a stack: shared layers carry both towers. label: what is written on the layer,
  // one entry if both are the same. draw(v) returns [Bitcoin, BTCX], each { big, text, extra }.
  const squares = (n) => `<div class="blocks" aria-hidden="true">${"<i></i>".repeat(n)}</div>`;
  const meter = (pct) => `<div class="meter" aria-hidden="true"><i style="width:${pct}%"></i></div>`;
  const mined = (years) => { let left = years, sum = 0, part = 50; while (left > 0) { sum += part * Math.min(left, 4) / 4; left -= 4; part /= 2; } return sum; }; // % of 21 million, halving every 4 years
  const every = (days) => days < 1 ? `${fmt(Math.max(1, days * 24))} hours` : days < 60 ? `${fmt(days)} days` : days < 730 ? `${fmt(days / 30.44)} months` : `${fmt(days / 365.25)} years`;
  const topics = [
    { name: "Mining", label: ["Special machines", "Hard drives"], title: "Free disk space is enough", slider: { label: "Your free storage", min: 0, max: 5, value: 1, show: (i) => STORAGE[i][1] },
      draw: (i) => [
        { big: "0 blocks", text: "Disk space cannot mine Bitcoin. You need special machines called ASICs." },
        capTB ? { big: `1 block in ${every(capTB / STORAGE[i][0] / 720)}`, text: "On average, if the network stays at its estimated size. Luck decides when." } : { big: "A share of the blocks", text: "It grows with your share of all storage on the network." }] },
    { name: "Energy", label: ["Power plants", "A few watts per drive"], title: "Reading a disk takes almost no power", src: ["Cambridge figures, Dec 2025", "btc_energy"],
      draw: () => [{ big: `${fmt(btcGW, 1)} million kW`, text: "Machines that calculate day and night." }, { big: kwHi ? `${fmt(kwLo)} to ${fmt(kwHi)} kW` : "A few watts per drive", text: "Our estimate for all disks together, without their computers." }] },
    { name: "Blocks", label: ["Every 10 minutes", "Every 2 minutes"], title: "Five times as many blocks", slider: { label: "Time passed", min: 1, max: 12, value: 3, show: (n) => n < 6 ? `${n * 10} minutes` : `${Math.floor(n / 6)} h${n % 6 ? ` ${n % 6 * 10} min` : ""}` },
      draw: (n) => [{ big: `${n} ${n === 1 ? "block" : "blocks"}`, text: "One about every 10 minutes.", extra: squares(n) }, { big: `${n * 5} blocks`, text: "One about every 2 minutes.", extra: squares(n * 5) }] },
    { name: "Difficulty", label: ["Adjusts every 2 weeks", "Adjusts every block"], title: "It reacts at once when miners come or go",
      draw: () => [{ big: "Every 2 weeks", text: "Adjusts after 2,016 blocks. Until then blocks can come too fast or too slowly." }, { big: "Every 2 minutes", text: "Adjusts a little with every block." }] },
    { name: "Pools", label: ["Pool pays you", "You keep control"], title: "A pool never holds your coins",
      draw: () => [{ big: "The pool pays you", text: "Rewards usually go to the pool first. You trust it to pass on your share." }, { big: "You keep control", text: "You assign your plots to a pool on the chain and can take that back at any time." }] },
    { name: "Supply", label: ["21 million coins"], title: "The same 21 million, on the same curve", slider: { label: "Years after launch", min: 0, max: 40, value: 8, show: (y) => `${y} ${y === 1 ? "year" : "years"}` },
      draw: (y) => { const p = mined(y), t = `${fmt(p * 0.21, 1)} of 21 million coins. The reward halves about every four years.`; return [{ big: `${fmt(p, 1)} % mined`, text: t, extra: meter(p) }, { big: `${fmt(p, 1)} % mined`, text: t, extra: meter(p) }]; } },
    { name: "Halving", label: ["Halving every four years"], title: "The reward halves on the same schedule",
      draw: () => [{ big: "210,000 blocks", text: "That is about four years at 10 minutes each." }, { big: "1,050,000 blocks", text: "Also about four years, because blocks come five times as fast." }] },
    { name: "Launch", label: ["No premine"], title: "Nobody got coins in advance",
      draw: () => [{ big: "All mined", text: "Everyone could mine from the first block." }, { big: "All mined", text: "No premine, no ICO, no dev tax." }] },
    { name: "Code", label: ["Bitcoin Core code"], title: "Built on the code that runs Bitcoin",
      draw: () => [{ big: "Bitcoin Core", text: "Tested in the open since 2009." }, { big: "Bitcoin Core", text: "With one part exchanged: how blocks are found." }] }];
  const tower = $("tower"), panel = $("panel"), dial = panel.querySelector(".dial"), input = dial.querySelector("input"), outs = panel.querySelectorAll(".out");
  let topic = topics[0], layers = [];
  const render = () => {
    const v = +input.value;
    if (topic.slider) { dial.querySelector("output").textContent = topic.slider.show(v); input.setAttribute("aria-valuetext", topic.slider.show(v)); topic.slider.value = v; }
    topic.draw(v).forEach((r, i) => { outs[i].innerHTML = `<b>${r.big}</b><p>${r.text}</p>${r.extra || ""}`; });
  };
  const pick = (i, focus) => {
    topic = topics[i];
    layers.forEach((g, k) => { g.setAttribute("aria-selected", k === i); g.setAttribute("tabindex", k === i ? 0 : -1); });
    if (focus) layers[i].focus();
    panel.setAttribute("aria-label", topic.name); panel.querySelector("h2").textContent = topic.title;
    dial.hidden = !topic.slider;
    if (topic.slider) { const s = topic.slider; input.min = s.min; input.max = s.max; input.value = s.value; dial.querySelector("span").textContent = s.label; }
    const [name, id] = topic.src || ["Bitcoin-PoCX announcement", "btcx_ann"], link = panel.querySelector(".source a");
    link.textContent = name; link.href = R.sources[id].url;
    render();
  };
  // drawn in real pixels, so the writing stays readable on a phone
  function drawTower(first) {
    const W = tower.clientWidth, small = W < 480, pull = small ? 14 : 30, dx = small ? 22 : 54, dy = small ? 12 : 24, h = small ? 34 : 45, gap = 5, mid = small ? 8 : 18;
    const x0 = pull, full = W - pull - dx - 2, half = (full - mid) / 2, top = 40 + dy, H = top + topics.length * (h + gap) + 18;
    tower.innerHTML = "";
    const svg = el("svg", { width: W, height: H, viewBox: `0 0 ${W} ${H}`, role: "tablist", "aria-label": "Pick a layer to compare", class: first ? "drop" : "" }, tower);
    [["Bitcoin", x0 + half / 2], ["BTCX", x0 + half + mid + half / 2]].forEach(([t, x]) => { el("text", { x: x + dx / 2, y: 22, class: "head" }, svg).textContent = t; });
    layers = [];
    for (let i = topics.length - 1; i >= 0; i--) { // bottom layer first, so upper ones cover it
      const t = topics[i], both = t.label.length === 1, y = top + i * (h + gap);
      const g = el("g", { class: "layer", role: "tab", "aria-controls": "panel", "aria-label": `${t.name}: ${both ? `both ${t.label[0]}` : `Bitcoin ${t.label[0]}, BTCX ${t.label[1]}`}`, style: `--d:${(topics.length - 1 - i) * 70}ms;--px:${-pull * 0.8}px;--py:${pull * 0.36}px` }, svg);
      (both ? [[x0, full, "both"]] : [[x0, half, "btc"], [x0 + half + mid, half, "own"]]).forEach(([x, w, c], k) => {
        const s = el("g", { class: `slab ${c}` }, g);
        el("path", { d: `M${x} ${y}h${w}v${h}h${-w}z` }, s);
        el("path", { d: `M${x} ${y}l${dx} ${-dy}h${w}l${-dx} ${dy}z` }, s); el("path", { d: `M${x} ${y}l${dx} ${-dy}h${w}l${-dx} ${dy}z`, class: "lit" }, s);
        el("path", { d: `M${x + w} ${y}l${dx} ${-dy}v${h}l${-dx} ${dy}z` }, s); el("path", { d: `M${x + w} ${y}l${dx} ${-dy}v${h}l${-dx} ${dy}z`, class: "shade" }, s);
        el("text", { x: x + w / 2, y: y + h / 2 + 6 }, s).textContent = t.label[k];
      });
      g.addEventListener("click", () => { pick(i); if (tower.clientWidth < 480) panel.scrollIntoView({ block: "nearest" }); }); // on a phone the answer is below the stack
      g.addEventListener("keydown", (e) => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); pick((i + d + topics.length) % topics.length, true); });
      layers[i] = g;
    }
    pick(topics.indexOf(topic));
  }
  input.addEventListener("input", render);
  drawTower(true); { let t, w = innerWidth; addEventListener("resize", () => { if (innerWidth === w) return; w = innerWidth; clearTimeout(t); t = setTimeout(drawTower, 150); }); }

  // ---- moving between slides with the arrow keys; the snapping itself is CSS
  const slides = [...document.querySelectorAll(".slide")]; let now = 0;
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { now = slides.indexOf(e.target); e.target.classList.add("on"); } }), { rootMargin: "-50% 0px -49% 0px" });
  slides.forEach((s) => io.observe(s));
  addEventListener("keydown", (e) => {
    if (e.target.closest("input, [role=tab]") || e.ctrlKey || e.metaKey || e.altKey) return;
    const d = { ArrowDown: 1, PageDown: 1, ArrowRight: 1, ArrowUp: -1, PageUp: -1, ArrowLeft: -1 }[e.key];
    if (!d || !slides[now + d] || slides[now].offsetHeight > innerHeight) return;
    e.preventDefault(); slides[now + d].scrollIntoView({ block: "start" });
  });
})();
