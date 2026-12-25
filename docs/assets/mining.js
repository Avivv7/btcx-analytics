/* Start mining page: how long a small miner waits for a block, from the latest figures of our own node. */
(function () {
  const H = D ? D.history : null, TB = 10, TIB_TB = 1.099511627776, BLOCKS = 720; // blocks per day
  if (!H) return; // without data the text stays general
  const days = H[H.length - 1].capacity_tib * TIB_TB / TB / BLOCKS;
  $("s-wait").textContent = `About ${fmt(sig2(days))} days`;
  $("s-wait-text").textContent = `is the average wait for a block with ${TB} TB on your own, at the network's latest measured size. Yours can come much sooner or much later.`;
})();
