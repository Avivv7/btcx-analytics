/* Home page: scroll story, capacity in blocks, live figures. */
// ---- story: the stage stays put while the page scrolls through the steps
(function () {
  const story = $("story"), steps = [...story.querySelectorAll(".step")], dots = $("dots"), n = steps.length - 1;
  const length = () => parseFloat(getComputedStyle(story).height) - story.querySelector(".stage").offsetHeight - innerHeight * 0.3; // the last step stays a little
  const start = () => story.offsetTop - document.querySelector(".nav").offsetHeight; // where the stage begins to stick
  dots.innerHTML = steps.map((s, i) => `<button type="button" aria-label="${s.querySelector("h1, h2").textContent}"></button>`).join("");
  const marks = [...dots.children];
  marks.forEach((b, i) => b.addEventListener("click", () => scrollTo({ top: start() + length() * i / n })));
  let now = -1;
  const measure = () => story.style.setProperty("--above", `${Math.round(story.offsetTop)}px`);
  function update() {
    const at = Math.min(n, Math.max(0, (scrollY - start()) / Math.max(1, length()) * n)), i = Math.round(at);
    window.storyAt = at; dispatchEvent(new CustomEvent("story", { detail: at }));
    if (i === now) return;
    now = i;
    steps.forEach((s, k) => { s.classList.toggle("on", k === i); s.classList.toggle("past", k < i); });
    marks.forEach((b, k) => b.setAttribute("aria-current", k === i ? "step" : "false"));
  }
  // if the 3D library cannot load, show the steps as a plain list
  setTimeout(() => { if (!document.querySelector("#drive3d.ready") && scrollY < 50) story.classList.add("flat"); }, 8000);
  addEventListener("scroll", update, { passive: true }); addEventListener("resize", () => { measure(); update(); }); measure(); update();
})();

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
