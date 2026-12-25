/* Nodes page: map, tiles, country and version bars, full location table. */
(function () {
  const N = D && D.nodes;
  if (!N) { $("nodes-lead").textContent = "Node scan not included in this export (run publish.py without --no-nodes)."; document.querySelector(".map-lg").parentNode.style.display = "none"; return; }
  $("nodes-lead").textContent = `${N.reachable} nodes answered a BTCX handshake out of ${fmt(N.known)} addresses known to the publishing node. Nodes behind NAT or firewalls cannot be counted, so this is a lower bound.`;
  const cities = N.points.length;
  const draw = () => { if (window.WORLD && N.points.length) drawMap(N); };
  draw(); let t; addEventListener("resize", () => { clearTimeout(t); t = setTimeout(draw, 200); });
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", draw);

  const vmax = Math.max(1, ...N.versions.map((v) => v[1])), cmax = Math.max(1, ...N.countries.map((c) => c[1]));
  const bars = (list, max) => list.map(([k, v]) => `<div class="bar-row"><div class="bar-label" title="${esc(k)}">${esc(k)}</div><div class="track"><div class="fill" style="width:${(100 * v) / max}%"></div></div><div class="val">${v}</div></div>`).join("");
  const locs = [...N.points].sort((a, b) => b.n - a.n || a.country.localeCompare(b.country));
  $("n-body").innerHTML = `<div class="grid2">
      <div class="card"><h3>By country</h3><p class="desc">Reachable nodes, approximate location</p><div class="bars">${bars(N.countries, cmax)}</div><details><summary>Download</summary>${dlButtons("btcx-nodes-by-country", [{ h: "country", v: (r) => r[0] }, { h: "nodes", v: (r) => r[1] }], N.countries, Object.fromEntries(N.countries))}</details></div>
      <div class="card"><h3>By software version</h3><p class="desc">User agent reported in the handshake</p><div class="bars">${bars(N.versions, vmax)}</div><details><summary>Download</summary>${dlButtons("btcx-nodes-by-version", [{ h: "version", v: (r) => r[0] }, { h: "nodes", v: (r) => r[1] }], N.versions, Object.fromEntries(N.versions))}</details></div>
      </div>
    <details class="more"><summary>All ${cities} locations</summary><div class="scroll" id="t-locs"></div>${dlButtons("btcx-node-locations", [{ h: "city", v: (r) => r.city }, { h: "country", v: (r) => r.country }, { h: "lat", v: (r) => r.lat }, { h: "lon", v: (r) => r.lon }, { h: "nodes", v: (r) => r.n }], locs)}</details>`;
  table("t-locs", [{ h: "City", f: (r) => esc(r.city) }, { h: "Country", f: (r) => esc(r.country) }, { h: "Lat", num: 1, f: (r) => r.lat }, { h: "Lon", num: 1, f: (r) => r.lon }, { h: "Nodes", num: 1, f: (r) => r.n }], locs);
})();
