/* Home page: live figures. */
if (D) {
  const last = D.history[D.history.length - 1], pib = last.capacity_tib / 1024;
  const E = R ? R.energy : null, tb = last.capacity_tib * 1.099511627776;
  if (E) {
    $("s-power").textContent = `${fmt(tb * E.w_per_tb_low / 1000)} to ${fmt(tb * E.w_per_tb_high / 1000)} kW`;
    $("s-power-text").textContent = `is our estimate for all BTCX disks together. Bitcoin mining draws about ${fmt(E.btc_twh / 8.76, 1)} million kW.`;
  }
  $("s-coins").textContent = fmt(D.rich ? D.rich.total_btcx : D.issued_btcx);
  $("live").innerHTML = [["Network capacity", `${fmt(pib, 1)} PiB`], D.nodes && ["Reachable nodes", fmt(D.nodes.reachable)], ["Block height", fmt(D.tip)]]
    .filter(Boolean).map(([k, v]) => `<div><b>${v}</b><span>${k}</span></div>`).join("");
}
