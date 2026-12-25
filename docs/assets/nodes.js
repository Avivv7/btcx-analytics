/* Nodes page: map, countries to jump to, software versions. One small block stands for one node. */
(function () {
  const N = D && D.nodes;
  if (!N) { $("nodes-lead").textContent = "Node scan not included in this export (run publish.py without --no-nodes)."; for (const id of ["map", "versions"]) $(id).style.display = "none"; return; }
  $("nodes-title").textContent = `${fmt(N.reachable)} nodes in ${fmt(N.countries.length)} countries`;
  $("nodes-lead").textContent = `We asked ${fmt(N.known)} known addresses and ${fmt(N.reachable)} answered. Nodes behind a home router usually cannot, so the real number is higher. Locations are approximate.`;
  let chosen = null; // the country zoomed to; a redraw (rotated phone, theme change) goes back to it
  const draw = () => { if (!window.WORLD || !N.points.length) return; drawMap(N); if (chosen) mapFocus(chosen); };
  draw(); let t, w = innerWidth; addEventListener("resize", () => { if (innerWidth === w) return; w = innerWidth; clearTimeout(t); t = setTimeout(draw, 200); });
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", draw);

  const units = (n) => `<span class="units" aria-hidden="true">${"<i></i>".repeat(n)}</span>`;
  const places = $("places");
  places.innerHTML = N.countries.map(([k, n]) => `<button type="button" aria-pressed="false" data-c="${esc(k)}">${units(n)}<b>${esc(k)}</b><span>${n} ${n === 1 ? "node" : "nodes"}</span></button>`).join("");
  places.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    const off = b.getAttribute("aria-pressed") === "true";
    for (const x of places.children) x.setAttribute("aria-pressed", x === b && !off);
    chosen = off ? null : b.dataset.c; mapFocus(chosen);
    const top = $("map").getBoundingClientRect().top; if (top < 0) scrollBy({ top: top - 90 });
  });

  // moving the map by hand lets go of the chosen country
  $("map").addEventListener("mapmoved", () => { chosen = null; for (const x of places.children) x.setAttribute("aria-pressed", "false"); });

  // newest version first
  const num = (v) => (v.match(/\d+/g) || []).map(Number), name = (v) => v.replace(/^Satoshi:/, "");
  const list = [...N.versions].sort((a, b) => { const x = num(a[0]), y = num(b[0]); for (let i = 0; i < Math.max(x.length, y.length); i++) if ((x[i] || 0) !== (y[i] || 0)) return (y[i] || 0) - (x[i] || 0); return 0; });
  $("versions-lead").textContent = `${list[0][1]} of ${fmt(N.reachable)} nodes run ${name(list[0][0])}, the newest version we saw. Each block is one node.`;
  $("runs").innerHTML = list.map(([v, n], i) => `<div class="${i ? "" : "new"}"><b>${esc(name(v))}</b>${units(n)}<span>${n}</span></div>`).join("");
})();
