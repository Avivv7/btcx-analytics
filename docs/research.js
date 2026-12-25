/* Research data for comparison.html and research.html.
   Every figure carries a source id; every source has a URL. Edit here, both pages update,
   and the "Download" buttons export exactly these records. Retrieved December 2026. */
window.RESEARCH = {
  retrieved: "2026-12-25",

  sources: {
    dfkp_eprint:   { title: "Dziembowski, Faust, Kolmogorov, Pietrzak: Proofs of Space (IACR ePrint 2013/796)", url: "https://eprint.iacr.org/2013/796" },
    dfkp_crypto:   { title: "Proofs of Space, CRYPTO 2015 version (IACR archive PDF)", url: "https://www.iacr.org/archive/crypto2015/92160192/92160192.pdf" },
    dfkp_doi:      { title: "Proofs of Space, LNCS 9216, pp. 585–605 (Springer DOI)", url: "https://doi.org/10.1007/978-3-662-48000-7_29" },
    abfg_eprint:   { title: "Ateniese, Bonacina, Faonio, Galesi: Proofs of Space: When Space Is of the Essence (IACR ePrint 2013/805)", url: "https://eprint.iacr.org/2013/805" },
    abfg_doi:      { title: "Proofs of Space: When Space Is of the Essence, SCN 2014, pp. 538–557 (Springer DOI)", url: "https://doi.org/10.1007/978-3-319-10879-7_31" },
    spacemint:     { title: "Park, Kwon, Fuchsbauer, Gaži, Alwen, Pietrzak: SpaceMint (IACR ePrint 2015/528)", url: "https://eprint.iacr.org/2015/528" },
    hellman:       { title: "Abusalah et al.: Beyond Hellman's Time-Memory Trade-Offs with Applications to Proofs of Space (IACR ePrint 2017/893)", url: "https://eprint.iacr.org/2017/893" },
    chia_green:    { title: "Cohen, Pietrzak: The Chia Network Blockchain (9 July 2019)", url: "https://docs.chia.net/files/Precursor-ChiaGreenPaper.pdf" },
    pos_insecure:  { title: "Baig, Pietrzak: On the (in)security of Proofs-of-Space based Longest-Chain Blockchains (arXiv 2505.14891)", url: "https://arxiv.org/abs/2505.14891" },
    wiki_pos:      { title: "Wikipedia: Proof of space", url: "https://en.wikipedia.org/wiki/Proof_of_space" },

    burst_repo:    { title: "Burstcoin reference repository (README: NXT based, no IPO, no premine, 2014 release log)", url: "https://github.com/fuseburst/burstcoin" },
    signum_fair:   { title: "Signum docs: running since August 2014, fair launch", url: "https://docs.signum.network/ecosystem/why-poc-is-great" },
    burst_hist:    { title: "EverybodyWiki: Burstcoin history (founder, community takeover, 2017 spam attack, PoC Consortium)", url: "https://en.everybodywiki.com/Burstcoin" },
    poc2:          { title: "PoC2 explained: a needed security upgrade (time-memory trade-off in PoC1 plots)", url: "https://hive.blog/crypto/@mirkmarvel/poc2-explained-a-needed-security-upgrade" },
    sip27:         { title: "Signum SIP-27: Proof of Commitment (PoC+), motivation incl. plot reuse by copycat coins", url: "https://github.com/signum-network/SIPs/blob/master/SIP/sip-27.md" },
    pocplus_fork:  { title: "Signum: PoC+ activated by hard fork at block 875,500 (24 April 2021)", url: "https://coindar.org/hi/url/53033" },
    signum_commit: { title: "Signum wiki: without commitment, effective capacity is cut to 1/8", url: "https://wiki.signum.network/signum-mining/index.htm" },
    signum_read:   { title: "Signum: a block reads about 0.025 % of the plot files", url: "https://signum.network/pocplus" },
    burst_ath:     { title: "BeInCrypto: Burst all-time high $0.12194 on 6 Jan 2018", url: "https://beincrypto.com/price/burst/" },
    signa_mcap:    { title: "CoinGecko: Signum (SIGNA) market cap", url: "https://www.coingecko.com/en/coins/signa" },
    signa_market:  { title: "CryptoSlate: Signum markets (one spot market listed)", url: "https://cryptoslate.com/coins/signum/" },

    chia_y1:       { title: "Chia Network: Mainnet year one (19 March 2022); drives idle 99.75 % of the time", url: "https://www.chia.net/2022/03/19/chia-mainnet-year-one/" },
    chia_growth:   { title: "Chia Network blog: 400,000 nodes at launch; growth rate would have used all storage in 164 days", url: "https://www.chia.net/?p=16345" },
    chia_ath:      { title: "MEXC: XCH all-time high $1,934.51 on 3 May 2021", url: "https://www.mexc.com/news/774266" },
    chia_hdd:      { title: "The Block: hard drive prices up as much as 100 % as Chinese investors flock to Chia", url: "https://www.theblock.co/post/102430/chia-crypto-miner-china-price-hard-drive" },
    chia_warranty: { title: "HotHardware: SSD makers void warranties for drives used to plot Chia", url: "https://amp.hothardware.com/news/chia-crypto-mining-1-exabyte-ssd-sales-oems-void-warranties" },
    backblaze:     { title: "Backblaze interview with Chia: about 44,000 SSDs worn out at 32 EB netspace", url: "https://www.backblaze.com/blog/next-steps-for-chia-in-their-own-words/" },
    chia_faq:      { title: "Chia FAQ: 21 million XCH Strategic Reserve created at mainnet launch", url: "https://www.chia.net/faq" },
    chia_supply:   { title: "CoinMarketCap: XCH supply 32,999,582 on 15 June 2025", url: "https://coinmarketcap.com/currencies/chia-network" },
    chia_vc:       { title: "Wikiwand: Chia Network raised $61 million at a $500 million valuation (2021)", url: "https://www.wikiwand.com/en/Chia_(cryptocurrency)" },
    chia_ipo:      { title: "CryptoSlate: Chia Network submits draft S-1 for an IPO (14 April 2023)", url: "https://cryptoslate.com/xch-jumps-8-as-chia-network-submits-proposed-ipo-registration-to-sec/" },
    chia_compress: { title: "Chia Network: GPU farming of compressed plots needs significantly more ongoing energy", url: "https://chia.net/approach" },
    chia_peak:     { title: "Netspace peaked at about 35 EiB in October 2021 (XCHscan chart, quoted)", url: "https://forum.autonomi.community/t/market-research-on-market-size-and-growth/25885?page=24" },
    chia_now:      { title: "Foxy-Pool: Chia netspace 3.49 EiB (6 Nov 2026)", url: "https://chia.foxypool.io/" },
    chia_now2:     { title: "SpaceFarmers: Chia netspace 3.38 EiB, XCH $1.42", url: "https://v2.spacefarmers.io/chia" },
    chia_pos2:     { title: "XCH.today: the new Proof of Space 2.0 format has been in development for almost two years", url: "https://xch.today/2026/02/09/top-10-chia-predictions-for-2026/" },

    btcx_ann:      { title: "Bitcoin-PoCX announcement on Bitcointalk (specs, fair launch, features)", url: "https://bitcointalk.org/index.php?topic=5580168.0" },
    btcx_paper:    { title: "Bitcoin-PoCX whitepaper, version 2.1 (December 2026)", url: "https://github.com/PoC-Consortium/bitcoin-pocx/blob/master/docs/whitepaper.md" },
    btcx_docs:     { title: "Bitcoin-PoCX documentation", url: "https://poc-consortium.github.io/bitcoin-pocx-docs/" },
    phoenix_android: { title: "Phoenix PoCX wallet v2.0.0-rc7: Android mining and plotting", url: "https://newreleases.io/project/github/PoC-Consortium/phoenix-pocx/release/v2.0.0-rc7" },
    phoenix_rel:   { title: "Phoenix PoCX releases (GitHub)", url: "https://github.com/PoC-Consortium/phoenix-pocx/releases" },
    own_node:      { title: "This project: figures read from a Bitcoin-PoCX full node (scripts on GitHub)", url: "https://github.com/Avivv7/btcx-analytics" },

    btc_energy:    { title: "Cambridge (preliminary): Bitcoin mining at about 190 TWh annualised, December 2025", url: "https://theenergymag.com/news/market-news/bitcoin-energy-consumption-mix-cambridge-eif" },
    btc_energy_ccaf: { title: "Cambridge Judge Business School: Bitcoin at 138 TWh per year (2025 report)", url: "https://www.jbs.cam.ac.uk/2025/cambridge-study-sustainable-energy-rising-in-bitcoin-mining/" },
    btc_home:      { title: "Mining Disrupt: How to mine Bitcoin at home (20 Nov 2026); Antminer S21 XP at 3,645 W, not profitable at average US home rates", url: "https://miningdisrupt.com/guides/how-to-mine-bitcoin-at-home" },
    btc_pools:     { title: "Hashrate Index: Bitcoin mining pools by blocks (Foundry 25.1 %, AntPool 20.8 %, F2Pool 15.2 %; retrieved 25 Dec 2026)", url: "https://hashrateindex.com/hashrate/pools" },
    iea_elec:      { title: "IEA Electricity 2026: 28,200 TWh used worldwide in 2025; electricity is 21 % of final energy use", url: "https://www.iea.org/reports/electricity-2026/demand" },
    devries:       { title: "Alex de Vries: Renewable Energy Will Not Solve Bitcoin's Sustainability Problem (Joule, 2019)", url: "https://www.sciencedaily.com/releases/2019/03/190314111002.htm" },
    btc_surplus:   { title: "Bitcoin's Carbon Footprint Revisited: Proof of Work Mining for Renewable Energy Expansion (arXiv 2304.04578)", url: "https://arxiv.org/pdf/2304.04578" },
    seagate:       { title: "Seagate Exos X18 sustainability report: 0.3 W/TB idle, 0.5 W/TB operating", url: "https://www.seagate.com/esg/planet/product-sustainability/exos-x18-sustainability-report" }
  },

  // every paper on research.html; pdf links go straight to the file
  papers: [
    { year: 2026, title: "Bitcoin-PoCX: Energy-Efficient Consensus for Bitcoin Core", authors: "PoC Consortium, version 2.1", own: true,
      note: "The BTCX whitepaper: how Bitcoin Core was changed to run on disk space.", pdf: "papers/bitcoin-pocx-whitepaper-2.1.pdf", src: "btcx_paper" },
    { year: 2013, title: "Proofs of Space", authors: "Dziembowski, Faust, Kolmogorov, Pietrzak",
      note: "The founding paper: prove that you hold disk space instead of burning computation.", pdf: "https://eprint.iacr.org/2013/796.pdf", src: "dfkp_eprint" },
    { year: 2013, title: "Proofs of Space: When Space Is of the Essence", authors: "Ateniese, Bonacina, Faonio, Galesi",
      note: "The same idea, found independently in the same year.", pdf: "https://eprint.iacr.org/2013/805.pdf", src: "abfg_eprint" },
    { year: 2015, title: "SpaceMint: A Cryptocurrency Based on Proofs of Space", authors: "Park, Kwon, Fuchsbauer, Gaži, Alwen, Pietrzak",
      note: "The first academic design of a whole currency on disk space.", pdf: "https://eprint.iacr.org/2015/528.pdf", src: "spacemint" },
    { year: 2017, title: "Beyond Hellman's Time-Memory Trade-Offs", authors: "Abusalah, Alwen, Cohen, Khilko, Pietrzak, Reyzin",
      note: "How to stop miners from replacing disk space with computation. Chia builds on it.", pdf: "https://eprint.iacr.org/2017/893.pdf", src: "hellman" },
    { year: 2019, title: "The Chia Network Blockchain", authors: "Cohen, Pietrzak",
      note: "Chia's design: disk space combined with a proof that time has passed.", pdf: "https://docs.chia.net/files/Precursor-ChiaGreenPaper.pdf", src: "chia_green" },
    { year: 2025, title: "On the (in)security of Proofs-of-Space based Longest-Chain Blockchains", authors: "Baig, Pietrzak",
      note: "The critical view: disk space alone cannot secure a chain when capacity changes a lot. It needs something extra that enforces time.", pdf: "https://arxiv.org/pdf/2505.14891", src: "pos_insecure" }
  ],

  timeline: [
    { date: "2013", who: "paper", what: "Proofs of Space papers", detail: "Dziembowski et al. and Ateniese et al. publish the concept independently (IACR ePrint).", src: ["dfkp_eprint", "abfg_eprint"] },
    { date: "Aug 2014", who: "burst", what: "Burstcoin launches", detail: "First proof-of-capacity coin, announced on Bitcointalk by an anonymous developer. NXT code base, no premine, no ICO.", src: ["burst_repo", "signum_fair", "wiki_pos"] },
    { date: "2015", who: "paper", what: "SpaceMint", detail: "Academic design of a currency on proofs of space.", src: ["spacemint"] },
    { date: "Jan 2016", who: "burst", what: "Community takes over", detail: "The original developer disappeared about a year after launch.", src: ["burst_hist"] },
    { date: "Jul 2017", who: "burst", what: "Spam attack splits the network", detail: "Wallets crashed and the chain forked for several days.", src: ["burst_hist"] },
    { date: "Aug 2017", who: "burst", what: "PoC Consortium forms", detail: "Becomes the designated maintainer of the reference software.", src: ["burst_hist"] },
    { date: "Jan 2018", who: "burst", what: "Price peak", detail: "BURST tops out at $0.1219.", src: ["burst_ath"] },
    { date: "2018–19", who: "burst", what: "PoC2 plot format", detail: "Fixes a time-memory trade-off in the original plots; existing plots must be converted.", src: ["poc2"] },
    { date: "Mar 2021", who: "chia", what: "Chia mainnet", detail: "Proof of space and time by BitTorrent's inventor Bram Cohen, VC-funded company.", src: ["chia_y1", "chia_vc"] },
    { date: "Apr 2021", who: "burst", what: "Signum and PoC+", detail: "Rebrand; consensus adds staking (commitment) on top of capacity, partly because plots could be reused by copycat coins.", src: ["pocplus_fork", "sip27"] },
    { date: "May 2021", who: "chia", what: "XCH trading starts at the top", detail: "All-time high $1,934.51 on the first trading day; hard-drive prices jump.", src: ["chia_ath", "chia_hdd"] },
    { date: "Oct 2021", who: "chia", what: "Netspace peak", detail: "About 35 EiB of plotted storage.", src: ["chia_peak"] },
    { date: "2023–24", who: "chia", what: "Compression race", detail: "Compressed plots and GPU farming arrive; more energy per unit of disk.", src: ["chia_compress"] },
    { date: "Apr 2026", who: "btcx", what: "Bitcoin-PoCX announced", detail: "Bitcoin Core with a PoC consensus module, by the PoC Consortium.", src: ["btcx_ann"] },
    { date: "3 May 2026", who: "btcx", what: "BTCX mainnet genesis", detail: "Fair launch: no premine, no ICO, no dev tax.", src: ["btcx_ann"] },
    { date: "Nov 2026", who: "chia", what: "Chia at about 3.4 EiB", detail: "Roughly a tenth of the peak.", src: ["chia_now", "chia_now2"] }
  ],

  burst: {
    // the three points shown on the page
    why: [
      { t: "The founder left", d: "The anonymous creator disappeared about a year after launch.", src: "burst_hist" },
      { t: "Miners could cheat on space", d: "The first plot format let them store less and recalculate the rest.", src: "poc2" },
      { t: "The code was not made for it", d: "It was a fork of NXT, a coin without mining.", src: "burst_repo" }
    ],
    lessons: [
      { t: "The founder vanished", d: "The anonymous creator left about a year after launch; the community had to take over development in 2016.", src: ["burst_hist"] },
      { t: "A weakness in the plot format", d: "PoC1 plots allowed a time-memory trade-off: a miner could store less and recompute the rest. PoC2 fixed it, but every plot had to be converted.", src: ["poc2", "spacemint"] },
      { t: "A code base not built for this", d: "Burst was a fork of NXT, a proof-of-stake platform, with proof of capacity bolted on. In July 2017 a spam attack crashed wallets and split the chain for days.", src: ["burst_repo", "burst_hist"] },
      { t: "Plots could be mined twice", d: "Open plot formats let copycat coins reuse the same disks. Signum answered in 2021 with PoC+, which ties mining power to staked coins: without stake, effective capacity drops to 1/8. That brought capital back into the equation.", src: ["sip27", "pocplus_fork", "signum_commit"] },
      { t: "No market left", d: "From a $0.1219 peak in January 2018 to a market cap of about $1.5 million today, with a single spot market listed.", src: ["burst_ath", "signa_mcap", "signa_market"] }
    ],
    data: [
      { metric: "Launch", value: "August 2014", src: "signum_fair" },
      { metric: "Code base", value: "NXT (Java), proof of stake replaced by proof of capacity", src: "burst_repo" },
      { metric: "Premine / ICO", value: "None", src: "burst_repo" },
      { metric: "Price all-time high", value: "$0.1219 (6 Jan 2018)", src: "burst_ath" },
      { metric: "Market cap, Dec 2026", value: "≈ $1.5 million", src: "signa_mcap" },
      { metric: "Consensus since Apr 2021", value: "PoC+ (capacity × staked commitment)", src: "pocplus_fork" },
      { metric: "Capacity without stake", value: "1/8 of physical capacity", src: "signum_commit" }
    ]
  },

  chia: {
    why: [
      { t: "A company held most coins", d: "21 million were created for Chia Network at launch.", src: "chia_faq" },
      { t: "Filling drives wore out SSDs", d: "About 44,000 of them, by Chia's own estimate.", src: "backblaze" },
      { t: "Graphics cards replaced disk space", d: "Compressed plots need less storage but much more energy.", src: "chia_compress" }
    ],
    lessons: [
      { t: "A launch that broke the hardware market", d: "Hard-drive prices rose by up to 100 % in China within weeks; at its growth rate the network would have filled all the world's storage in 164 days.", src: ["chia_hdd", "chia_growth"] },
      { t: "Plotting burned through SSDs", d: "Plot creation writes terabytes of temporary data. Chia's own estimate: about 44,000 SSDs worn out. Some manufacturers voided warranties.", src: ["backblaze", "chia_warranty"] },
      { t: "A company holding most of the coins", d: "21 million XCH were created for Chia Network Inc. at launch, about 64 % of the 33.0 million supply in June 2025. The VC-backed company planned an IPO.", src: ["chia_faq", "chia_supply", "chia_vc", "chia_ipo"] },
      { t: "Compression turned disks back into compute", d: "Third-party compressed plots let GPUs stand in for disk space. Chia itself says this needs significantly more ongoing energy; a new plot format has been in development for about two years.", src: ["chia_compress", "chia_pos2"] },
      { t: "Peak first, then a long decline", d: "XCH started trading at its all-time high of $1,934.51 and trades around $1.42. Netspace fell from about 35 EiB to about 3.4 EiB.", src: ["chia_ath", "chia_now2", "chia_peak", "chia_now"] }
    ],
    data: [
      { metric: "Mainnet", value: "19 March 2021", src: "chia_y1" },
      { metric: "Funding", value: "$61 million at a $500 million valuation (2021)", src: "chia_vc" },
      { metric: "Strategic reserve (prefarm)", value: "21,000,000 XCH", src: "chia_faq" },
      { metric: "Total supply, 15 Jun 2025", value: "32,999,582 XCH", src: "chia_supply" },
      { metric: "Price all-time high", value: "$1,934.51 (3 May 2021)", src: "chia_ath" },
      { metric: "Price, Nov 2026", value: "≈ $1.42", src: "chia_now2" },
      { metric: "Netspace peak", value: "≈ 35 EiB (Oct 2021)", src: "chia_peak" },
      { metric: "Netspace, Nov 2026", value: "≈ 3.4–3.5 EiB", src: "chia_now" },
      { metric: "SSDs worn out by plotting (estimate)", value: "≈ 44,000", src: "backblaze" }
    ]
  },

  // "Share of peak still left": same unit for everything, so one chart.
  remaining: [
    { name: "Chia capacity", peak: 35, now: 3.45, unit: "EiB", src: ["chia_peak", "chia_now"] },
    { name: "Chia price", peak: 1934.51, now: 1.42, unit: "USD", src: ["chia_ath", "chia_now2"] },
    { name: "Burst/Signum price", peak: 0.1219, now: 0.00065, unit: "USD", src: ["burst_ath", "signa_mcap"] }
  ],

  btcx: {
    specs: [
      { metric: "Code base", btc: "Bitcoin Core", btcx: "Bitcoin Core with a PoCX consensus module", same: true, src: "btcx_ann" },
      { metric: "Maximum supply", btc: "21 million", btcx: "≈ 21 million", same: true, src: "btcx_ann" },
      { metric: "Halving", btc: "every ~4 years (210,000 blocks)", btcx: "every ~4 years (1,050,000 blocks)", same: true, src: "btcx_ann" },
      { metric: "Launch", btc: "no premine", btcx: "no premine, no ICO, no dev tax; issued coins = blocks × 10", same: true, src: "btcx_ann" },
      { metric: "Licence", btc: "MIT", btcx: "MIT", same: true, src: "btcx_ann" },
      { metric: "Consensus", btc: "Proof of work (SHA-256)", btcx: "Proof of capacity: precomputed plots on disk", same: false, src: "btcx_ann" },
      { metric: "Mining hardware", btc: "ASICs", btcx: "Any storage: hard drives, SSDs, even Android phones", same: false, src: "btcx_ann" },
      { metric: "Block time", btc: "10 minutes", btcx: "2 minutes", same: false, src: "btcx_ann" },
      { metric: "Block reward at launch", btc: "50 BTC", btcx: "10 BTCX", same: false, src: "btcx_ann" },
      { metric: "Difficulty adjustment", btc: "every 2,016 blocks", btcx: "every block (24-block window, ±20 %)", same: false, src: "btcx_ann" },
      { metric: "Block-time stability", btc: "exponential waiting times", btcx: "'Time bending' trims extreme waits, 120 s average", same: false, src: "btcx_ann" },
      { metric: "Pools", btc: "off-chain, custodial payouts", btcx: "in consensus: forging assignments, non-custodial, revocable", same: false, src: "btcx_ann" },
      { metric: "Hardening over time", btc: "—", btcx: "Plot work scales up (X1 → X2 …) without hard forks", same: false, src: "btcx_ann" }
    ],
    takeaways: [
      { from: "Burst", lesson: "Weak code base, plot-format flaw", answer: "Built on Bitcoin Core; hardened X1 plot format with scaling (Xn), per the developers.", src: ["btcx_ann"] },
      { from: "Burst", lesson: "Capital via staking (PoC+)", answer: "Pure capacity: no staking requirement.", src: ["btcx_ann"] },
      { from: "Chia", lesson: "Prefarm held by a company", answer: "Fair launch; the coins in existence match blocks × 10 on our own node.", src: ["btcx_ann", "own_node"] },
      { from: "Chia", lesson: "SSD wear from plotting", answer: "SSD or NVMe not required; plotting works on GPU or CPU, spinning drives preferred.", src: ["btcx_ann"] },
      { from: "Chia", lesson: "Compression shifts work to GPUs", answer: "Developers say rebuilding missing plot data costs more than storing it (not independently verified here).", src: ["btcx_ann"] },
      { from: "Both", lesson: "Pools as trusted middlemen", answer: "Pool delegation is part of consensus and never takes custody.", src: ["btcx_ann"] }
    ]
  },

  energy: {
    btc_twh: 190, btc_src: "btc_energy", btc_alt_twh: 138, btc_alt_src: "btc_energy_ccaf",
    w_per_tb_low: 0.3, w_per_tb_high: 1.0, w_src: "seagate",
    note: "Disks only. Low end: a current 18 TB drive at idle (0.3 W/TB, Seagate). High end: our assumption for older, smaller drives plus overhead (1 W/TB). Computers that run the miner are not included; most run anyway."
  }
};
