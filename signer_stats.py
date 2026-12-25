#!/usr/bin/env python3
"""Who signs the blocks? Block-signer concentration over the last N blocks.

Usage: python3 signer_stats.py [N]      (default 5040 = ~7 days)

The signer is the pool's forging address for assigned plots, otherwise the miner.
"Plots" counts distinct plot addresses that mined for a signer: 1 for most solo
miners, many for pools.
"""
import sys
from collections import Counter, defaultdict

import btcx_rpc


def main():
    n = int(sys.argv[1]) if len(sys.argv) > 1 else 5040
    tip = btcx_rpc.call("getblockcount")
    hdrs = btcx_rpc.headers(tip - n + 1, tip)
    signers, plots = Counter(), defaultdict(set)
    for hd in hdrs:
        s = hd.get("signer_address", "?")
        signers[s] += 1
        plots[s].add(hd.get("pocx_proof", {}).get("account_id"))

    print(f"Blocks {tip - n + 1}-{tip} ({n})\n")
    print(f"{'Rank':>4} {'Blocks':>7} {'Share':>7} {'Cumul.':>7} {'Plots':>5}  Signer")
    cum = 0
    nakamoto = None
    for r, (s, c) in enumerate(signers.most_common(), 1):
        cum += c
        if nakamoto is None and cum * 2 > n:
            nakamoto = r
        if r <= 20:
            print(f"{r:>4} {c:>7} {100 * c / n:>6.1f}% {100 * cum / n:>6.1f}% {len(plots[s]):>5}  {s}")
    print(f"\nDistinct signers: {len(signers)}")
    print(f"Signers needed for >50% of blocks (Nakamoto coefficient): {nakamoto}")


if __name__ == "__main__":
    main()
