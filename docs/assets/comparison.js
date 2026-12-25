/* Comparison page: the figures behind the texts and the 3D model. */
(function () {
  const E = R.energy, H = D ? D.history : null, TIB_TB = 1.099511627776;
  const tb = H ? H[H.length - 1].capacity_tib * TIB_TB : null, kw = (w) => tb * w / 1000, two = (x) => { const p = Math.pow(10, Math.floor(Math.log10(x)) - 1); return Math.round(x / p) * p; };
  // ratio: Bitcoin's power against the high end of our estimate for all BTCX disks
  window.COMPARE = { ratio: tb ? two(E.btc_twh * 1e9 / 8760 / kw(E.w_per_tb_high)) : 610000, pools: [["Foundry", 25.1], ["AntPool", 20.8], ["F2Pool", 15.2]] };
  $("s-ratio").textContent = `${fmt(window.COMPARE.ratio)} times`;
  if (tb) $("s-energy").textContent = `as much electricity for Bitcoin as for all BTCX disks together. They draw an estimated ${fmt(kw(E.w_per_tb_low))} to ${fmt(kw(E.w_per_tb_high))} kW, without their computers.`;
  if (D) $("why-btcx").innerHTML = `BTCX is not there yet either: two addresses signed ${fmt(D.signers.top.slice(0, 2).reduce((a, s) => a + s.share, 0))} % of its blocks in the last ${Math.round(D.signers.blocks / 720)} days. <a href="network.html#signers">See who signs</a>`;
  // coins counted in the UTXO set, not derived from the block height
  const U = D && D.rich;
  if (U && Math.abs(U.total_btcx - U.height * 10) < 0.01) $("launch-check").textContent = ` We counted ${fmt(U.total_btcx)} BTCX on our own node, exactly 10 for every block.`;
})();
